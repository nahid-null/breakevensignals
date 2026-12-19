# Plan-56: download and validate real Binance SPOT candles (read-only public data).
# Writes /tmp/plan56/data/<COIN>-<MM>-<tf>.csv as "openTimeMs,open,high,low,close" (prices as Binance printed them).
import urllib.request,zipfile,io,csv,calendar,datetime,concurrent.futures,json,os,sys
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan56/data'
os.makedirs(OUT,exist_ok=True)
coins=['NEARUSDT','LINKUSDT','ENAUSDT','PENGUUSDT']; months=[6,7,11]
def ms(y,m): return int(datetime.datetime(y,m,1,tzinfo=datetime.timezone.utc).timestamp()*1000)
def check(rows):
 for r in rows:
  o,h,l,c=map(float,r[1:5])
  if not (l<=min(o,c)<=max(o,c)<=h): raise ValueError('Invalid OHLC')
def archive(job):
 coin,month,tf=job
 url=f'https://data.binance.vision/data/spot/monthly/klines/{coin}/{tf}/{coin}-{tf}-2026-{month:02d}.zip'
 with urllib.request.urlopen(url,timeout=60) as r: raw=r.read()
 with zipfile.ZipFile(io.BytesIO(raw)) as z:
  names=z.namelist()
  if len(names)!=1 or not names[0].endswith('.csv'): raise ValueError('Unexpected archive')
  rows=list(csv.reader(io.StringIO(z.read(names[0]).decode())))
 times=[int(r[0])//(1000 if int(r[0])>10**14 else 1) for r in rows]
 step=60000 if tf=='1m' else 3600000
 start=ms(2026,month); expected=calendar.monthrange(2026,month)[1]*86400000//step
 if len(times)!=expected or times!=list(range(start,start+expected*step,step)): raise ValueError(f'Incomplete candles {coin} {month} {tf}')
 check(rows)
 with open(f'{OUT}/{coin}-{month:02d}-{tf}.csv','w') as f:
  for t,r in zip(times,rows): f.write(f'{t},{r[1]},{r[2]},{r[3]},{r[4]}\n')
 return dict(coin=coin,month=month,timeframe=tf,candles=len(rows),gaps=0,url=url)
def warm(job):
 c,m=job; start=ms(2026,m)
 url=f'https://api.binance.com/api/v3/klines?symbol={c}&interval=1h&startTime={start-172800000}&endTime={start-1}&limit=1000'
 with urllib.request.urlopen(url,timeout=30) as r: rows=json.load(r)
 if [int(r[0]) for r in rows]!=list(range(start-172800000,start,3600000)): raise ValueError('Missing warmup')
 check(rows)
 with open(f'{OUT}/{c}-{m:02d}-1h-warmup.csv','w') as f:
  for r in rows: f.write(f'{r[0]},{r[1]},{r[2]},{r[3]},{r[4]}\n')
 return dict(coin=c,month=m,timeframe='1h warmup',candles=len(rows),gaps=0,url=url)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 res=list(pool.map(archive,[(c,m,t) for c in coins for m in months for t in ['1h','1m']]))
 res+=list(pool.map(warm,[(c,m) for c in coins for m in months]))
json.dump(res,open(f'{OUT}/data-audit.json','w'),indent=2)
print(len(res),'files OK;',sum(r['candles'] for r in res if r['timeframe']=='1m'),'1m candles;',sum(r['candles'] for r in res if r['timeframe']=='1h'),'1h candles;',sum(r['candles'] for r in res if r['timeframe']=='1h warmup'),'warmup candles')
