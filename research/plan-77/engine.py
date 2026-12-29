"""Pure offline signal evaluator. No networking, credentials, orders or account state."""
import math
import numpy as np
import pandas as pd
MINUTE=60000
TICKS={'LINKUSDT':.001,'NEARUSDT':.001,'PENGUUSDT':.000001}

def wilder(x,n=14):
    a=np.asarray(x,float); out=np.full(len(a),np.nan)
    valid=np.flatnonzero(np.isfinite(a))
    if len(valid)<n:return out
    start=valid[0]
    if not np.isfinite(a[start:start+n]).all():return out
    pos=start+n-1;out[pos]=a[start:start+n].mean()
    for i in range(pos+1,len(a)):out[i]=(out[i-1]*(n-1)+a[i])/n
    return out

def indicators(b):
    o,h,l,c,v=b[:,1:].T
    prev=np.r_[c[0],c[:-1]];tr=np.maximum(h-l,np.maximum(abs(h-prev),abs(l-prev)))
    atr=wilder(tr);up=np.r_[0,np.diff(h)];down=np.r_[0,-np.diff(l)]
    plus=wilder(np.where((up>down)&(up>0),up,0));minus=wilder(np.where((down>up)&(down>0),down,0))
    p=np.divide(100*plus,atr,out=np.zeros(len(b)),where=atr>0);m=np.divide(100*minus,atr,out=np.zeros(len(b)),where=atr>0)
    dx=np.divide(100*abs(p-m),p+m,out=np.zeros(len(b)),where=p+m>0);dx[~np.isfinite(atr)]=np.nan
    adx=wilder(dx)
    avg=pd.Series(v).shift(1).rolling(20).mean().to_numpy()
    multiple=np.divide(v,avg,out=np.zeros(len(b)),where=avg>0)
    return dict(atr=atr,adx=adx,plus=p,minus=m,multiple=multiple)

def aggregate(a,minutes):
    assert len(a)%minutes==0
    groups=a.reshape(-1,minutes,6)
    assert np.all(groups[:,0,0]%(minutes*MINUTE)==0)
    return np.column_stack((groups[:,0,0],groups[:,0,1],groups[:,:,2].max(1),groups[:,:,3].min(1),groups[:,-1,4],groups[:,:,5].sum(1)))

def pivots(h,l,c):
    p=(h+l+c)/3
    return sorted([l-2*(h-p),p-h+l,2*p-h,p,2*p-l,p+h-l,h+2*(p-l)])

def context(bar,levels,atr):
    _,o,h,l,c,_=bar
    if not levels or not math.isfinite(atr) or atr<=0:return 'UNAVAILABLE',False,False
    width=h-l;bull=c>o
    clean=width>0 and abs(c-o)>=.6*width and ((bull and h-c<=.2*width and any(o<=x and c>x+.25*atr for x in levels)) or (not bull and c-l<=.2*width and any(o>=x and c<x-.25*atr for x in levels)))
    supports=levels[:4];resists=levels[3:]
    near=min(abs(l-x) for x in supports)<=.25*atr if not bull else min(abs(h-x) for x in resists)<=.25*atr
    inside=l>=levels[0] and h<=levels[-1]
    return ('CLEAN_BREAKOUT' if clean else 'NEAR_SUPPORT' if near and not bull else 'NEAR_RESISTANCE' if near else 'INSIDE_RANGE' if inside else 'OUTSIDE_RANGE'),bool(near or inside),bool(clean)

def allowed_adx(ind,j,direction):
    return j>=0 and np.isfinite(ind['adx'][j]) and ind['adx'][j]>=25 and (ind['plus'][j]>ind['minus'][j] if direction=='LONG' else ind['minus'][j]>ind['plus'][j])

def make_levels(s,minute,tick):
    d=1 if s['direction']=='LONG' else -1
    trigger=s['trigger_level']; reference=max(minute[1],trigger) if d==1 else min(minute[1],trigger)
    entry=reference+d*(tick/2+reference*.0002)
    stop=s['volume_low']-tick if d==1 else s['volume_high']+tick
    risk=d*(entry-stop)
    assert risk>0
    return reference,entry,stop,entry+d*3*risk,risk

def outcome(s,bar,new=False):
    """No invented intraminute ordering; entry/SL in same minute remains ambiguous."""
    _,o,h,l,c,_=bar;long=s['direction']=='LONG';stop=s['stop_loss'];tp=s['take_profit']
    open_entry=(o>=s['trigger_level'] if long else o<=s['trigger_level']) if new else True
    if open_entry:
        if (o<=stop if long else o>=stop):return 'SL HIT',float(o),'GAP_STOP'
        if (o>=tp if long else o<=tp):return 'TP HIT',float(o),'GAP_TARGET'
    hit_stop=l<=stop if long else h>=stop
    hit_tp=h>=tp if long else l<=tp
    if hit_stop and (hit_tp or (new and not open_entry)):
        return 'AMBIGUOUS',None,'ENTRY_STOP_ORDER_UNKNOWN' if new and not open_entry else 'TP_SL_SAME_MINUTE'
    if hit_stop:return 'SL HIT',stop,'STOP'
    if hit_tp:return 'TP HIT',tp,'TARGET'
    return None

def finalize(s,kind,price,reason,t,tick):
    s.update(outcome=kind,exit_price=price,exit_reason=reason,exit_timestamp=t)
    if price is not None and kind in ('TP HIT','SL HIT','EARLY EXIT'):
        d=1 if s['direction']=='LONG' else -1;r=s['risk'];entry=s['entry_price']
        exit_exec=price-d*(tick/2+price*.0002)
        fee=.0005*(entry+exit_exec)/r
        s.update(exit_executable_price=exit_exec,gross_r=d*(price-entry)/r,net_r=d*(exit_exec-entry)/r-fee,fees_r=fee,exit_friction_r=(tick/2+price*.0002)/r)
    return s

