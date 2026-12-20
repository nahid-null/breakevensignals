# Plan-66: second, separate calculation of every trade's outcome (fill, exit, status, R after costs) straight from the saved candles.
# It re-checks what happened after the order was placed; it does not re-detect the signals.
import sys,csv
D=sys.argv[1]; F=sys.argv[2]; M=900000; cache={}
def candles(p):
 if p not in cache: cache[p]=[[float(x) for x in l.split(',')[:5]] for l in open(f'{D}/{p}-15m.csv').read().split()]
 return cache[p]
bad=0; n=0
for r in csv.DictReader(open(F)):
 c=candles(r['pair']); t0=c[0][0]; s=int((int(r['order_time_ms'])-t0)//M); e=float(r['entry']); sl=float(r['sl']); tp=float(r['tp']); sh=r['side']=='SHORT'; risk=abs(sl-e)
 fill=None
 for k in range(s,min(s+12,len(c))):
  if (c[k][2]>=e) if sh else (c[k][3]<=e): fill=k; break
 st='NOFILL'; x=None
 if fill is not None:
  stop=lambda q:(q[2]>=sl) if sh else (q[3]<=sl); tgt=lambda q:(q[3]<=tp) if sh else (q[2]>=tp)
  if stop(c[fill]): st,x,ex='SL',sl,fill
  else:
   st,x,ex='OPEN',c[-1][4],len(c)-1
   for k in range(fill+1,len(c)):
    if stop(c[k]): st,x,ex='SL',sl,k; break
    if tgt(c[k]): st,x,ex='TP',tp,k; break
    if k-fill>=288: st,x,ex='TIME',c[k][4],k; break
 net=0.0
 if st in('TP','SL','TIME'):
  fee={'TP':0.0002,'SL':0.0008,'TIME':0.0005}[st]; net=((e-x) if sh else (x-e))/risk-(0.0002*e+fee*x)/risk
 n+=1
 if st!=r['status'] or abs(net-float(r['net_r']))>1e-3 or (st!='NOFILL' and ex-fill!=int(r['hold_candles'])):
  bad+=1; print('MISMATCH',r['run'],r['pair'],r['shift_time_utc'],st,r['status'],round(net,4),r['net_r'])
print(f'checked {n} trades, mismatches {bad}')
