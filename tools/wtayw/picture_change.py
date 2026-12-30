#!/usr/bin/env python3
"""How much does the picture change? picture_change.py FILM.mp4 [MORE.mp4]

Compares each moment with the one a second earlier (small grey frames, 10 a second). "Nearly same" is a difference under 8.
Episode 007 scored 37% nearly same; 008 scored 1%. The ten reference Shorts scored 0-11%.
"""
import subprocess,sys,numpy as np
for f in sys.argv[1:]:
    r=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-vf','fps=10,scale=90:160,format=gray','-f','rawvideo','-'])
    x=np.frombuffer(r,np.uint8).reshape(-1,160,90).astype(float); d=np.abs(x[10:]-x[:-10]).mean((1,2))
    print(f.split('/')[-1],'nearly same %.0f%%'%(100*(d<8).mean()),'median %.1f'%np.median(d),'first 3 s %.1f'%d[:20].mean(), 'same at', sorted({int(i/10)+1 for i in np.flatnonzero(d<8)}))
