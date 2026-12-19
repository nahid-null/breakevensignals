# Plan-61: download and validate real Binance SPOT candles (read-only public archives, data.binance.vision), same pipeline as Plan-60, for 1 Jan - 18 Dec 2026.
# Per coin: <OUT>/<COIN>-1h.csv (December 2025 warm-up + 1 Jan .. 18 Dec 2026) and <OUT>/<COIN>-1m.csv (1 Jan .. 18 Dec 2026, continuous),
# rows "openTimeMs,open,high,low,close", plus data-audit.json. A coin with a missing or incomplete archive is skipped with its reason (and a spare coin is tried).
import urllib.request,urllib.error,zipfile,io,csv,calendar,datetime,concurrent.futures,json,os,sys,time
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan61/data'
os.makedirs(OUT,exist_ok=True)
OLD='BTCUSDT ETHUSDT SOLUSDT BNBUSDT XRPUSDT DOGEUSDT ADAUSDT AVAXUSDT LINKUSDT NEARUSDT'.split()
NEW='TRXUSDT DOTUSDT POLUSDT LTCUSDT ATOMUSDT UNIUSDT APTUSDT ARBUSDT OPUSDT SUIUSDT'.split()
SPARE='BCHUSDT FILUSDT INJUSDT AAVEUSDT ETCUSDT'.split()
B='https://data.binance.vision/data/spot'; LAST=18
def ms(y,m,d=1): return int(datetime.datetime(y,m,d,tzinfo=datetime.timezone.utc).timestamp()*1000)
def get(url,t=180):
 for a in range(5):
  try:
   with urllib.request.urlopen(url,timeout=t) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404 or a==4: raise
  except Exception:
   if a==4: raise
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
def month(coin,y,m,tf):
 step=60000 if tf=='1m' else 3600000
 return rows(f'{B}/monthly/klines/{coin}/{tf}/{coin}-{tf}-{y}-{m:02d}.zip',ms(y,m),calendar.monthrange(y,m)[1]*86400000//step,step)
def day(coin,d,tf):
 step=60000 if tf=='1m' else 3600000
 return rows(f'{B}/daily/klines/{coin}/{tf}/{coin}-{tf}-2026-12-{d:02d}.zip',ms(2026,12,d),86400000//step,step)
def job(c):
 try:
  h=month(c,2025,12,'1h')+[x for m in range(1,12) for x in month(c,2026,m,'1h')]+[x for d in range(1,LAST+1) for x in day(c,d,'1h')]
  with open(f'{OUT}/{c}-1m.csv','w') as f:
   n=0
   for m in range(1,12):
    r=month(c,2026,m,'1m'); n+=len(r); f.write('\n'.join(r)+'\n')
   for d in range(1,LAST+1):
    r=day(c,d,'1m'); n+=len(r); f.write('\n'.join(r)+'\n')
 except Exception as e:
  try: os.remove(f'{OUT}/{c}-1m.csv')
  except OSError: pass
  return dict(coin=c,ok=False,reason=f'{type(e).__name__}: {e}')
 open(f'{OUT}/{c}-1h.csv','w').write('\n'.join(h)+'\n')
 return dict(coin=c,ok=True,h1=len(h),m1=n,gaps=0,source=B)
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: res=list(pool.map(job,OLD+NEW))
for s in SPARE:
 if sum(r['ok'] for r in res)>=20: break
 r=job(s); r['spare']=True; res.append(r)
for r in res: r['group']='old' if r['coin'] in OLD else 'new'
json.dump(res,open(f'{OUT}/data-audit.json','w'),indent=1)
for r in res: print(r)
