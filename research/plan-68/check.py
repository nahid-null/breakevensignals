# Plan-68: separate recalculation of every signal's result from its entry / SL / TP levels and the raw 1m candles (no code shared with engine.ts).
import sys,csv,calendar,time
d,f=sys.argv[1],sys.argv[2]; M=60000; cache={}
def m1(coin):
 if coin not in cache: cache[coin]=[[float(x) for x in l.split(',')[:5]] for l in open(f'{d}/{coin}-1m.csv')]
 return cache[coin]
T=lambda s:calendar.timegm(time.strptime(s,'%Y-%m-%d %H:%M'))*1000
bad=n=0
for r in csv.DictReader(open(f)):
 n+=1; k=m1(r['coin']); sell=r['side']=='SELL'; e,sl,tp=float(r['entry']),float(r['stop loss']),float(r['take profit'])
 far=float(r['zone high'] if sell else r['zone low']); t0=T(r['signal time (UTC)']); i=int((t0-k[0][0])//M); res='PENDING'; filled=False
 assert abs(abs(tp-e)-3*abs(sl-e))<=abs(e)*2e-4, r['id']
 while i<len(k):
  t,o,h,l,c=k[i]; i+=1
  up,dn=(h,l) if sell else (-l,-h); E,S,P,F=(e,sl,tp,far) if sell else (-e,-sl,-tp,-far)
  if not filled:
   if t>=t0+20*15*M: res='NOT FILLED'; break
   if up>=E:
    filled=True
    if up>=S: res='SL HIT'; break
    continue
   if dn<=P or ((t+M)%(15*M)==0 and (c if sell else -c)>F): res='NOT FILLED'; break
  else:
   if up>=S: res='SL HIT'; break
   if dn<=P: res='TP HIT'; break
 else: res='OPEN' if filled else 'PENDING'
 if res!=r['result']: bad+=1; print('DIFF',r['id'],res,r['result'])
print(f'{n} signals rechecked, {bad} differences')
