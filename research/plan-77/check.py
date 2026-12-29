"""Independent raw-candle recheck; does not import the evaluator."""
import csv,json,sys,math,calendar
from pathlib import Path
import numpy as np
D=Path(sys.argv[1]);R=Path(sys.argv[2]);cache={};errors=[];checked=0
for p in ['LINKUSDT','NEARUSDT','PENGUUSDT']:
    for month in ['2026-06','2026-07','2026-11']:
        prev=f'2026-{int(month[-2:])-1:02}'
        cache[p,month]=np.concatenate([np.loadtxt(D/f'{p}-{prev}.csv',delimiter=','),np.loadtxt(D/f'{p}-{month}.csv',delimiter=',')])
def num(r,k):return float(r[k]) if r.get(k) else None
def close(a,b,tol=1e-8):return abs(a-b)<=tol*max(1,abs(a),abs(b))
rows=list(csv.DictReader(open(R/'plan77-signals.csv')))
for r in rows:
    checked+=1; a=cache[r['coin'],r['month']];ticks={'LINKUSDT':.001,'NEARUSDT':.001,'PENGUUSDT':.000001};tick=ticks[r['coin']]
    tf=30 if r['mode']=='B' else 5;st=int(r['signal_candle_timestamp']);known=int(r['setup_known_timestamp']);i=int(np.searchsorted(a[:,0],st));bar=a[i:i+tf];before=a[i-20*tf:i];err=[]
    if known!=st+tf*60000:err.append('confirmation timestamp')
    multiple=bar[:,5].sum()/(before[:,5].sum()/20)
    if not close(multiple,float(r['volume_multiple'])) or multiple<float(r['volume_threshold'])-1e-9:err.append('volume')
    if not close(bar[:,2].max(),float(r['volume_high'])) or not close(bar[:,3].min(),float(r['volume_low'])):err.append('wick levels')
    if int(r['expiry_timestamp'])!=known+int(r['expiry_candles'])*tf*60000:err.append('expiry')
    if r['trigger_timestamp']:
        t=int(r['trigger_timestamp']);j=int(np.searchsorted(a[:,0],t));minute=a[j];long=r['direction']=='LONG';d=1 if long else -1
        if not known<=t<int(r['expiry_timestamp']):err.append('causal entry')
        trigger=float(r['trigger_level']);ref=max(minute[1],trigger) if long else min(minute[1],trigger)
        entry=ref+d*(tick/2+ref*.0002);stop=float(r['volume_low'])-tick if long else float(r['volume_high'])+tick;risk=d*(entry-stop);target=entry+d*3*risk
        for key,val in [('entry_price',entry),('stop_loss',stop),('take_profit',target),('risk',risk)]:
            if not close(float(r[key]),val):err.append(key)
        if not (minute[2]>=trigger if long else minute[3]<=trigger):err.append('trigger not observed')
        end=int(r['exit_timestamp']);k=np.searchsorted(a[:,0],end);seq=a[j:k]
        expected=None;price=None;exit_t=None
        for z,m in enumerate(seq):
            openentry=(m[1]>=trigger if long else m[1]<=trigger) if z==0 else True
            hs=m[3]<=stop if long else m[2]>=stop;ht=m[2]>=target if long else m[3]<=target
            if openentry and (m[1]<=stop if long else m[1]>=stop):expected='SL HIT';price=m[1]
            elif openentry and (m[1]>=target if long else m[1]<=target):expected='TP HIT';price=m[1]
            elif hs and (ht or (z==0 and not openentry)):expected='AMBIGUOUS'
            elif hs:expected='SL HIT';price=stop
            elif ht:expected='TP HIT';price=target
            if expected:exit_t=int(m[0])+60000;break
            if r['defense']=='EARLY' and (m[0]+60000)%(tf*60000)==0:
                bi=np.searchsorted(a[:,0],m[0]+60000-tf*60000);bb=a[bi:bi+tf];prev=a[bi-20*tf:bi];mul=bb[:,5].sum()/(prev[:,5].sum()/20)
                bull=bb[-1,4]>bb[0,1];bear=bb[-1,4]<bb[0,1]
                opp=(bull if long else bear) if r['mode'].startswith('A') else (bear if long else bull)
                if mul>=float(r['volume_threshold']) and (opp or mul>=3):expected='EARLY EXIT';price=bb[-1,4];exit_t=int(m[0])+60000;break
        if expected is None:expected='UNRESOLVED'
        if expected!=r['outcome']:err.append('outcome '+str(expected))
        if exit_t is not None and exit_t!=end:err.append('first outcome time')
        if price is not None:
            if not close(price,float(r['exit_price'])):err.append('exit price')
            exec_price=price-d*(tick/2+price*.0002)
            gross=d*(price-entry)/risk;net=d*(exec_price-entry)/risk-.0005*(entry+exec_price)/risk
            if not close(gross,float(r['gross_r'])) or not close(net,float(r['net_r'])):err.append('R/costs')
        elif r['outcome']=='AMBIGUOUS' and (r['gross_r'] or r['net_r'] or r['exit_price']):err.append('invented ambiguous R')
    if err:errors.append(dict(setup=r['setup_id'],config=r['config'],errors=err))
# Independent overlap verification per primary/diagnostic stream.
for cfg in set(x['config'] for x in rows):
    for coin,month in cache:
        entries=sorted([x for x in rows if x['config']==cfg and x['coin']==coin and x['month']==month and x['trigger_timestamp']],key=lambda x:int(x['trigger_timestamp']))
        for a,b in zip(entries,entries[1:]):
            if int(b['trigger_timestamp'])<int(a['exit_timestamp']):errors.append({'config':cfg,'error':'overlap'})
# Reconcile every detailed log count with all 432 explicit cells.
cells=list(csv.DictReader(open(R/'plan77-coin-month.csv')))
assert len(cells)==432
for c in cells:
    rs=[x for x in rows if x['config']==c['config'] and x['coin']==c['coin'] and x['month']==c['month']]
    if len(rs)!=int(c['setups']) or sum(bool(x['trigger_timestamp']) for x in rs)!=int(c['signals']):errors.append({'config':c['config'],'error':'count reconciliation'})
report=dict(setup_evaluations_checked=checked,triggered_evaluations_checked=sum(bool(x['trigger_timestamp']) for x in rows),cells_checked=432,differences=len(errors),first_errors=errors[:20],limitations='Independent volume, confirmation, expiry, entry, cost, first exit and overlap checks; not independent reconstruction of all pivot/ADX eligibility or blocked setup decisions.')
(R/'verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));assert not errors
