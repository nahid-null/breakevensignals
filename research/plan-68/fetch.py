# Plan-68: real Binance USDT-M futures candles (public, read-only): 15m + 1h from 1 Apr 2026 (warm-up), 1m from 1 Jun 2026, all to the last closed 15m candle.
import sys,os,json,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
M15=900000
END=int(time.time()*1000)//M15*M15
ms=lambda y,m,d:int(time.mktime(time.strptime(f'{y}-{m}-{d} UTC','%Y-%m-%d %Z'))*1000)
import calendar
ms=lambda y,m,d:calendar.timegm((y,m,d,0,0,0))*1000
PAIRS=['NEARUSDT','LINKUSDT','PENGUUSDT']
def get(url):
 for a in range(6):
  try:
   with urllib.request.urlopen(url,timeout=30) as r: return json.loads(r.read())
  except Exception:
   if a==5: raise
   time.sleep(2+3*a)
def load(p,tf,step,start):
 rows=[]; s=start
 while s<END:
  part=get(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={END-1}&limit=1500')
  if not part: break
  rows+=part; s=int(part[-1][0])+step
 rows=[r for r in rows if int(r[0])+step<=END]
 t=[int(r[0]) for r in rows]
 assert t==list(range(t[0],t[0]+len(t)*step,step)),f'{p} {tf}: gap'
 for r in rows:
  o,h,l,c=map(float,r[1:5]); assert l<=min(o,c)<=max(o,c)<=h
 open(f'{OUT}/{p}-{tf}.csv','w').write('\n'.join(','.join(map(str,r[:6])) for r in rows)+'\n')
 return dict(candles=len(rows),first=t[0],lastClose=t[-1]+step)
info=get('https://fapi.binance.com/fapi/v1/exchangeInfo')
tick={s['symbol']:[f['tickSize'] for f in s['filters'] if f['filterType']=='PRICE_FILTER'][0] for s in info['symbols'] if s['symbol'] in PAIRS}
jobs=[(p,tf,step,st) for p in PAIRS for tf,step,st in (('15m',M15,ms(2026,4,1)),('1h',3600000,ms(2026,4,1)),('1m',60000,ms(2026,6,1)))]
with ThreadPoolExecutor(3) as ex: res=list(ex.map(lambda j:load(*j),jobs))
audit={'source':'Binance USDT-M futures public klines (fapi.binance.com)','dataEnd':END,'tick':tick,'files':{f'{j[0]}-{j[1]}':r for j,r in zip(jobs,res)}}
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1); print(json.dumps(audit))
