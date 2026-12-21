import numpy as np, sys
sys.argv=[sys.argv[0],'.']
exec(open('make_sfx.py').read().split('# A:')[0])
def formant_filter(x, freqs, bws, gains):
    # parallel 2-pole resonators
    y=np.zeros_like(x)
    for f,bw,g in zip(freqs,bws,gains):
        r=np.exp(-np.pi*bw/SR); c=2*r*np.cos(2*np.pi*f/SR)
        out=np.zeros_like(x); y1=y2=0.0
        for i,v in enumerate(x):
            o=v*(1-r)+c*y1-r*r*y2; y2=y1; y1=o; out[i]=o
        y+=g*out
    return y
def bleat(d=0.55, f0=520, fall=0.78, trem=17, cute=True):
    tt=t(d)
    f=f0*(1+0.06*np.sin(np.pi*tt/d))*(fall**(tt/d))*(1+0.035*np.sin(2*np.pi*trem*tt))   # wobbly pitch
    ph=np.cumsum(f)/SR
    src=2*(ph%1)-1                                   # sawtooth voice
    src+=0.04*rng.standard_normal(len(tt))           # a little breath
    am=0.65+0.35*np.sin(2*np.pi*trem*tt)             # the "eh-eh-eh" flutter
    y=formant_filter(src*am,[600,1900,2800],[120,180,250],[1.0,0.55,0.25] if cute else [1,0.4,0.2])
    return env(y,0.03,0.35)
b=np.zeros(int(SR*0.9)); place(b,bleat(),0.02); save('answer-D-bleat.wav',b)
# E: the chime from A, ending with a short bleat
b=np.zeros(int(SR*1.4)); place(b,0.6*paper_pop(),0); place(b,0.55*glock(1046.5),0.10); place(b,0.6*glock(1568.0),0.25); place(b,0.55*bleat(0.45,600),0.55); save('answer-E-chime-bleat.wav',b)
