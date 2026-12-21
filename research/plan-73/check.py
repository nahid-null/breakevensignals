# Plan-73 independent re-check (separate program, Python): for every row of results/plan73-signals.csv
#  - the 4H candle rules (close inside the zone, body, wick, liquidity, SL side, spread) are re-tested on the raw 4H candles
#  - entry / SL / TP are recomputed, and the outcome is re-followed on raw 1m candles
#  - the zone is checked for a body close through its far side between its start and the signal candle
# Usage: check.py <dataDir> <signals.csv>
import sys,csv,json,bisect
D,F=sys.argv[1],sys.argv[2]; A=json.load(open(f'{D}/data-audit.json')); H4=14400000
def load(p,tf): return [[int(a[0])]+[float(x) for x in a[1:5]] for a in (l.split(',') for l in open(f'{D}/{p}-{tf}.csv').read().split())]
cache={}; bad=0; n=0; sig=0
BUF={'MAIN: buffer 0.025% of price (guide example)':0,'Buffer = 1 price step':1,'Buffer = 10 price steps':10}
for r in csv.DictReader(open(F)):
 p=r['pair']; n+=1
 if p not in cache:
  h=load(p,'4h'); m=load(p,'1m'); cache[p]=(h,[x[0] for x in h],m,[x[0] for x in m])
 h,ht,m,mt=cache[p]; tick=float(A['tick'][p]); errs=[]
 i=bisect.bisect_left(ht,int(r['signal_candle_ms'])); assert ht[i]==int(r['signal_candle_ms'])
 t,o,hi,lo,c=h[i]; _,po,ph,pl,pc=h[i-1]; buy=r['side']=='BUY'
 zb,zt=float(r['zone_bottom']),float(r['zone_top'])
 if not (zb<=c<=zt): errs.append('close not in zone')
 # zone not broken by a body close from its start up to and including the signal candle
 import calendar,time as _t
 zs=calendar.timegm(_t.strptime(r['zone_start_utc'],'%Y-%m-%d %H:%M'))*1000
 for k in range(bisect.bisect_left(ht,zs)+6,i+1):
  if (min(h[k][1],h[k][4])<zb) if buy else (max(h[k][1],h[k][4])>zt): errs.append('zone broken earlier'); break
 if i-bisect.bisect_left(ht,zs)<10: errs.append('zone younger than 10 candles')
 body=abs(c-o); pb=abs(pc-po); wick=(min(o,c)-lo) if buy else (hi-max(o,c))
 mark=pl if buy else ph
 bt=BUF[r['run'] if r['run'] in BUF else [k for k in BUF if k.replace(',','')==r['run']][0]]
 buf=bt*tick if bt else max(tick,round(mark*0.00025/tick)*tick)
 sl=round((mark-buf if buy else mark+buf)/tick)*tick; risk=abs(c-sl); tp=round((c+5*risk if buy else c-5*risk)/tick)*tick
 st='SIGNAL'
 if not body<=0.5*pb: st='BODY_TOO_BIG'
 elif not (wick>0 and wick>=2*body): st='WICK_TOO_SHORT'
 elif not ((lo<pl) if buy else (hi>ph)): st='NO_LIQUIDITY'
 elif not ((c>sl) if buy else (c<sl)): st='CLOSE_WRONG_SIDE'
 elif tick>0.1*risk*(1+1e-9): st='SPREAD_TOO_LARGE'
 if st!=r['status']: errs.append(f'status {st} vs {r["status"]}')
 if abs(sl-float(r['sl']))>tick*1e-3 or abs(tp-float(r['tp']))>tick*1e-3 or abs(c-float(r['entry']))>tick*1e-3: errs.append('levels')
 if st=='SIGNAL':
  sig+=1; res='OPEN'; ex=None
  for k in range(bisect.bisect_left(mt,t+H4),len(m)):
   if (m[k][3]<=sl) if buy else (m[k][2]>=sl): res='SL'; ex=m[k][0]; break
   if (m[k][2]>=tp) if buy else (m[k][3]<=tp): res='TP'; ex=m[k][0]; break
  if res!=r['result']: errs.append(f'result {res} vs {r["result"]}')
 if errs: bad+=1; print(r['run'],p,r['signal_candle_utc'],errs)
print(f'{n} rows rechecked ({sig} signals), {bad} with differences')
