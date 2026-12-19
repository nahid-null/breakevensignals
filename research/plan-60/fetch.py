# Plan-60: download and validate real Binance SPOT candles (read-only public archives, data.binance.vision).
# Per coin: <OUT>/<COIN>-1h.csv (May..November 2026, hourly) and <OUT>/<COIN>-1m.csv (1 June 2026 .. last complete December day, continuous),
# rows "openTimeMs,open,high,low,close" with prices as Binance printed them, plus data-audit.json. A coin with a missing or incomplete archive is skipped with its reason.
import urllib.request,urllib.error,zipfile,io,csv,calendar,datetime,concurrent.futures,json,os,sys,time
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan60/data'
os.makedirs(OUT,exist_ok=True)
coins='BTCUSDT ETHUSDT SOLUSDT BNBUSDT XRPUSDT DOGEUSDT ADAUSDT AVAXUSDT LINKUSDT NEARUSDT'.split()
B='https://data.binance.vision/data/spot'
def ms(y,m,d=1): return int(datetime.datetime(y,m,d,tzinfo=datetime.timezone.utc).timestamp()*1000)
def get(url,t=120):
 for a in range(4):
  try:
   with urllib.request.urlopen(url,timeout=t) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404 or a==3: raise
  except Exception:
   if a==3: raise
  time.sleep(2+3*a)
def rows(url,start,n,step):
 with zipfile.ZipFile(io.BytesIO(get(url))) as z:
  names=z.namelist()
  if len(names)!=1 or not names[0].endswith('.csv'): raise ValueError('Unexpected archive')
  rs=list(csv.reader(io.StringIO(z.read(names[0]).decode())))
 ts=[int(r[0])//(1000 if int(r[0])>10**14 else 1) for r in rs]
 if ts!=list(range(start,start+n*step,step)): raise ValueError(f'Incomplete candles: {len(ts)} of {n} in {url.rsplit("/",1)[1]}')
 for r in rs:
  o,h,l,c=map(float,r[1:5])
  if not (l<=min(o,c)<=max(o,c)<=h): raise ValueError('Invalid OHLC')
 return [f'{t},{r[1]},{r[2]},{r[3]},{r[4]}' for t,r in zip(ts,rs)]
def month(coin,m,tf):
 step=60000 if tf=='1m' else 3600000
 return rows(f'{B}/monthly/klines/{coin}/{tf}/{coin}-{tf}-2026-{m:02d}.zip',ms(2026,m),calendar.monthrange(2026,m)[1]*86400000//step,step)
def day(coin,d): return rows(f'{B}/daily/klines/{coin}/1m/{coin}-1m-2026-12-{d:02d}.zip',ms(2026,12,d),1440,60000)
def job(c):
 try:
  h=[x for m in range(5,12) for x in month(c,m,'1h')]
  mi=[x for m in range(6,12) for x in month(c,m,'1m')]
  last=0
  for d in range(1,32):
   try: mi+=day(c,d); last=d
   except urllib.error.HTTPError as e:
    if e.code==404: break
    raise
 except Exception as e: return dict(coin=c,ok=False,reason=f'{type(e).__name__}: {e}')
 open(f'{OUT}/{c}-1h.csv','w').write('\n'.join(h)+'\n'); open(f'{OUT}/{c}-1m.csv','w').write('\n'.join(mi)+'\n')
 return dict(coin=c,ok=True,h1=len(h),m1=len(mi),gaps=0,m1_from='2026-06-01 00:00',m1_last_december_day=last,source=B)
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: res=list(pool.map(job,coins))
json.dump(res,open(f'{OUT}/data-audit.json','w'),indent=1)
for r in res: print(r)
