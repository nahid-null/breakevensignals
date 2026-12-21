# Plan-69: real Binance USDT-M futures candles (public, read-only): 15m + 4h from 1 Apr 2026 (the backtest itself uses only 30 days before each month), 1m from 1 Jun 2026.
# Usage: fetch.py <dir> [endMs]. A file already in <dir> that ends at the same candle is checked again and kept.
import sys,os,json,time,calendar,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
M15=900000
END=int(sys.argv[2]) if len(sys.argv)>2 else int(time.time()*1000)//M15*M15
ms=lambda y,m,d:calendar.timegm((y,m,d,0,0,0))*1000
PAIRS=['NEARUSDT','LINKUSDT']
def get(url):
 for a in range(6):
  try:
   with urllib.request.urlopen(url,timeout=30) as r: return json.loads(r.read())
  except Exception:
   if a==5: raise
   time.sleep(2+3*a)
def load(p,tf,step,start):
 f=f'{OUT}/{p}-{tf}.csv'; end=END//step*step
 if os.path.exists(f): rows=[l.split(',') for l in open(f).read().split()]
 else:
  rows=[]; s=start
  while s<end:
   part=get(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={end-1}&limit=1500')
   if not part: break
   rows+=part; s=int(part[-1][0])+step
 rows=[r[:6] for r in rows if int(r[0])+step<=end]
 t=[int(r[0]) for r in rows]
 assert t and t[0]<=start and t[-1]+step==end and t==list(range(t[0],t[0]+len(t)*step,step)),f'{p} {tf}: gap or wrong range'
 for r in rows:
  o,h,l,c=map(float,r[1:5]); assert l<=min(o,c)<=max(o,c)<=h
 open(f,'w').write('\n'.join(','.join(map(str,r)) for r in rows)+'\n')
 return dict(candles=len(rows),first=t[0],lastClose=t[-1]+step)
info=get('https://fapi.binance.com/fapi/v1/exchangeInfo')
tick={s['symbol']:[f['tickSize'] for f in s['filters'] if f['filterType']=='PRICE_FILTER'][0] for s in info['symbols'] if s['symbol'] in PAIRS}
jobs=[(p,tf,step,st) for p in PAIRS for tf,step,st in (('15m',M15,ms(2026,4,1)),('4h',14400000,ms(2026,4,1)),('1m',60000,ms(2026,6,1)))]
with ThreadPoolExecutor(3) as ex: res=list(ex.map(lambda j:load(*j),jobs))
audit={'source':'Binance USDT-M futures public klines (fapi.binance.com)','dataEnd':END,'tick':tick,'files':{f'{j[0]}-{j[1]}':r for j,r in zip(jobs,res)}}
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1); print(json.dumps(audit))
