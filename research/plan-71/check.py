# Plan-71: separate recalculation of every order of every version (fill, cancel, exit, fees, funding, net R) from its levels, the raw 1m candles and the funding file.
# No code shared with the engine; sessions use the system time-zone database. For the 5M market entry it re-checks from the entry onward. It does not re-detect signals.
import sys,csv,calendar,time,datetime
import numpy as np, pandas as pd
from zoneinfo import ZoneInfo
d,f=sys.argv[1],sys.argv[2]; M=60000; cache={}
LON,NY,UTC=ZoneInfo('Europe/London'),ZoneInfo('America/New_York'),datetime.timezone.utc
def data(coin):
 if coin not in cache:
  cache.clear()
  a=pd.read_csv(f'{d}/{coin}-1m.csv',header=None,usecols=[0,1,2,3,4]).to_numpy()
  fu=pd.read_csv(f'{d}/{coin}-funding.csv',header=None).to_numpy()
  cache[coin]=(a[:,0].astype(np.int64),a[:,1],a[:,2],a[:,3],a[:,4],(fu[:,0].astype(np.int64)//M)*M,fu[:,1].astype(float))
 return cache[coin]
T=lambda s:calendar.timegm(time.strptime(s,'%Y-%m-%d %H:%M'))*1000
def sess(t,kind):
 u=datetime.datetime.fromtimestamp(t/1000,UTC)
 if not 7<=u.hour<20: return False
 if kind=='base': return True
 return any(8<=u.astimezone(z).hour<17 for z in (LON,NY))
rows=sorted(csv.DictReader(open(f)),key=lambda r:r['pair'])
bad=n=skip=0
for r in rows:
 if r['result'] in ('NO ORDER','SKIPPED'): continue
 mk=r['entry type']=='market'
 if mk and not r['entry filled (UTC)']: skip+=1; continue
 n+=1; t,O,H,L,C,ft,fr=data(r['pair']); g=1 if r['side']=='SELL' else -1
 e,sl,tp,far,ext=[g*float(r[x]) for x in ('entry','stop loss','take profit','far side','sweep extreme')]
 t0=T(r['signal time (UTC)']); arm=T(r['order active from (UTC)']); res=None; x=None; fill=None
 if mk: fill=T(r['entry filled (UTC)']); i=int(np.searchsorted(t,fill)); first=-1
 else:
  i=int(np.searchsorted(t,t0))
  while i<len(t):
   tt=int(t[i]); hi,lo,cl=(H[i],L[i],C[i]) if g==1 else (-L[i],-H[i],-C[i])
   if tt>=t0+300*M: res='NOT FILLED'; break
   if hi>e:
    if tt<arm or not sess(tt,r['session']): res='NOT FILLED'
    else: fill=tt
    break
   if lo<=tp or hi>ext or ((tt+M)%(15*M)==0 and cl>far): res='NOT FILLED'; break
   i+=1
  first=i
  if res is None and fill is None: res='PENDING'
 if fill is not None:
  res='OPEN'
  while i<len(t):
   hi,lo=(H[i],L[i]) if g==1 else (-L[i],-H[i])
   if hi>=sl: res='SL HIT'; x=sl; end=int(t[i])+M; break
   if i!=first and lo<tp: res='TP HIT'; x=tp; end=int(t[i])+M; break
   i+=1
 net=''
 if x is not None:
  risk=sl-e; fee=(abs(e)*(0.0007 if mk else 0.0002)+abs(x)*(0.0002 if res=='TP HIT' else 0.0007))/risk; fu=0.0
  for q in range(int(np.searchsorted(ft,fill+1)),len(ft)):
   if ft[q]>end: break
   k=int(np.searchsorted(t,ft[q])); px=O[k] if k<len(t) else abs(e)
   fu+=g*fr[q]*px/risk
  net=(e-x)/risk-fee+fu
 if res!=r['result'] or (net!='' and abs(net-float(r['net R']))>0.0015) or (fill is not None and not mk and fill!=T(r['entry filled (UTC)'])):
  bad+=1
  if bad<=20: print('DIFF',r['id'],res,r['result'],net,r['net R'])
print(f'{n} orders rechecked, {bad} differences; {skip} 5M-entry orders that never entered were not rechecked')
