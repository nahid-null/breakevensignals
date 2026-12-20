# Plan-63: real Binance SPOT candles (read-only public data).
# 1) The Plan-62 download, unchanged (75 coins: 1H to DATA_END, 1m for June/July/November 2026 + 48 hours before each month).
# 2) BTC filter data: BTCUSDT 1H and exchange 4H candles from 45 days before 1 June 2026 to DATA_END (EMA warm-up), written as
#    BTCUSDT-filter-1h.csv / BTCUSDT-filter-4h.csv ("openTimeMs,open,high,low,close"); only fully closed candles, checked for gaps.
import sys,os,json,time,subprocess,datetime,urllib.request
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan63/data'
H=3600000
DATA_END=int(sys.argv[2]) if len(sys.argv)>2 else int(time.time()*1000)//H*H
here=os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable,os.path.join(here,'..','plan-62','fetch.py'),OUT,str(DATA_END)],check=True)
START=int(datetime.datetime(2026,6,1,tzinfo=datetime.timezone.utc).timestamp()*1000)-45*24*H
def get(url):
 for a in range(5):
  try:
   with urllib.request.urlopen(url,timeout=30) as r: return json.loads(r.read())
  except Exception:
   if a==4: raise
   time.sleep(2+4*a)
info={}
for tf,step in (('1h',H),('4h',4*H)):
 rows=[]; s=START
 while s<DATA_END:
  part=get(f'https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval={tf}&startTime={s}&endTime={DATA_END-1}&limit=1000')
  if not part: break
  rows+=part; s=int(part[-1][0])+step
 rows=[r for r in rows if int(r[0])+step<=DATA_END]          # drop a 4H candle that is still forming
 t=[int(r[0]) for r in rows]
 if t!=list(range(START,START+len(t)*step,step)): raise SystemExit(f'BTC {tf}: gap in candles')
 if DATA_END-(t[-1]+step)>=step: raise SystemExit(f'BTC {tf}: history does not reach DATA_END')
 for r in rows:
  o,h,l,c=map(float,r[1:5])
  if not (l<=min(o,c)<=max(o,c)<=h): raise SystemExit('Invalid OHLC')
 open(f'{OUT}/BTCUSDT-filter-{tf}.csv','w').write('\n'.join(','.join(map(str,r[:5])) for r in rows)+'\n')
 info[tf]=dict(candles=len(rows),first=t[0],lastClose=t[-1]+step)
json.dump(info,open(f'{OUT}/btc-filter-audit.json','w'))
print('BTC filter data',info)
