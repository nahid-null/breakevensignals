import calendar, csv, itertools, json, sys
from pathlib import Path
import numpy as np
from engine import run
DATA=Path(sys.argv[1]);OUT=Path(sys.argv[2]);OUT.mkdir(parents=True,exist_ok=True)

def metrics(rows):
    triggered=[x for x in rows if x['trigger_timestamp'] is not None]
    resolved=[x for x in triggered if x.get('net_r') is not None]
    def pf(key):
        pos=sum(max(0,x[key]) for x in resolved);neg=-sum(min(0,x[key]) for x in resolved)
        return pos/neg if neg else (None if not pos else 'INF')
    total=peak=dd=0
    for t, group in itertools.groupby(sorted(resolved,key=lambda x:x['exit_timestamp']),key=lambda x:x['exit_timestamp']):
        total+=sum(x['net_r'] for x in group);peak=max(peak,total);dd=max(dd,peak-total)
    counts={k:sum(x['outcome']==k for x in rows) for k in ['TP HIT','SL HIT','EARLY EXIT','EXPIRED / NOT TRIGGERED','AMBIGUOUS','UNRESOLVED']}
    net=sum(x['net_r'] for x in resolved);gross=sum(x['gross_r'] for x in resolved)
    return dict(setups=len(rows),signals=len(triggered),resolved=len(resolved),tp=counts['TP HIT'],sl=counts['SL HIT'],early=counts['EARLY EXIT'],untriggered=counts['EXPIRED / NOT TRIGGERED'],ambiguous=counts['AMBIGUOUS'],unresolved=counts['UNRESOLVED'],wins=sum(x['net_r']>0 for x in resolved),win_rate=100*sum(x['net_r']>0 for x in resolved)/len(resolved) if resolved else None,tp_rate=100*counts['TP HIT']/len(triggered) if triggered else None,pf_net=pf('net_r'),pf_gross=pf('gross_r'),gross_r=gross,net_r=net,avg_net_resolved=net/len(resolved) if resolved else None,avg_net_per_triggered_excluding_unknown=net/len(triggered) if triggered else None,max_drawdown_r=dd,long_signals=sum(x['direction']=='LONG' for x in triggered),short_signals=sum(x['direction']=='SHORT' for x in triggered),overlap_blocked=sum(x['exit_reason']=='OVERLAP_BLOCKED' for x in rows),adx_rejected=sum(x['exit_reason']=='ADX_REJECTED' for x in rows),expired_time=sum(x['exit_reason']=='EXPIRY' for x in rows),month_end_pending=sum(x['exit_reason']=='MONTH_END' for x in rows),unresolved_mark_r=sum(x.get('unresolved_mark_r',0) for x in triggered))

def write_csv(path,rows):
    keys=list(dict.fromkeys(k for x in rows for k in x))
    with path.open('w') as f:
        w=csv.DictWriter(f,fieldnames=keys);w.writeheader();w.writerows(rows)

if __name__=='__main__':
    logs=[];cells=[]
    configs=list(itertools.product(['A','B','A_BREAKOUT'],[1.8,2.0],[False,True],[20,25],['HOLD','EARLY']))
    for coin in ['LINKUSDT','NEARUSDT','PENGUUSDT']:
        for month in [6,7,11]:
            m=f'2026-{month:02}';prev=f'2026-{month-1:02}'
            a=np.concatenate([np.loadtxt(DATA/f'{coin}-{prev}.csv',delimiter=','),np.loadtxt(DATA/f'{coin}-{m}.csv',delimiter=',')])
            start=calendar.timegm((2026,month,1,0,0,0))*1000;end=start+calendar.monthrange(2026,month)[1]*86400000
            for mode,v,adx,e,defense in configs:
                rows=run(a,coin,m,mode,v,adx,e,defense,start,end);logs+=rows
                cfg=f'{mode}_V{v:.1f}_ADX{int(adx)}_E{e}_{defense}'
                cells.append(dict(config=cfg,coin=coin,month=m,mode=mode,volume_threshold=v,adx_on=adx,expiry_candles=e,defense=defense,**metrics(rows)))
            print(coin,m,'48 configurations complete',flush=True)
    summary=[];directions=[]
    for cfg in sorted(set(x['config'] for x in logs)):
        r=[x for x in logs if x['config']==cfg];first=r[0]
        meta={k:first[k] for k in ['config','mode','volume_threshold','adx_on','expiry_candles','defense']}
        summary.append(dict(**meta,**metrics(r)))
        for d in ['LONG','SHORT']:directions.append(dict(**meta,direction=d,**metrics([x for x in r if x['direction']==d])))
    write_csv(OUT/'plan77-signals.csv',logs);write_csv(OUT/'plan77-coin-month.csv',cells);write_csv(OUT/'plan77-configurations.csv',summary);write_csv(OUT/'plan77-directions.csv',directions)
    # All 48 x 9 cells even zero setups must appear.
    assert len(cells)==432 and len(summary)==48
    (OUT/'results.json').write_text(json.dumps(dict(summary=summary,cells=cells,directions=directions),indent=2,default=lambda x:x.item()))
    print('DONE',len(logs),'setup evaluations,',sum(x['trigger_timestamp'] is not None for x in logs),'triggered evaluations',flush=True)
