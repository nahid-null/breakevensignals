# Plan-59: one two-panel PNG per signal row + one PDF contact sheet (4 charts per page), drawn from the same candle files as backtest.ts.
# Usage: python3 charts.py <data dir> [output dir]   (reads results/signals.json)
import json,os,sys,datetime
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.backends.backend_pdf import PdfPages
HERE=os.path.dirname(os.path.abspath(__file__))
DATA=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan59/data'
OUT=sys.argv[2] if len(sys.argv)>2 else os.path.join(HERE,'results')
os.makedirs(os.path.join(OUT,'charts'),exist_ok=True)
UP,DN,BG='#26a69a','#ef5350','#131722'
def load(f): return [[float(x) for x in l.split(',')] for l in open(os.path.join(DATA,f)).read().split()]
cache={}
def candles(coin,month):
    k=(coin,month)
    if k not in cache: cache[k]=(load(f'{coin}-{month:02d}-1h-warmup.csv')+load(f'{coin}-{month:02d}-1h.csv'),load(f'{coin}-{month:02d}-1m.csv'))
    return cache[k]
def ts(ms,f='%Y-%m-%d %H:%M'): return datetime.datetime.fromtimestamp(ms/1000,datetime.timezone.utc).strftime(f)
def draw(ax,cs,w=0.6):
    for i,(t,o,h,l,c) in enumerate(cs):
        col=UP if c>=o else DN
        ax.plot([i,i],[l,h],color=col,lw=0.8,zorder=2)
        ax.add_patch(Rectangle((i-w/2,min(o,c)),w,max(abs(c-o),(h-l)*0.002 if h>l else 1e-12),color=col,zorder=3))
    ax.set_facecolor(BG); ax.tick_params(colors='#b2b5be',labelsize=7); ax.grid(color='#2a2e39',lw=0.4)
    for s in ax.spines.values(): s.set_color('#2a2e39')
def panels(s,axL,axR):
    h1,m1=candles(s['coin'],s['month'])
    xi=next(i for i,c in enumerate(h1) if c[0]==s['cisdTime']); cs=h1[xi-16:xi+1]
    assert len(cs)==17 and cs[15][1]==s['level'] and cs[16][4]==s['zone']
    draw(axL,cs)
    axL.axhline(s['level'],color='#ffd600',lw=1.2,zorder=4); axL.text(0,s['level'],' CISD LEVEL',color='#ffd600',fontsize=7,va='bottom',zorder=5)
    axL.axhline(s['zone'],color='#b388ff',lw=1.2,zorder=4); axL.text(0,s['zone'],' ZONE LINE (X close)',color='#b388ff',fontsize=7,va='bottom',zorder=5)
    axL.set_xlim(-1,17); axL.set_xticks([0,4,8,12,16]); axL.set_xticklabels([ts(cs[i][0],'%m-%d %H:%M') for i in (0,4,8,12,16)])
    axL.set_title('1H: 16 candles of W + CISD candle X (last)',color='#d1d4dc',fontsize=8)
    start=m1[0][0]; ei=int((s['entryTime']-start)//60000)-1
    assert m1[ei][4]==s['entry']
    xe=int((s['exitTime']-start)//60000) if s['exitTime'] else ei+180
    a=max(0,ei-30); b=min(len(m1)-1,xe+3); cs=m1[a:b+1]; e=ei-a; n=len(cs)
    draw(axR,cs)
    axR.add_patch(Rectangle((e,s['sl']),n-e,s['entry']-s['sl'],color='#ef5350',alpha=0.28,zorder=1))
    axR.add_patch(Rectangle((e,s['entry']),n-e,s['tp']-s['entry'],color='#26a69a',alpha=0.22,zorder=1))
    axR.axhline(s['zone'],color='#b388ff',lw=1.2,zorder=4); axR.text(0,s['zone'],' ZONE LINE',color='#b388ff',fontsize=7,va='bottom',zorder=5)
    lo=min(min(c[3] for c in cs),s['sl']); hi=max(max(c[2] for c in cs),s['tp']); pad=(hi-lo)*0.06
    axR.set_ylim(lo-pad,hi+pad); axR.set_xlim(-1,n+1)
    axR.annotate('ENTRY',xy=(e,cs[e][3]),xytext=(e,cs[e][3]-(hi-lo)*0.045),color='#ffffff',fontsize=7,ha='center',va='top',arrowprops=dict(arrowstyle='->',color='#ffffff',lw=1.2),zorder=6)
    for y,lab,col in ((s['entry'],'Entry',"#ffffff"),(s['sl'],'SL','#ef5350'),(s['tp'],'TP 10R','#26a69a')): axR.text(n+0.5,y,f'{lab} {y:g} ',color=col,fontsize=7,ha='right',va='bottom',zorder=6)
    if s['exitTime']: axR.annotate(s['result'],xy=(xe-a,s['sl'] if s['result']=='SL' else s['tp']),xytext=(xe-a,s['sl']+(hi-lo)*0.09 if s['result']=='SL' else s['tp']-(hi-lo)*0.09),color='#ffd600',fontsize=7,ha='center',arrowprops=dict(arrowstyle='->',color='#ffd600',lw=1),zorder=6)
    tk=sorted(set([0,e,n-1])); axR.set_xticks(tk); axR.set_xticklabels([ts(cs[i][0],'%H:%M') for i in tk])
    axR.set_title('1m: 30 min before entry to '+('exit' if s['exitTime'] else '3 hours after entry (OPEN)'),color='#d1d4dc',fontsize=8)
def title(s): return f"{s['variant']} ({s['label']}) | {s['coin']} | CISD candle {ts(s['cisdTime'])} UTC | {s['result']}"
sig=json.load(open(os.path.join(HERE,'results','signals.json')))
names=[]
for s in sig:
    fig,(l,r)=plt.subplots(1,2,figsize=(15,5.6),facecolor=BG)
    panels(s,l,r); fig.suptitle(title(s),color='#ffffff',fontsize=12); fig.tight_layout(rect=(0,0,1,0.95))
    name=f"{s['variant']}_{s['coin']}_{ts(s['cisdTime'],'%Y%m%d-%H%M')}_{s['result']}.png"
    fig.savefig(os.path.join(OUT,'charts',name),dpi=110,facecolor=BG); plt.close(fig); names.append(name)
with PdfPages(os.path.join(OUT,'plan59-contact-sheet.pdf')) as pdf:
    for p in range(0,len(sig),4):
        fig=plt.figure(figsize=(11.7,16.5),facecolor=BG)
        sub=fig.subfigures(4,1)
        for sf,s in zip(sub,sig[p:p+4]):
            sf.set_facecolor(BG); l,r=sf.subplots(1,2); panels(s,l,r); sf.suptitle(title(s),color='#ffffff',fontsize=10); sf.subplots_adjust(top=0.84,bottom=0.1,left=0.06,right=0.98,wspace=0.14)
        for sf in sub[len(sig[p:p+4]):]: sf.set_facecolor(BG)
        pdf.savefig(fig,facecolor=BG); plt.close(fig)
print(len(names),'charts +',-(-len(sig)//4),'PDF pages ->',OUT)
