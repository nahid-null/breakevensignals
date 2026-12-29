"""Public archives only. Downloads into /tmp, validates hashes before use."""
import csv, hashlib, io, json, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
OUT=Path(sys.argv[1]); OUT.mkdir(parents=True,exist_ok=True)
PAIRS=['LINKUSDT','NEARUSDT','PENGUUSDT']
MONTHS=['2026-05','2026-06','2026-07','2026-10','2026-11']
BASE='https://data.binance.vision/data/futures/um/monthly/klines'
def get(url):
    with urllib.request.urlopen(url,timeout=55) as r: return r.read()
def fetch(job):
    pair,month=job; name=f'{pair}-1m-{month}.zip';url=f'{BASE}/{pair}/1m/{name}'
    raw=get(url); expected=get(url+'.CHECKSUM').decode().split()[0]; actual=hashlib.sha256(raw).hexdigest()
    assert actual==expected,f'{name}: checksum mismatch'
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        names=z.namelist(); assert len(names)==1
        lines=z.read(names[0]).decode(); rows=[]
        for r in csv.reader(io.StringIO(lines)):
            if not r[0].isdigit():continue
            vals=[float(x) for x in r[:6]]; vals[0]=int(vals[0]); rows.append(vals)
    assert rows
    import calendar
    y,m=map(int,month.split('-'));start=calendar.timegm((y,m,1,0,0,0))*1000
    end=start+calendar.monthrange(y,m)[1]*86400000
    assert rows[0][0]==start and rows[-1][0]+60000==end
    assert len(rows)==(end-start)//60000
    for i,r in enumerate(rows):
        assert r[0]==start+i*60000 and r[3]<=min(r[1],r[4])<=max(r[1],r[4])<=r[2] and r[5]>=0
    path=OUT/f'{pair}-{month}.csv'
    with path.open('w') as f:csv.writer(f).writerows(rows)
    audit=dict(pair=pair,month=month,candles=len(rows),first=start,end=end,url=url,archive_sha256=actual,csv_sha256=hashlib.sha256(path.read_bytes()).hexdigest(),gaps=0)
    print(pair,month,len(rows),'validated',flush=True);return audit
if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=3) as ex: audits=list(ex.map(fetch,[(p,m) for p in PAIRS for m in MONTHS]))
    (OUT/'data-audit.json').write_text(json.dumps(audits,indent=2));print('ALL 15 ARCHIVES VERIFIED',flush=True)
