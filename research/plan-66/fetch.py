# Plan-66: real Binance USDT-M futures candles (public, read-only). 15m / 4h / 1d for each pair, last 365 days + 60 days warm-up; BTCUSDT is the filter reference.
# A pair the exchange does not list is written to the audit as DATA NOT AVAILABLE; nothing is invented.
import sys,os,json,time,urllib.request,urllib.error
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan66/data'; os.makedirs(OUT,exist_ok=True)
M15=900000; D=86400000
DATA_END=int(sys.argv[2]) if len(sys.argv)>2 else int(time.time()*1000)//M15*M15
EVAL_START=DATA_END-365*D; START=(EVAL_START-60*D)//D*D
PAIRS=['LINKUSDT','NEARUSDT','PENGUUSDT','AISHBUSDT','ETHUSDT','SOLUSDT','AVAXUSDT','DOGEUSDT','SUIUSDT','APTUSDT','INJUSDT','ARBUSDT','XRPUSDT','ADAUSDT','DOTUSDT','OPUSDT','BTCUSDT']
def get(url):
 for a in range(5):
  try:
   with urllib.request.urlopen(url,timeout=30) as r: return json.loads(r.read())
  except urllib.error.HTTPError as e:
   if e.code==400: return {'err':e.read().decode()}
   if a==4: raise
   time.sleep(2+4*a)
  except Exception:
   if a==4: raise
   time.sleep(2+4*a)
audit={'source':'Binance USDT-M futures public klines (fapi.binance.com)','dataEnd':DATA_END,'evalStart':EVAL_START,'warmupStart':START,'pairs':{}}
for p in PAIRS:
 info={}
 try:
  for tf,step in (('15m',M15),('4h',14400000),('1d',D)):
   rows=[]; s=START
   while s<DATA_END:
    part=get(f'https://fapi.binance.com/fapi/v1/klines?symbol={p}&interval={tf}&startTime={s}&endTime={DATA_END-1}&limit=1500')
    if isinstance(part,dict): raise ValueError(part['err'])
    if not part: break
    rows+=part; s=int(part[-1][0])+step
   rows=[r for r in rows if int(r[0])+step<=DATA_END]
   if not rows: raise ValueError('no candles')
   t=[int(r[0]) for r in rows]
   if t!=list(range(t[0],t[0]+len(t)*step,step)): raise ValueError(f'{tf}: gap in candles')
   for r in rows:
    o,h,l,c=map(float,r[1:5])
    if not (l<=min(o,c)<=max(o,c)<=h): raise ValueError('invalid OHLC')
   open(f'{OUT}/{p}-{tf}.csv','w').write('\n'.join(','.join(map(str,r[:6])) for r in rows)+'\n')
   info[tf]=dict(candles=len(rows),first=t[0],lastClose=t[-1]+step)
  info['status']='OK'
 except Exception as e:
  info={'status':'DATA NOT AVAILABLE','reason':str(e)[:200]}
 audit['pairs'][p]=info; print(p,info)
json.dump(audit,open(f'{OUT}/data-audit.json','w'),indent=1)
