# Plan-62: download and validate real Binance SPOT candles for the owner's 75-coin list (read-only public data).
# Per coin: <COIN>-1h.csv = hourly candles from 72h before 1 June 2026 to DATA_END (the latest fully closed 1H candle at run time);
# per coin and month: <COIN>-<MM>-1m.csv = the 48 hours of 1m candles before the month + the whole month.
# Rows are "openTimeMs,open,high,low,close" with prices as Binance printed them. A coin/month that is missing or incomplete is skipped with its reason.
import urllib.request,urllib.error,zipfile,io,csv,calendar,datetime,concurrent.futures,json,os,sys,time
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan62/data'
os.makedirs(OUT,exist_ok=True)
coins='NEARUSDT LINKUSDT ENAUSDT PENGUUSDT BTCUSDT ETHUSDT BNBUSDT SOLUSDT XRPUSDT DOGEUSDT ADAUSDT TRXUSDT AVAXUSDT DOTUSDT POLUSDT LTCUSDT BCHUSDT UNIUSDT ATOMUSDT ETCUSDT XLMUSDT FILUSDT APTUSDT ARBUSDT OPUSDT INJUSDT SUIUSDT SEIUSDT TIAUSDT RUNEUSDT AAVEUSDT FETUSDT RENDERUSDT IMXUSDT GRTUSDT ALGOUSDT VETUSDT HBARUSDT ICPUSDT STXUSDT MKRUSDT SANDUSDT MANAUSDT AXSUSDT GALAUSDT CRVUSDT LDOUSDT PEPEUSDT SHIBUSDT WIFUSDT BONKUSDT FLOKIUSDT JUPUSDT TONUSDT TAOUSDT WLDUSDT ONDOUSDT PYTHUSDT STRKUSDT DYDXUSDT COMPUSDT SNXUSDT EGLDUSDT THETAUSDT ZECUSDT XTZUSDT EOSUSDT NEOUSDT KAVAUSDT CAKEUSDT ENSUSDT 1INCHUSDT ARUSDT ZROUSDT JTOUSDT'.split(); months=[6,7,11]
H=3600000; M=60000; PRE=48*H; WARM=72*H
DATA_END=int(sys.argv[2]) if len(sys.argv)>2 else int(time.time()*1000)//H*H   # close time of the latest fully closed 1H candle
def ms(y,m): return int(datetime.datetime(y+(m>12),(m-1)%12+1,1,tzinfo=datetime.timezone.utc).timestamp()*1000)
def get(url,t=90):
 for a in range(5):
  try:
   with urllib.request.urlopen(url,timeout=t) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code in (400,404) or a==4: raise
  except Exception:
   if a==4: raise
  time.sleep(2+4*a)
def check(rows):
 for r in rows:
  o,h,l,c=map(float,r[1:5])
  if not (l<=min(o,c)<=max(o,c)<=h): raise ValueError('Invalid OHLC')
def api(coin,tf,start,end):
 step=H if tf=='1h' else M; rows=[]; s=start
 while s<end:
  part=json.loads(get(f'https://api.binance.com/api/v3/klines?symbol={coin}&interval={tf}&startTime={s}&endTime={end-1}&limit=1000',30))
  if not part: break
  rows+=part; s=int(part[-1][0])+step
 check(rows)
 return [(int(r[0]),r[1],r[2],r[3],r[4]) for r in rows]
def archive(coin,month):
 url=f'https://data.binance.vision/data/spot/monthly/klines/{coin}/1m/{coin}-1m-2026-{month:02d}.zip'
 with zipfile.ZipFile(io.BytesIO(get(url))) as z:
  names=z.namelist()
  if len(names)!=1 or not names[0].endswith('.csv'): raise ValueError('Unexpected archive')
  rows=list(csv.reader(io.StringIO(z.read(names[0]).decode())))
 times=[int(r[0])//(1000 if int(r[0])>10**14 else 1) for r in rows]
 start=ms(2026,month); expected=calendar.monthrange(2026,month)[1]*1440
 if len(times)!=expected or times!=list(range(start,start+expected*M,M)): raise ValueError(f'Incomplete 1m month: {len(times)} of {expected}')
 check(rows)
 return [(t,r[1],r[2],r[3],r[4]) for t,r in zip(times,rows)]
def dump(name,rows): open(f'{OUT}/{name}','w').write('\n'.join(','.join(map(str,r)) for r in rows)+'\n')
def job(c):
 res=[]
 try:
  h=api(c,'1h',ms(2026,6)-WARM,DATA_END)
  if not h: raise ValueError('No 1H candles')
  if h[-1][0]!=DATA_END-H: raise ValueError('1H history does not reach DATA_END')
 except Exception as e:
  return [dict(coin=c,month=m,ok=False,reason=f'1H history: {type(e).__name__}: {e}') for m in months]
 ht=[r[0] for r in h]; pos={t:i for i,t in enumerate(ht)}
 dump(f'{c}-1h.csv',h)
 for m in months:
  try:
   a=ms(2026,m)-WARM; b=ms(2026,m+1)
   if a not in pos: raise ValueError('No 1H warm-up before the month (coin not trading yet)')
   i=pos[a]; n=(b-a)//H
   if ht[i:i+n]!=list(range(a,b,H)): raise ValueError('1H gap in warm-up or month')
   later=ht[i+n:]; gaps=(DATA_END-b)//H-len(later)
   pre=api(c,'1m',ms(2026,m)-PRE,ms(2026,m))
   if [r[0] for r in pre]!=list(range(ms(2026,m)-PRE,ms(2026,m),M)): raise ValueError(f'Incomplete 1m before the month: {len(pre)} of 2880')
   mi=archive(c,m)
   dump(f'{c}-{m:02d}-1m.csv',pre+mi)
   res.append(dict(coin=c,month=m,ok=True,h1_month=(b-ms(2026,m))//H,m1=len(mi),m1_pre=len(pre),h1_total=len(h),h1_gaps_after_month=gaps))
  except Exception as e:
   res.append(dict(coin=c,month=m,ok=False,reason=f'{type(e).__name__}: {e}'))
 return res
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: res=[r for rs in pool.map(job,coins) for r in rs]
json.dump(dict(dataEnd=DATA_END,dataEndUtc=datetime.datetime.fromtimestamp(DATA_END/1000,datetime.timezone.utc).strftime('%Y-%m-%d %H:%M'),source='api.binance.com/api/v3/klines (1H, 1m before each month) + data.binance.vision spot monthly 1m archives',rows=res),open(f'{OUT}/data-audit.json','w'),indent=1)
ok=[r for r in res if r['ok']]
print('DATA_END',DATA_END,';',len(ok),'of',len(res),'coin-months OK;',sum(r['m1'] for r in ok),'1m in months;',sum(r['h1_month'] for r in ok),'1h in months; gaps after month:',sum(r['h1_gaps_after_month'] for r in ok))
for r in res:
 if not r['ok']: print('SKIPPED',r['coin'],r['month'],r['reason'])
