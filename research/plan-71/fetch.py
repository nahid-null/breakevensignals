# Plan-71: real Binance USDT-M futures candles (public, read-only) for the 16 pairs of Plan-67, plus funding-rate history.
# 15m + 4h from 1 Dec 2022 (or the listing date), 1m from 1 Jan 2023 (complete months from data.binance.vision, the rest from the klines API).
# Usage: fetch.py <dir> <endMs>. Candle files already in <dir> (NEAR / LINK from Plan-70) are re-used after the same checks. Gaps are recorded, never filled.
import sys,os,json,time,calendar,io,zipfile,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
M15=900000; END=int(sys.argv[2])
ms=lambda y,m,d:calendar.timegm((y,m,d,0,0,0))*1000
PAIRS=['LINKUSDT','NEARUSDT','PENGUUSDT','AISHBUSDT','ETHUSDT','SOLUSDT','AVAXUSDT','DOGEUSDT','SUIUSDT','APTUSDT','INJUSDT','ARBUSDT','XRPUSDT','ADAUSDT','DOTUSDT','OPUSDT']
def raw(url,tries=7):
 for a in range(tries):
  try:
   with urllib.request.urlopen(url,timeout=90) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404: return None
   if a==tries-1: raise
   time.sleep(3+4*a)
  except Exception:
   if a==tries-1: raise
   time.sleep(3+4*a)
def api(p,tf,step,s,end):
 rows=[]
 while s<end:
  part=json.loads(raw(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={end-1}&limit=1500'))
  if not part: break
  rows+=[r[:6] for r in part]; s=int(part[-1][0])+step
 return rows
def month(p,y,m,first):
 a=ms(y,m,1); b=min(ms(y+(m==12),m%12+1,1),END)
 if b<=first: return [],'before listing'
 z=raw(f'https://data.binance.vision/data/futures/um/monthly/klines/{p}/1m/{p}-1m-{y}-{m:02d}.zip') if b<END else None
 if z:
  txt=zipfile.ZipFile(io.BytesIO(z)).read(f'{p}-1m-{y}-{m:02d}.csv').decode()
  rows=[l.split(',')[:6] for l in txt.split('\n') if l and l[0].isdigit()]; src='archive'
 else: rows=api(p,'1m',60000,a,b); src='api'
 return [r for r in rows if a<=int(r[0])<b],src
def load(p,tf,step,start,first):
 f=f'{OUT}/{p}-{tf}.csv'; end=END//step*step; src={}
 if os.path.exists(f): rows=[l.split(',') for l in open(f).read().split('\n') if l]; src={'re-used from Plan-70':1}
 elif tf=='1m':
  ym=[]; y,m=2023,1
  while ms(y,m,1)<end: ym.append((y,m)); y,m=(y+(m==12),m%12+1)
  with ThreadPoolExecutor(4) as ex: parts=list(ex.map(lambda q:month(p,*q,first),ym))
  rows=[r for part,_ in parts for r in part]
  for (_,s) in parts: src[s]=src.get(s,0)+1
 else: rows=api(p,tf,step,start,end)
 rows=[r for r in rows if int(r[0])+step<=end]
 t=[int(r[0]) for r in rows]
 assert t and t[-1]+step==end and all(b>a for a,b in zip(t,t[1:])),f'{p} {tf}: wrong range or order'
 gaps=[[a+step,b] for a,b in zip(t,t[1:]) if b-a!=step]
 for r in rows:
  o,h,l,c=map(float,r[1:5]); assert l<=min(o,c)<=max(o,c)<=h
 open(f,'w').write('\n'.join(','.join(map(str,r)) for r in rows)+'\n')
 return dict(candles=len(rows),first=t[0],lastClose=t[-1]+step,gaps=gaps,missingCandles=sum((b-a)//step for a,b in gaps),monthFiles=src)
def funding(p):
 rows=[]; s=ms(2023,1,1)
 while True:
  part=json.loads(raw(f'https://fapi.binance.com/fapi/v1/fundingRate?symbol={p}&startTime={s}&endTime={END}&limit=1000'))
  if not part: break
  rows+=[(int(r['fundingTime']),r['fundingRate']) for r in part]; s=int(part[-1]['fundingTime'])+1
  if len(part)<1000: break
  time.sleep(0.4)
 open(f'{OUT}/{p}-funding.csv','w').write('\n'.join(f'{t},{r}' for t,r in rows)+'\n')
 return dict(payments=len(rows),first=rows[0][0],last=rows[-1][0])
info=json.loads(raw('https://fapi.binance.com/fapi/v1/exchangeInfo'))
sym={s['symbol']:s for s in info['symbols'] if s['symbol'] in PAIRS and s['status']=='TRADING'}
audit={'source':'Binance USDT-M futures public klines and funding-rate history (fapi.binance.com; complete 1m months from data.binance.vision)','dataEnd':END,'tick':{},'missing':[p for p in PAIRS if p not in sym],'files':{},'funding':{}}
def pair(p):
 s=sym[p]; first=int(s['onboardDate']); out={}
 for tf,step,st in (('15m',M15,ms(2022,12,1)),('4h',14400000,ms(2022,12,1)),('1m',60000,ms(2023,1,1))): out[f'{p}-{tf}']=load(p,tf,step,st,first)
 return p,[f['tickSize'] for f in s['filters'] if f['filterType']=='PRICE_FILTER'][0],first,out,funding(p)
with ThreadPoolExecutor(4) as ex:
 for p,tick,first,out,fu in ex.map(pair,[p for p in PAIRS if p in sym]):
  audit['tick'][p]=tick; audit['files'].update(out); audit['funding'][p]=fu; audit.setdefault('listed',{})[p]=first; print(p,'done',flush=True)
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1); print('ALL DONE missing',audit['missing'])
