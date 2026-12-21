# Plan-72: real Binance USDT-M futures candles (public, read-only): 1h from 1 Mar 2026, 5m and 1m from 25 May 2026, to <endMs>.
# Usage: fetch.py <dir> <endMs>. Gaps are recorded, never filled.
import sys,os,json,time,calendar,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); END=int(sys.argv[2])
ms=lambda y,m,d:calendar.timegm((y,m,d,0,0,0))*1000
PAIRS=['NEARUSDT','LINKUSDT','PENGUUSDT']
def raw(url,tries=7):
 for a in range(tries):
  try:
   with urllib.request.urlopen(url,timeout=90) as r: return r.read()
  except Exception:
   if a==tries-1: raise
   time.sleep(3+4*a)
def load(p,tf,step,s):
 end=END//step*step; rows=[]
 while s<end:
  part=json.loads(raw(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={end-1}&limit=1500'))
  if not part: break
  rows+=[r[:6] for r in part]; s=int(part[-1][0])+step
 rows=[r for r in rows if int(r[0])+step<=end]; t=[int(r[0]) for r in rows]
 assert t and t[-1]+step==end and all(b>a for a,b in zip(t,t[1:])),f'{p} {tf}: wrong range or order'
 gaps=[[a+step,b] for a,b in zip(t,t[1:]) if b-a!=step]
 for r in rows:
  o,h,l,c=map(float,r[1:5]); assert l<=min(o,c)<=max(o,c)<=h
 open(f'{OUT}/{p}-{tf}.csv','w').write('\n'.join(','.join(map(str,r)) for r in rows)+'\n')
 return dict(candles=len(rows),first=t[0],lastClose=t[-1]+step,gaps=gaps,missingCandles=sum((b-a)//step for a,b in gaps))
info=json.loads(raw('https://fapi.binance.com/fapi/v1/exchangeInfo'))
sym={s['symbol']:s for s in info['symbols'] if s['symbol'] in PAIRS and s['status']=='TRADING'}
audit={'source':'Binance USDT-M futures public klines (fapi.binance.com)','dataEnd':END,'tick':{},'missing':[p for p in PAIRS if p not in sym],'files':{}}
def pair(p):
 out={f'{p}-{tf}':load(p,tf,step,st) for tf,step,st in (('1h',3600000,ms(2026,3,1)),('5m',300000,ms(2026,5,25)),('1m',60000,ms(2026,5,25)))}
 return p,[f['tickSize'] for f in sym[p]['filters'] if f['filterType']=='PRICE_FILTER'][0],out
with ThreadPoolExecutor(3) as ex:
 for p,tick,out in ex.map(pair,[p for p in PAIRS if p in sym]):
  audit['tick'][p]=tick; audit['files'].update(out); print(p,'done',flush=True)
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1); print('ALL DONE missing',audit['missing'])
