import unittest
import numpy as np
from engine import aggregate, indicators, pivots, context, allowed_adx, make_levels, outcome, finalize, run, MINUTE

class Rules(unittest.TestCase):
    def test_volume_excludes_current_bar(self):
        b=np.array([[i*MINUTE,10,11,9,10,1 if i<20 else 100] for i in range(21)],float)
        self.assertEqual(indicators(b)['multiple'][-1],100)
    def test_hour_pivots(self):
        self.assertEqual(pivots(12,6,9),[0,3,6,9,12,15,18])
    def test_aggregation_ohlcv(self):
        a=np.array([[i*MINUTE,10,11+i,9,10+i,2] for i in range(5)],float)
        np.testing.assert_equal(aggregate(a,5),[[0,10,15,9,14,10]])
    def test_exact_3r_actual_entry_and_stop_buffer(self):
        s={'direction':'LONG','trigger_level':11.001,'volume_low':9,'volume_high':11}
        _,entry,sl,tp,risk=make_levels(s,[0,12,13,10,12,1],.001)
        self.assertGreater(entry,12);self.assertEqual(sl,8.999)
        self.assertAlmostEqual(tp-entry,3*(entry-sl));self.assertAlmostEqual(risk,entry-sl)
    def test_short_3r(self):
        s={'direction':'SHORT','trigger_level':9.999,'volume_low':10,'volume_high':12}
        _,entry,sl,tp,risk=make_levels(s,[0,9,11,8,9,1],.001)
        self.assertLess(entry,9);self.assertAlmostEqual(entry-tp,3*(sl-entry))
    def test_same_minute_both_hits_ambiguous(self):
        s={'direction':'LONG','stop_loss':9,'take_profit':13,'trigger_level':10}
        self.assertEqual(outcome(s,[0,10,14,8,11,1])[0],'AMBIGUOUS')
    def test_entry_stop_order_unknown(self):
        s={'direction':'LONG','stop_loss':9,'take_profit':13,'trigger_level':10}
        self.assertEqual(outcome(s,[0,9.5,11,8,11,1],True)[0],'AMBIGUOUS')
    def test_gap_stop_proves_order(self):
        s={'direction':'LONG','stop_loss':9,'take_profit':13,'trigger_level':10}
        self.assertEqual(outcome(s,[0,8,14,7,12,1]),('SL HIT',8.,'GAP_STOP'))
    def test_adx_strength_direction(self):
        ind={'adx':[24,25,30],'plus':[30,30,10],'minus':[10,10,30]}
        self.assertFalse(allowed_adx(ind,0,'LONG'));self.assertTrue(allowed_adx(ind,1,'LONG'))
        self.assertFalse(allowed_adx(ind,2,'LONG'));self.assertTrue(allowed_adx(ind,2,'SHORT'))
    def test_breakout_excluded_from_contrarian(self):
        tag,valid,clean=context([0,10,12,9.9,11.9,10],[8,9,10,11,12,13,14],1)
        self.assertEqual(tag,'CLEAN_BREAKOUT');self.assertTrue(clean)
    def test_costs_reduce_r(self):
        s={'direction':'LONG','risk':1,'entry_price':10}
        x=finalize(s,'TP HIT',13,'TARGET',0,.001)
        self.assertEqual(x['gross_r'],3);self.assertLess(x['net_r'],3)
    def test_ambiguous_has_no_invented_r(self):
        s={'direction':'LONG','risk':1,'entry_price':10,'gross_r':None,'net_r':None}
        x=finalize(s,'AMBIGUOUS',None,'UNKNOWN',0,.001)
        self.assertIsNone(x['net_r']);self.assertIsNone(x['exit_price'])
    def fixture(self):
        a=np.array([[i*MINUTE,10,10.1,9.9,10.01,1] for i in range(960)],float)
        # After warm-up, a high-volume bullish 5m candle then entry; no SL touched.
        a[840:845,5]=10;a[840:845,4]=10.05
        a[845:,1:5]=[10.08,10.15,10.04,10.08]
        return a
    def test_no_overlap_and_no_setup_bar_entry(self):
        a=self.fixture();a[870:,2]=10.3;a[870:,4]=10.2
        logs=run(a,'LINKUSDT','test','B',1.8,False,20,'HOLD',840*MINUTE,960*MINUTE)
        triggered=[x for x in logs if x['trigger_timestamp'] is not None]
        self.assertTrue(triggered)
        for x in triggered:self.assertGreaterEqual(x['trigger_timestamp'],x['setup_known_timestamp'])
        ordered=sorted(triggered,key=lambda x:x['trigger_timestamp'])
        for a,b in zip(ordered,ordered[1:]):self.assertGreaterEqual(b['trigger_timestamp'],a['exit_timestamp'])
    def test_expiry_boundary_and_month_end(self):
        a=self.fixture();a[845:,1:5]=[10,10.05,9.95,10]
        logs=run(a,'LINKUSDT','test','A',1.8,False,20,'HOLD',840*MINUTE,960*MINUTE)
        self.assertTrue(logs)
        for x in logs:
            self.assertIsNone(x['trigger_timestamp']);self.assertEqual(x['outcome'],'EXPIRED / NOT TRIGGERED')
            self.assertLessEqual(x['exit_timestamp'],960*MINUTE)
    def test_early_exit_only_at_confirmed_climax_close(self):
        a=self.fixture();a[870:,2]=10.3;a[870:,4]=10.2;a[870:900,5]=10
        early=run(a,'LINKUSDT','test','B',1.8,False,20,'EARLY',840*MINUTE,960*MINUTE)
        hold=run(a,'LINKUSDT','test','B',1.8,False,20,'HOLD',840*MINUTE,960*MINUTE)
        exits=[x for x in early if x['outcome']=='EARLY EXIT']
        self.assertTrue(exits);self.assertEqual(exits[0]['exit_timestamp'],900*MINUTE)
        self.assertTrue(any(x['outcome']=='UNRESOLVED' for x in hold))
    def test_20_vs_25_candle_expiry(self):
        a=self.fixture();a[845:,1:5]=[10,10.05,9.95,10]
        r20=run(a,'LINKUSDT','test','A',1.8,False,20,'HOLD',840*MINUTE,960*MINUTE)
        r25=run(a,'LINKUSDT','test','A',1.8,False,25,'HOLD',840*MINUTE,960*MINUTE)
        self.assertTrue(any(x['exit_reason']=='EXPIRY' for x in r20))
        self.assertTrue(any(x['exit_reason']=='MONTH_END' for x in r25))
    def test_prefix_detection_no_future_dependency(self):
        a=self.fixture();b=a.copy();b[900:,2]=40;b[900:,4]=30
        l1=run(a,'LINKUSDT','test','A',1.8,False,20,'HOLD',840*MINUTE,900*MINUTE)
        l2=run(b,'LINKUSDT','test','A',1.8,False,20,'HOLD',840*MINUTE,900*MINUTE)
        self.assertEqual(l1,l2)

if __name__=='__main__':unittest.main()