def run(a,coin,month,mode,threshold,adx_on,expiry,defense,start,end):
    tf=30 if mode=='B' else 5;step=tf*MINUTE;tick=TICKS[coin]
    bars=aggregate(a,tf);hour=aggregate(a,60);ind=indicators(bars)
    config=f'{mode}_V{threshold:.1f}_ADX{int(adx_on)}_E{expiry}_{defense}'
    pending=[];active=None;logs=[];j=-1;hi=-1
    for minute in a:
        t=int(minute[0]);close=t+MINUTE
        if t<start:continue
        if t>=end:break
        # Latest indicator/pivot is always a previously CLOSED bar, never current minute.
        while j+1<len(bars) and bars[j+1,0]+step<=t:j+=1
        while hi+1<len(hour) and hour[hi+1,0]+3600000<=t:hi+=1
        busy=active is not None
        if active is not None:
            result=outcome(active,minute)
            if result:
                logs.append(finalize(active,*result,close,tick));active=None
        for s in list(pending):
            if t>=s['expiry_timestamp']:
                pending.remove(s);logs.append(finalize(s,'EXPIRED / NOT TRIGGERED',None,'EXPIRY',s['expiry_timestamp'],tick));continue
            crossed=minute[2]>=s['trigger_level'] if s['direction']=='LONG' else minute[3]<=s['trigger_level']
            if not crossed:continue
            pending.remove(s)
            if busy or active is not None:
                logs.append(finalize(s,'EXPIRED / NOT TRIGGERED',None,'OVERLAP_BLOCKED',close,tick));continue
            if adx_on and not allowed_adx(ind,j,s['direction']):
                logs.append(finalize(s,'EXPIRED / NOT TRIGGERED',None,'ADX_REJECTED',close,tick));continue
            ref,entry,sl,tp,risk=make_levels(s,minute,tick)
            s.update(trigger_timestamp=t,trigger_precision='1m interval [timestamp,timestamp+1m)',entry_reference=ref,entry_price=entry,stop_loss=sl,take_profit=tp,risk=risk,adx_at_trigger=float(ind['adx'][j]) if j>=0 and math.isfinite(ind['adx'][j]) else None)
            active=s;busy=True
            result=outcome(active,minute,True)
            if result:
                logs.append(finalize(active,*result,close,tick));active=None
        # Mode bar known ONLY at close. Defense after minute SL/TP handling.
        if close%step==0:
            k=j+1
            assert k<len(bars) and bars[k,0]+step==close
            b=bars[k];mult=ind['multiple'][k]
            if active is not None and defense=='EARLY' and mult>=threshold:
                bull=b[4]>b[1];bear=b[4]<b[1]
                # Counter-color to the entry direction in both modes, or 3x climax.
                opposing=(bull if active['direction']=='LONG' else bear) if mode.startswith('A') else (bear if active['direction']=='LONG' else bull)
                if opposing or mult>=3:
                    logs.append(finalize(active,'EARLY EXIT',float(b[4]),'CLIMAX_VOLUME' if mult>=3 else 'OPPOSING_VOLUME',close,tick));active=None
            if close>=end or mult<threshold or b[4]==b[1]:continue
            # Frozen levels known at setup OPEN, not the hour that closes with setup.
            hp=np.searchsorted(hour[:,0]+3600000,b[0],side='right')-1
            levels=pivots(*hour[hp,[2,3,4]]) if hp>=0 else []
            if not levels:
                for z in range(max(2,hp-48),hp-1):
                    if hour[z,2]>max(hour[z-2:z,2]) and hour[z,2]>max(hour[z+1:z+3,2]):levels.append(hour[z,2])
                    if hour[z,3]<min(hour[z-2:z,3]) and hour[z,3]<min(hour[z+1:z+3,3]):levels.append(hour[z,3])
                levels=sorted(levels)
            ctx,valid,clean=context(b,levels,ind['atr'][k-1] if k>0 else float('nan'))
            if mode=='A' and (not valid or clean):continue
            if mode=='A_BREAKOUT' and not clean:continue
            direction=('SHORT' if b[4]>b[1] else 'LONG') if mode=='A' else ('LONG' if b[4]>b[1] else 'SHORT')
            s=dict(config=config,coin=coin,month=month,mode=mode,volume_threshold=threshold,adx_on=adx_on,expiry_candles=expiry,defense=defense,direction=direction,setup_id=f'{coin}-{mode}-{int(b[0])}',signal_candle_timestamp=int(b[0]),setup_known_timestamp=close,volume_multiple=float(mult),sr_context=ctx,pivot_levels=';'.join(f'{x:.9f}' for x in levels),volume_high=float(b[2]),volume_low=float(b[3]),trigger_level=float(b[2]+tick if direction=='LONG' else b[3]-tick),expiry_timestamp=close+expiry*step,trigger_timestamp=None,gross_r=None,net_r=None)
            pending.append(s)
    for s in pending:logs.append(finalize(s,'EXPIRED / NOT TRIGGERED',None,'MONTH_END',end,tick))
    if active is not None:
        last=a[np.searchsorted(a[:,0],end)-1,4];d=1 if active['direction']=='LONG' else -1
        active['unresolved_mark_r']=d*(last-active['entry_price'])/active['risk']
        logs.append(finalize(active,'UNRESOLVED',float(last),'MONTH_END_MARK_NOT_EXIT',end,tick))
    return logs
