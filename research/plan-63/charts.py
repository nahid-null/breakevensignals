# Plan-63: one two-panel PNG per baseline STILL OPEN signal (max 60, worst floating result first) + a PDF contact sheet (4 per page).
# Also re-derives the BTC filter values of EVERY baseline signal with separately written code and stops on any disagreement.
# Usage: python3 charts.py <data dir> <output dir>   (reads results/signals.json)
import json,os,sys,datetime
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.backends.backend_pdf import PdfPages
HERE=os.path.dirname(os.path.abspath(__file__))
DATA=sys.argv[1] if len(sys.argv)>1 else '/tmp/plan63/data'
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/plan63/out'
MAXC=60; H=3600000; H4=4*H
os.makedirs(os.path.join(OUT,'charts'),exist_ok=True)
UP,DN,BG='#26a69a','#ef5350','#131722'
def load(f): return [[float(x) for x in l.split(',')] for l in open(os.path.join(DATA,f)).read().split()]
def ts(ms,f='%Y-%m-%d %H:%M'): return datetime.datetime.fromtimestamp(ms/1000,datetime.timezone.utc).strftime(f)
b1=load('BTCUSDT-filter-1h.csv'); b4=load('BTCUSDT-filter-4h.csv')
# independent EMA50: running form, seed = mean of the first 50 closes
emav=[None]*len(b4); e=sum(c[4] for c in b4[:50])/50; emav[49]=e
for i in range(50,len(b4)): e=e+(b4[i][4]-e)*2/51; emav[i]=e
close1={int(c[0])+H:c[4] for c in b1}            # by close time
def btc(T):
    j=max(i for i,c in enumerate(b4) if c[0]+H4<=T)   # last 4H candle closed at or before T
    tc=T//H*H                                         # close time of the last closed 1H candle
    return j,b4[j][4],emav[j],(close1[tc]/close1[tc-24*H]-1)*100
allsig=json.load(open(os.path.join(HERE,'results','signals.json')))
for s in allsig:
    j,c4,ev,chg=btc(s['entryTime']); L=s['dir']=='LONG'
    f1=c4>ev if L else c4<ev; f2=not(chg<=-3.0) if L else not(chg>=3.0)
    assert b4[j][0]==s['h4Time'] and c4==s['h4Close'] and abs(ev-s['ema50'])<1e-6*ev and abs(chg-s['chg24'])<1e-9, ('BTC values',s['coin'],s['entryTime'])
    assert f1==s['f1'] and f2==s['f2'] and (f1 and f2)==s['f3'], ('filter',s['coin'],s['entryTime'])
print('BTC filter values re-derived for',len(allsig),'signals: all agree')
def draw(ax,cs,w=0.6):
    for i,(t,o,h,l,c) in enumerate(cs):
        col=UP if c>=o else DN
        ax.plot([i,i],[l,h],color=col,lw=0.8,zorder=2)
        ax.add_patch(Rectangle((i-w/2,min(o,c)),w,max(abs(c-o),(h-l)*0.002 if h>l else 1e-12),color=col,zorder=3))
    ax.set_facecolor(BG); ax.tick_params(colors='#b2b5be',labelsize=7); ax.grid(color='#2a2e39',lw=0.4)
    for sp in ax.spines.values(): sp.set_color('#2a2e39')
