#!/usr/bin/env python3
"""Score how much each voice line of an episode sounds like the same speaker as the other lines.

  pip install --no-deps --target DIR resemblyzer
  /root/VoiceStudio/.venv/bin/python tools/wtayw/same_voice.py EPISODE.json 'DIR/%s.wav' --resemblyzer DIR

Use it to compare recordings of the same script: higher mean and higher worst line are better. There is no pass mark:
the creator heard "a different person" on 005 at a mean of 0.88-0.92, so those scores are not good enough.
Runs in VoiceStudio's Python (it has torch and torchaudio). Short lines score lower. It can't judge feeling.
"""
import argparse, json, subprocess, sys, types
import numpy as np, torch, torchaudio
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('episode'); ap.add_argument('lines'); ap.add_argument('--resemblyzer', required=True); a = ap.parse_args()

# resemblyzer wants webrtcvad (unused here) and librosa (one function): stand-ins, so nothing else is installed
def mel(y, sr, n_fft, hop_length, n_mels, **_):
    S = torch.stft(torch.tensor(np.array(y)), n_fft, hop_length, window=torch.hann_window(n_fft), center=True, pad_mode='constant', return_complex=True).abs() ** 2
    return (torchaudio.functional.melscale_fbanks(n_fft // 2 + 1, 0., sr / 2, n_mels, sr, norm='slaney', mel_scale='slaney').T @ S).numpy()
sys.modules['webrtcvad'] = types.ModuleType('webrtcvad'); lib = types.ModuleType('librosa'); lib.feature = types.ModuleType('librosa.feature')
lib.feature.melspectrogram = mel; sys.modules['librosa'] = lib
load0 = torch.load; torch.load = lambda *p, **k: load0(*p, **{**k, 'weights_only': True})
sys.path.append(a.resemblyzer)
from resemblyzer import VoiceEncoder
enc = VoiceEncoder('cpu', verbose=False)

def embed(p):
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32)
    k = 160; e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); on = np.repeat(e > e.max() * .05, k); y = x[:len(on)][on]
    return enc.embed_utterance(y * (.05 / np.sqrt((y ** 2).mean())))

ids = [l['id'] for l in json.load(open(a.episode))['lines']]; V = np.array([embed(a.lines % i) for i in ids]); out = []
for j, i in enumerate(ids):
    r = np.delete(V, j, 0).mean(0); out.append(V[j] @ r / np.linalg.norm(r)); print(f'{i}  {out[-1]:.2f}')
print(f'mean {np.mean(out):.2f}  worst {min(out):.2f} (line {ids[int(np.argmin(out))]})')
