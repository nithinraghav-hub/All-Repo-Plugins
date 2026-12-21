import numpy as np, wave, sys, os
SR=44100
out=sys.argv[1]
def t(d): return np.arange(int(SR*d))/SR
def env(x,a,d): 
    n=len(x); tt=np.arange(n)/SR
    e=np.minimum(1,tt/a)*np.exp(-tt/d)
    f=max(1,int(n*0.25)); e[-f:]*=0.5*(1+np.cos(np.linspace(0,np.pi,f))); return x*e
def place(buf,x,at):
    i=int(at*SR); buf[i:i+len(x)]+=x[:len(buf)-i]
def glock(f,d=0.9):
    tt=t(d); return env(np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*f*2.76*tt)+0.12*np.sin(2*np.pi*f*5.4*tt),0.002,0.28)
def marimba(f,d=0.7,decay=0.14):
    tt=t(d); return env(np.sin(2*np.pi*f*tt)+0.25*np.sin(2*np.pi*f*4*tt)*np.exp(-tt/0.04),0.003,decay)
def bell(f,d=1.1):
    tt=t(d); parts=[(0.56,.6),(0.92,.5),(1.0,1),(1.19,.4),(1.71,.3),(2.0,.25),(2.74,.15)]
    x=sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/(0.45/r**0.5)) for r,a in parts); return env(x,0.002,0.6)
rng=np.random.default_rng(7)
def paper_pop(d=0.07):
    n=rng.standard_normal(int(SR*d)); 
    # crude band-pass: difference of moving averages
    k1,k2=3,25; b=np.convolve(n,np.ones(k1)/k1,'same')-np.convolve(n,np.ones(k2)/k2,'same')
    thump=np.sin(2*np.pi*140*t(d))*np.exp(-t(d)/0.015)
    return env(b*0.9+thump*0.8,0.001,0.018)
def bloop(d=0.14):
    tt=t(d); f=300*(4**(tt/d)); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.sin(np.pi*tt/d)**0.6
def save(name,x):
    x=x/np.max(np.abs(x))*0.89
    fade=int(0.03*SR); x[-fade:]*=np.linspace(1,0,fade)
    st=np.stack([x,x],1); data=(st*32767).astype('<i2')
    with wave.open(os.path.join(out,name),'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
# A: paper pop + rising two-note chime
b=np.zeros(int(SR*1.2)); place(b,0.6*paper_pop(),0); place(b,0.55*glock(1046.5),0.10); place(b,0.6*glock(1568.0),0.25); save('answer-A-pop-chime.wav',b)
# B: paper flick + marimba ta-da (C5 E5 G5, last note rings)
b=np.zeros(int(SR*1.1)); place(b,0.5*paper_pop(0.05),0); place(b,marimba(523.25),0.06); place(b,marimba(659.25),0.15); place(b,marimba(783.99,0.85,0.25),0.24); save('answer-B-marimba-tada.wav',b)
# C: bubble bloop up + single bell
b=np.zeros(int(SR*1.3)); place(b,0.7*bloop(),0); place(b,0.6*bell(1318.5),0.13); save('answer-C-bloop-bell.wav',b)
