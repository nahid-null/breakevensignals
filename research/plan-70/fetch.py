# Plan-70: real Binance USDT-M futures candles (public, read-only) for NEARUSDT and LINKUSDT.
# 15m + 4h from 1 Dec 2022 (30 earlier days for January 2023), 1m from 1 Jan 2023. 1m months come from Binance's public archive
# (data.binance.vision) when the month file exists, otherwise from the klines API. Usage: fetch.py <dir> [endMs]. Gaps are recorded, never filled.
import sys,os,json,time,calendar,io,zipfile,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
M15=900000
END=int(sys.argv[2]) if len(sys.argv)>2 else int(time.time()*1000)//M15*M15
ms=lambda y,m,d:calendar.timegm((y,m,d,0,0,0))*1000
PAIRS=['NEARUSDT','LINKUSDT']
def raw(url,tries=6):
 for a in range(tries):
  try:
   with urllib.request.urlopen(url,timeout=60) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404: return None
   if a==tries-1: raise
   time.sleep(2+3*a)
  except Exception:
   if a==tries-1: raise
   time.sleep(2+3*a)
def api(p,tf,step,s,end):
 rows=[]
 while s<end:
  part=json.loads(raw(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={end-1}&limit=1500'))
  if not part: break
  rows+=[r[:6] for r in part]; s=int(part[-1][0])+step
 return rows
def month(p,y,m):
 a=ms(y,m,1); b=min(ms(y+(m==12),m%12+1,1),END)
 z=raw(f'https://data.binance.vision/data/futures/um/monthly/klines/{p}/1m/{p}-1m-{y}-{m:02d}.zip') if b<END else None
 if z:
  txt=zipfile.ZipFile(io.BytesIO(z)).read(f'{p}-1m-{y}-{m:02d}.csv').decode()
  rows=[l.split(',')[:6] for l in txt.split('\n') if l and l[0].isdigit()]; src='archive'
 else: rows=api(p,'1m',60000,a,b); src='api'
 rows=[r for r in rows if a<=int(r[0])<b]
 return rows,src
def load(p,tf,step,start):
 f=f'{OUT}/{p}-{tf}.csv'; end=END//step*step; src={}
 if tf=='1m':
  ym=[]; y,m=2023,1
  while ms(y,m,1)<end: ym.append((y,m)); y,m=(y+(m==12),m%12+1)
  with ThreadPoolExecutor(6) as ex: parts=list(ex.map(lambda q:month(p,*q),ym))
  rows=[r for part,_ in parts for r in part]
  for (_,s) in parts: src[s]=src.get(s,0)+1
 else: rows=api(p,tf,step,start,end)
 rows=[r for r in rows if int(r[0])+step<=end]
 t=[int(r[0]) for r in rows]
 assert t and t[0]<=start and t[-1]+step==end and all(b>a for a,b in zip(t,t[1:])),f'{p} {tf}: wrong range or order'
 gaps=[[a+step,b] for a,b in zip(t,t[1:]) if b-a!=step]
 for r in rows:
  o,h,l,c=map(float,r[1:5]); assert l<=min(o,c)<=max(o,c)<=h
 open(f,'w').write('\n'.join(','.join(map(str,r)) for r in rows)+'\n')
 return dict(candles=len(rows),first=t[0],lastClose=t[-1]+step,gaps=gaps,monthFiles=src)
info=json.loads(raw('https://fapi.binance.com/fapi/v1/exchangeInfo'))
tick={s['symbol']:[f['tickSize'] for f in s['filters'] if f['filterType']=='PRICE_FILTER'][0] for s in info['symbols'] if s['symbol'] in PAIRS}
jobs=[(p,tf,step,st) for p in PAIRS for tf,step,st in (('15m',M15,ms(2022,12,1)),('4h',14400000,ms(2022,12,1)),('1m',60000,ms(2023,1,1)))]
with ThreadPoolExecutor(3) as ex: res=list(ex.map(lambda j:load(*j),jobs))
audit={'source':'Binance USDT-M futures public klines (fapi.binance.com; complete 1m months from data.binance.vision)','dataEnd':END,'tick':tick,'files':{f'{j[0]}-{j[1]}':r for j,r in zip(jobs,res)}}
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1); print(json.dumps(audit))
