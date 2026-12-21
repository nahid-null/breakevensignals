# Plan-70: separate recalculation of every order in every variant of both versions (fill, cancel, exit, R after costs) from its levels and the raw 1m candles.
# No code shared with the engine. It re-checks what happened after the order was placed; it does not re-detect the signals.
import sys,csv,calendar,time
import pandas as pd
d,f=sys.argv[1],sys.argv[2]; M=60000; cache={}
def m1(coin):
 if coin not in cache:
  a=pd.read_csv(f'{d}/{coin}-1m.csv',header=None,usecols=[0,2,3,4]).to_numpy()
  cache[coin]=(int(a[0,0]),a[:,1].tolist(),a[:,2].tolist(),a[:,3].tolist())
 return cache[coin]
T=lambda s:calendar.timegm(time.strptime(s,'%Y-%m-%d %H:%M'))*1000
bad=n=0
for r in csv.DictReader(open(f)):
 n+=1; t00,H,L,C=m1(r['pair']); g=1 if r['side']=='SELL' else -1
 e,sl,tp,far,ext=[g*float(r[x]) for x in ('entry','stop loss','take profit','far side','sweep extreme')]
 tp1=g*float(r['half exit at']) if r['half exit at'] else None
 t0=T(r['order time (UTC)']); i=int((t0-t00)//M); res=None; filled=False; half=False; x=None
 while i<len(H):
  t=t00+i*M; h,l,c=H[i],L[i],C[i]; i+=1
  hi,lo,cl=(h,l,c) if g==1 else (-l,-h,-c)
  if not filled:
   if t>=t0+20*15*M: res='NOT FILLED'; break
   if hi>=e:
    hr=time.gmtime(t/1000).tm_hour
    if hr<7 or hr>=20: res='NOT FILLED'; break
    filled=True
    if hi>=sl: res='SL HIT'; x=sl; break
    continue
   if lo<=tp or hi>ext or ((t+M)%(15*M)==0 and cl>far): res='NOT FILLED'; break
  else:
   if hi>=sl: res='PARTIAL TP + SL' if half else 'SL HIT'; x=sl; break
   if tp1 is not None and lo<=tp1: half=True
   if lo<=tp: res='TP HIT'; x=tp; break
 if res is None: res='OPEN' if filled else 'PENDING'
 net=''
 if x is not None:
  risk=sl-e; fr=0.5 if half else 1.0
  gross=fr*(e-x)/risk+(0.5*(e-tp1)/risk if half else 0)
  fee=abs(e)*0.0002+(0.5*abs(tp1)*0.0002 if half else 0)+fr*abs(x)*(0.0002 if res=='TP HIT' else 0.0007)
  net=f'{gross-fee/risk:.3f}'
 if res!=r['result'] or (net and abs(float(net)-float(r['R after costs']))>0.0015):
  bad+=1; print('DIFF',r['version'],r['variant'],r['id'],res,r['result'],net,r['R after costs'])
print(f'{n} orders rechecked, {bad} differences')
