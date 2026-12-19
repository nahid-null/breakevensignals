# Plan-59: download and validate real Binance SPOT candles for the owner's 75-coin list (read-only public data).
# Writes <OUT>/<COIN>-<MM>-<tf>.csv as "openTimeMs,open,high,low,close" (prices as Binance printed them) and data-audit.json.
# A coin/month whose archive does not exist or is incomplete is skipped and recorded with its reason.
import urllib.request,urllib.error,zipfile,io,csv,calendar,datetime,concurrent.futures,json,os,sys,time
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan59/data'
os.makedirs(OUT,exist_ok=True)
coins='NEARUSDT LINKUSDT ENAUSDT PENGUUSDT BTCUSDT ETHUSDT BNBUSDT SOLUSDT XRPUSDT DOGEUSDT ADAUSDT TRXUSDT AVAXUSDT DOTUSDT POLUSDT LTCUSDT BCHUSDT UNIUSDT ATOMUSDT ETCUSDT XLMUSDT FILUSDT APTUSDT ARBUSDT OPUSDT INJUSDT SUIUSDT SEIUSDT TIAUSDT RUNEUSDT AAVEUSDT FETUSDT RENDERUSDT IMXUSDT GRTUSDT ALGOUSDT VETUSDT HBARUSDT ICPUSDT STXUSDT MKRUSDT SANDUSDT MANAUSDT AXSUSDT GALAUSDT CRVUSDT LDOUSDT PEPEUSDT SHIBUSDT WIFUSDT BONKUSDT FLOKIUSDT JUPUSDT TONUSDT TAOUSDT WLDUSDT ONDOUSDT PYTHUSDT STRKUSDT DYDXUSDT COMPUSDT SNXUSDT EGLDUSDT THETAUSDT ZECUSDT XTZUSDT EOSUSDT NEOUSDT KAVAUSDT CAKEUSDT ENSUSDT 1INCHUSDT ARUSDT ZROUSDT JTOUSDT'.split(); months=[6,7,11]
def ms(y,m): return int(datetime.datetime(y,m,1,tzinfo=datetime.timezone.utc).timestamp()*1000)
def get(url,t=90):
 for a in range(4):
  try:
   with urllib.request.urlopen(url,timeout=t) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404: raise
   if a==3: raise
  except Exception:
   if a==3: raise
  time.sleep(2+3*a)
def check(rows):
 for r in rows:
  o,h,l,c=map(float,r[1:5])
  if not (l<=min(o,c)<=max(o,c)<=h): raise ValueError('Invalid OHLC')
def archive(coin,month,tf):
 url=f'https://data.binance.vision/data/spot/monthly/klines/{coin}/{tf}/{coin}-{tf}-2026-{month:02d}.zip'
 with zipfile.ZipFile(io.BytesIO(get(url))) as z:
  names=z.namelist()
  if len(names)!=1 or not names[0].endswith('.csv'): raise ValueError('Unexpected archive')
  rows=list(csv.reader(io.StringIO(z.read(names[0]).decode())))
 times=[int(r[0])//(1000 if int(r[0])>10**14 else 1) for r in rows]
 step=60000 if tf=='1m' else 3600000
 start=ms(2026,month); expected=calendar.monthrange(2026,month)[1]*86400000//step
 if len(times)!=expected or times!=list(range(start,start+expected*step,step)): raise ValueError(f'Incomplete candles: {len(times)} of {expected}')
 check(rows)
 return [f'{t},{r[1]},{r[2]},{r[3]},{r[4]}' for t,r in zip(times,rows)],url
def warm(c,m):
 start=ms(2026,m)
 url=f'https://api.binance.com/api/v3/klines?symbol={c}&interval=1h&startTime={start-172800000}&endTime={start-1}&limit=1000'
 rows=json.loads(get(url,30))
 if [int(r[0]) for r in rows]!=list(range(start-172800000,start,3600000)): raise ValueError('Incomplete warm-up')
 check(rows)
 return [f'{r[0]},{r[1]},{r[2]},{r[3]},{r[4]}' for r in rows],url
def job(j):
 c,m=j
 try:
  h,u1=archive(c,m,'1h'); mi,u2=archive(c,m,'1m'); w,u3=warm(c,m)
 except Exception as e:
  return dict(coin=c,month=m,ok=False,reason=f'{type(e).__name__}: {e}')
 for name,rows in [('1h',h),('1m',mi),('1h-warmup',w)]: open(f'{OUT}/{c}-{m:02d}-{name}.csv','w').write('\n'.join(rows)+'\n')
 return dict(coin=c,month=m,ok=True,h1=len(h),m1=len(mi),warmup=len(w),gaps=0,urls=[u1,u2,u3])
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: res=list(pool.map(job,[(c,m) for c in coins for m in months]))
json.dump(res,open(f'{OUT}/data-audit.json','w'),indent=1)
ok=[r for r in res if r['ok']]
print(len(ok),'of',len(res),'coin-months OK;',sum(r['m1'] for r in ok),'1m;',sum(r['h1'] for r in ok),'1h;',sum(r['warmup'] for r in ok),'warm-up')
for r in res:
 if not r['ok']: print('SKIPPED',r['coin'],r['month'],r['reason'])