h1cache={}
def panels(s,axL,axR):
    if s['coin'] not in h1cache: h1cache[s['coin']]=load(f"{s['coin']}-1h.csv")
    h1=h1cache[s['coin']]
    xi=int((s['xTime']-h1[0][0])//H); cs=h1[xi-16:xi+1]
    assert len(cs)==17 and cs[16][0]==s['xTime'] and cs[15][1]==s['level'] and cs[16][4]==s['zone']
    draw(axL,cs)
    axL.axvspan(7.5,15.5,color='#ffffff',alpha=0.07,zorder=1); axL.text(11.5,0.98,'window W (8 candles)',transform=axL.get_xaxis_transform(),color='#b2b5be',fontsize=7,ha='center',va='top')
    axL.axhline(s['level'],color='#ffd600',lw=1.2,zorder=4); axL.text(0,s['level'],' CISD LEVEL',color='#ffd600',fontsize=7,va='bottom',zorder=5)
    axL.axhline(s['zone'],color='#b388ff',lw=1.2,zorder=4); axL.text(0,s['zone'],' ZONE LINE (X close)',color='#b388ff',fontsize=7,va='top',zorder=5)
    axL.set_xlim(-1,17); axL.set_xticks([0,4,8,12,16]); axL.set_xticklabels([ts(cs[i][0],'%m-%d %H:%M') for i in (0,4,8,12,16)])
    axL.set_title(f"{s['coin']} 1H: 16 candles before X + CISD candle X (last)",color='#d1d4dc',fontsize=8)
    T=s['entryTime']; j=btc(T)[0]; a=j-59; cs=b4[a:j+1]; n=len(cs)      # 60 closed 4H candles = the 10 days before the entry
    draw(axR,cs)
    axR.plot(range(n),emav[a:j+1],color='#ff9800',lw=1.4,zorder=4,label='BTC 4H EMA50')
    xe=(T-cs[0][0])/H4-0.5
    axR.axvline(xe,color='#ffffff',lw=1.1,ls='--',zorder=5); axR.text(xe,0.98,'ENTRY ',transform=axR.get_xaxis_transform(),color='#ffffff',fontsize=7,ha='right',va='top',zorder=6)
    axR.scatter([n-1],[cs[-1][4]],color='#ffffff',s=18,zorder=6)
    axR.set_xlim(-1,n+2); tk=[0,15,30,45,n-1]; axR.set_xticks(tk); axR.set_xticklabels([ts(cs[i][0],'%m-%d %H:%M') for i in tk])
    side='above' if s['h4Close']>s['ema50'] else 'below'
    axR.set_title(f"BTCUSDT 4H, 10 days before the entry: last close {s['h4Close']:g} {side} EMA50 {s['ema50']:.0f} | BTC 24h change {s['chg24']:+.2f}%",color='#d1d4dc',fontsize=8)
    axR.legend(loc='lower left',fontsize=7,facecolor=BG,edgecolor='#2a2e39',labelcolor='#d1d4dc')
def title(s):
    bl=[f for f in ('f1','f2','f3') if not s[f]]
    return f"{s['coin']} | {s['dir']} | Entry {ts(s['entryTime'])} UTC | Floating {s['floating']:+.2f}% | Blocked by: {', '.join(x.upper() for x in bl) if bl else 'none'}"
opens=sorted([s for s in allsig if s['status']=='STILL OPEN'],key=lambda s:s['floating']); sig=opens[:MAXC]
names=[]
for n,s in enumerate(sig):
    fig,(l,r)=plt.subplots(1,2,figsize=(15,5.6),facecolor=BG)
    panels(s,l,r); fig.suptitle(title(s),color='#ffffff',fontsize=12); fig.tight_layout(rect=(0,0,1,0.95))
    name=f"{n+1:02d}_{s['coin']}_{s['dir']}_{ts(s['entryTime'],'%Y%m%d-%H%M')}.png"
    fig.savefig(os.path.join(OUT,'charts',name),dpi=80,facecolor=BG); plt.close(fig); names.append(name)
with PdfPages(os.path.join(OUT,'plan63-contact-sheet.pdf')) as pdf:
    for p in range(0,len(sig),4):
        fig=plt.figure(figsize=(11.7,16.5),facecolor=BG)
        sub=fig.subfigures(4,1)
        for sf,s in zip(sub,sig[p:p+4]):
            sf.set_facecolor(BG); l,r=sf.subplots(1,2); panels(s,l,r); sf.suptitle(title(s),color='#ffffff',fontsize=10); sf.subplots_adjust(top=0.84,bottom=0.1,left=0.06,right=0.98,wspace=0.14)
        for sf in sub[len(sig[p:p+4]):]: sf.set_facecolor(BG)
        pdf.savefig(fig,facecolor=BG); plt.close(fig)
print(len(names),'charts of',len(opens),'STILL OPEN signals +',-(-len(sig)//4),'PDF pages ->',OUT)
