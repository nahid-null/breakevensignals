# Plan-62: one two-panel PNG per signal (first 200 by entry time) + one PDF contact sheet (4 charts per page),
# drawn from the same candle files as backtest.ts; every chart re-asserts the signal's CISD level, zone line and entry price.
# Usage: python3 charts.py <data dir> <output dir>   (reads results/signals.json)
import json,os,sys,datetime
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.backends.backend_pdf import PdfPages
HERE=os.path.dirname(os.path.abspath(__file__))
DATA=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan62/data'
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/plan62/out'
MAXC=200
os.makedirs(os.path.join(OUT,'charts'),exist_ok=True)
UP,DN,BG='#26a69a','#ef5350','#131722'
def load(f): return [[float(x) for x in l.split(',')] for l in open(os.path.join(DATA,f)).read().split()]
cache={}
def get(name):
    if name not in cache:
        if len(cache)>6: cache.clear()
        cache[name]=load(name)
    return cache[name]
def ts(ms,f='%Y-%m-%d %H:%M'): return datetime.datetime.fromtimestamp(ms/1000,datetime.timezone.utc).strftime(f)
def draw(ax,cs,w=0.6):
    for i,(t,o,h,l,c) in enumerate(cs):
        col=UP if c>=o else DN
        ax.plot([i,i],[l,h],color=col,lw=0.8,zorder=2)
        ax.add_patch(Rectangle((i-w/2,min(o,c)),w,max(abs(c-o),(h-l)*0.002 if h>l else 1e-12),color=col,zorder=3))
    ax.set_facecolor(BG); ax.tick_params(colors='#b2b5be',labelsize=7); ax.grid(color='#2a2e39',lw=0.4)
    for s in ax.spines.values(): s.set_color('#2a2e39')
def panels(s,axL,axR):
    h1=get(f"{s['coin']}-1h.csv"); m1=get(f"{s['coin']}-{s['month']:02d}-1m.csv")
    xi=int((s['xTime']-h1[0][0])//3600000); cs=h1[xi-16:xi+1]
    assert len(cs)==17 and cs[16][0]==s['xTime'] and cs[15][1]==s['level'] and cs[16][4]==s['zone']
    draw(axL,cs)
    axL.axvspan(7.5,15.5,color='#ffffff',alpha=0.07,zorder=1); axL.text(11.5,0.98,'window W (8 candles)',transform=axL.get_xaxis_transform(),color='#b2b5be',fontsize=7,ha='center',va='top')
    axL.axhline(s['level'],color='#ffd600',lw=1.2,zorder=4); axL.text(0,s['level'],' CISD LEVEL',color='#ffd600',fontsize=7,va='bottom',zorder=5)
    axL.axhline(s['zone'],color='#b388ff',lw=1.2,zorder=4); axL.text(0,s['zone'],' ZONE LINE (X close)',color='#b388ff',fontsize=7,va='top',zorder=5)
    axL.set_xlim(-1,17); axL.set_xticks([0,4,8,12,16]); axL.set_xticklabels([ts(cs[i][0],'%m-%d %H:%M') for i in (0,4,8,12,16)])
    axL.set_title('1H: 16 candles before X + CISD candle X (last)',color='#d1d4dc',fontsize=8)
    ei=s['entryIdx']
    assert m1[ei][4]==s['entry'] and m1[ei][0]+60000==s['entryTime']
    a=max(0,ei-30); b=min(len(m1)-1,ei+180); cs=m1[a:b+1]; e=ei-a; n=len(cs)
    draw(axR,cs)
    axR.axhline(s['zone'],color='#b388ff',lw=1.2,zorder=4); axR.text(0,s['zone'],' ZONE LINE',color='#b388ff',fontsize=7,va='bottom',zorder=5)
    axR.axhline(s['tp'],color='#00e676',lw=1.2,ls='--',zorder=4); axR.text(n+0.5,s['tp'],f"TP {s['tp']:g} ",color='#00e676',fontsize=7,ha='right',va='bottom',zorder=6)
    long=s['dir']=='LONG'
    lo=min(min(c[3] for c in cs),s['tp']); hi=max(max(c[2] for c in cs),s['tp']); pad=(hi-lo)*0.08
    axR.set_ylim(lo-pad,hi+pad); axR.set_xlim(-1,n+1)
    if long: axR.annotate(f"ENTRY {s['entry']:g}",xy=(e,cs[e][3]),xytext=(e,cs[e][3]-(hi-lo)*0.07),color='#ffffff',fontsize=7,ha='center',va='top',arrowprops=dict(arrowstyle='->',color='#ffffff',lw=1.2),zorder=6)
    else: axR.annotate(f"ENTRY {s['entry']:g}",xy=(e,cs[e][2]),xytext=(e,cs[e][2]+(hi-lo)*0.07),color='#ffffff',fontsize=7,ha='center',va='bottom',arrowprops=dict(arrowstyle='->',color='#ffffff',lw=1.2),zorder=6)
    tk=sorted(set([0,e,n-1])); axR.set_xticks(tk); axR.set_xticklabels([ts(cs[i][0],'%H:%M') for i in tk])
    axR.set_title('1m: 30 minutes before the entry candle to 3 hours after entry',color='#d1d4dc',fontsize=8)
def title(s): return f"{s['coin']} | {s['dir']} | CISD candle {ts(s['xTime'])} UTC | {s['status']}"
allsig=json.load(open(os.path.join(HERE,'results','signals.json'))); sig=allsig[:MAXC]
names=[]
for n,s in enumerate(sig):
    fig,(l,r)=plt.subplots(1,2,figsize=(15,5.6),facecolor=BG)
    panels(s,l,r); fig.suptitle(title(s),color='#ffffff',fontsize=12); fig.tight_layout(rect=(0,0,1,0.95))
    name=f"{n+1:03d}_{s['coin']}_{s['dir']}_{ts(s['xTime'],'%Y%m%d-%H%M')}_{s['status'].replace(' ','-')}.png"
    fig.savefig(os.path.join(OUT,'charts',name),dpi=80,facecolor=BG); plt.close(fig); names.append(name)
with PdfPages(os.path.join(OUT,'plan62-contact-sheet.pdf')) as pdf:
    for p in range(0,len(sig),4):
        fig=plt.figure(figsize=(11.7,16.5),facecolor=BG)
        sub=fig.subfigures(4,1)
        for sf,s in zip(sub,sig[p:p+4]):
            sf.set_facecolor(BG); l,r=sf.subplots(1,2); panels(s,l,r); sf.suptitle(title(s),color='#ffffff',fontsize=10); sf.subplots_adjust(top=0.84,bottom=0.1,left=0.06,right=0.98,wspace=0.14)
        for sf in sub[len(sig[p:p+4]):]: sf.set_facecolor(BG)
        pdf.savefig(fig,facecolor=BG); plt.close(fig)
print(len(names),'charts of',len(allsig),'signals +',-(-len(sig)//4),'PDF pages ->',OUT)
