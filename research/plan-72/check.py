# Plan-72 independent re-check (separate program, Python): for every row of results/plan72-signals.csv
#  - the 1H signal candle rules are re-tested on the raw 1H candles (close inside the reported zone, body, wick, liquidity),
#  - for entered signals the 5M FVG rules, the retest candle, SL and TP are re-tested on the raw 5M candles,
#  - the TP / SL result is re-calculated from the 1M candles.
# The zone construction itself (Flux Charts port) is not re-derived here.
import sys,csv,bisect
D=sys.argv[1]; H=3600000; M=300000
def load(p,tf): return [(int(a[0]),float(a[1]),float(a[2]),float(a[3]),float(a[4])) for a in (l.split(',') for l in open(f'{D}/{p}-{tf}.csv') if l.strip())]
def atr14(b):
 out=[None]*len(b); s=0; prev=None
 for i,c in enumerate(b):
  tr=c[2]-c[3] if i==0 else max(c[2]-c[3],abs(c[2]-b[i-1][4]),abs(c[3]-b[i-1][4]))
  if i<14:
   s+=tr
   if i==13: prev=s/14; out[i]=prev
  else: prev=(prev*13+tr)/14; out[i]=prev
 return out
cache={}; bad=0; n=0; ent=0
for r in csv.DictReader(open(sys.argv[2])):
 p=r['pair']
 if p not in cache:
  h1,m5,m1=load(p,'1h'),load(p,'5m'),load(p,'1m'); cache[p]=(h1,[c[0] for c in h1],m5,[c[0] for c in m5],atr14(m5),m1,[c[0] for c in m1])
 h1,t1,m5,t5,a5,m1,tm=cache[p]; n+=1; err=[]; buy=r['side']=='BUY'
 i=t1.index(int(r['signal_close_ms'])-H); c=h1[i]; pv=h1[i-1]; body=abs(c[4]-c[1]); pb=abs(pv[4]-pv[1])
 zb,zt=float(r['zone_bottom']),float(r['zone_top'])
 if not zb<=c[4]<=zt: err.append('close not in zone')
 if body>0.5*pb: err.append('body')
 wick=(min(c[1],c[4])-c[3]) if buy else (c[2]-max(c[1],c[4]))
 if not (wick>0 and wick>=2*body): err.append('wick')
 if not (c[3]<pv[3] if buy else c[2]>pv[2]): err.append('liquidity')
 if abs(pv[3]-float(r['marked_low']))>1e-12 or abs(pv[2]-float(r['marked_high']))>1e-12: err.append('marks')
 if r['status']=='ENTERED':
  ent+=1; et=int(r['entry_ms']); fb,ft=float(r['fvg_bottom']),float(r['fvg_top'])
  # locate the FVG: three consecutive 5M candles after the signal close whose gap equals the reported one
  k0=bisect.bisect_left(t5,int(r['signal_close_ms'])); j=t5.index(et-M); found=None
  for k in range(k0,j-2):
   c1,c2,c3=m5[k],m5[k+1],m5[k+2]
   b_,t_=(c1[2],c3[3]) if buy else (c3[2],c1[3])
   if abs(b_-fb)<1e-12 and abs(t_-ft)<1e-12: found=k; break
  if found is None: err.append('fvg not found after the signal close')
  else:
   k=found; c2=m5[k+1]; a=a5[k+2]; size=(ft-fb)/a; rng=c2[2]-c2[3]; b2=abs(c2[4]-c2[1]); avg=sum(abs(x[4]-x[1]) for x in m5[k-19:k+1])/20
   if not 0.3<=size<=1.0: err.append('fvg size')
   if not (c2[4]>c2[1] if buy else c2[4]<c2[1]): err.append('middle direction')
   if not (b2/rng>=0.6 and b2>=1.5*avg): err.append('middle strength')
   if not (fb>=float(r['marked_low']) and ft<=float(r['marked_high'])): err.append('outside marks')
   for q in range(k+3,j):   # nothing between the FVG and the retest may touch, close through or be extreme
    x=m5[q]; av=sum(abs(y[4]-y[1]) for y in m5[q-20:q])/20
    if (x[3]<=ft if buy else x[2]>=fb): err.append('earlier touch')
    if (x[4]<x[1] if buy else x[4]>x[1]) and abs(x[4]-x[1])>=2*av: err.append('earlier extreme')
   x=m5[j]; av=sum(abs(y[4]-y[1]) for y in m5[j-20:j])/20
   if not (x[3]<=ft if buy else x[2]>=fb): err.append('retest does not touch')
   if (x[4]<fb if buy else x[4]>ft): err.append('retest closed through')
   if (x[4]<x[1] if buy else x[4]>x[1]) and abs(x[4]-x[1])>=2*av: err.append('retest extreme')
   e,sl,tp=float(r['entry']),float(r['sl']),float(r['tp'])
   if abs(e-x[4])>1e-12: err.append('entry price')
   raw=(fb-0.1*a5[j]) if buy else (ft+0.1*a5[j]); tick=float(open(f'{D}/data-audit.json').read().split(f'"{p}": "')[1].split('"')[0])
   if not (-1e-9<=(raw-sl if buy else sl-raw)<tick*1.0001): err.append('sl')
   if not (-1e-9<=abs(tp-e)-5*abs(e-sl)<tick*1.0001): err.append('tp')
   res='OPEN'; ex=''
   for q in range(bisect.bisect_left(tm,et),len(m1)):
    y=m1[q]
    if (y[3]<=sl if buy else y[2]>=sl): res='SL'; break
    if (y[2]>=tp if buy else y[3]<=tp): res='TP'; break
   if res!=r['result']: err.append(f'result {res} vs {r["result"]}')
 if err: bad+=1; print(r['run'],p,r['signal_candle_utc'],err)
print(f'{n} rows rechecked ({ent} entered), {bad} with differences')
