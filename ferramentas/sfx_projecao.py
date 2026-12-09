"""Efeitos sonoros e trilha do vídeo de projeção (tudo sintetizado aqui).
Uso: python3 ferramentas/sfx_projecao.py eventos.json saida_base.wav   -> gera saida_base.wav (trilha) e saida_base-sfx.wav (efeitos)."""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(3)

def env(n, a=0.003, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def sine(f, dur, a=0.003, d=0.1, f2=None):
    n = int(SR * dur); fr = f if f2 is None else np.linspace(f, f2, n)
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(fr, n)) / SR) * env(n, a, d)

def noise_lp(dur, f0, f1):
    n = int(SR * dur); x = rng.standard_normal(n)
    a = 1 - np.exp(-2 * np.pi * np.linspace(f0, f1, n) / SR)
    y = np.zeros(n); s = 0.0
    for i in range(n):
        s += a[i] * (x[i] - s); y[i] = s
    y /= (np.max(np.abs(y)) + 1e-9)
    return y * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5

def rush(): return noise_lp(0.6, 400, 5500) * 0.5
def click(): return (rng.standard_normal(int(SR * .04)) * env(int(SR * .04), .0004, .005) * .35 + sine(1500, .04, .0005, .008) * .3)
def tick(): return sine(2000, .035, .0004, .007) * .22
def pop(): return sine(450, .14, .002, .035, 900) * .5
def thunk():
    a = sine(85, .45, .002, .13, 45) * .9; b = noise_lp(.25, 800, 200) * .25; a[:len(b)] += b; return a
def beep(): return sine(1050, .16, .002, .09) * .3
def shutter():
    n = int(SR * .12); return (rng.standard_normal(n) * env(n, .0005, .02) * .5 + sine(180, .12, .001, .03) * .4)
def ping(): return (sine(1760, .5, .002, .15) + .4 * sine(2640, .5, .002, .08)) * .3
def ding(): return (sine(1318.5, 1.2, .002, .35) + .5 * sine(1976, 1.2, .002, .2) + .25 * sine(2637, 1.2, .002, .12)) * .35
def swell():
    n = int(SR * 1.6); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) for f in (261.6, 329.6, 392, 523.3)) * np.sin(np.pi * np.minimum(1, t / 1.6)) ** 2 * .1

def arp(freqs, gap, d):
    out = np.zeros(int(SR * (gap * len(freqs) + d * 3)))
    for i, f in enumerate(freqs):
        s = (sine(f, d * 4, .003, d) + .4 * sine(f * 2, d * 4, .003, d / 2)) * .4; o = int(SR * gap * i)
        out[o:o + len(s)] += s[:len(out) - o]
    return out
def chime(): return arp([523.25, 659.25, 783.99, 1046.5], .1, .25)

KINDS = dict(rush=rush, click=click, tick=tick, pop=pop, thunk=thunk, beep=beep, shutter=shutter, ping=ping, ding=ding, swell=swell, chime=chime)

def music(dur):
    """Trilha limpa e moderna: base suave, arpejo leve e pulso discreto. 100 bpm, Am-F-C-G."""
    n = int(SR * dur); out = np.zeros(n); t = np.arange(n) / SR
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [(220.0, [220.0, 261.63, 329.63]), (174.61, [174.61, 220.0, 261.63]), (130.81, [261.63, 329.63, 392.0]), (196.0, [196.0, 246.94, 293.66])]
    for i in range(int(dur / bar) + 1):
        root, notes = chords[i % 4]; a0 = int(SR * i * bar); m = min(n - a0, int(SR * (bar + .8)))
        if m <= 0: break
        tt = np.arange(m) / SR; e = np.minimum(1, tt / .5) * np.minimum(1, (bar + .8 - tt) / .8)
        for f in notes:
            for det in (-.5, 0, .5): out[a0:a0 + m] += np.sin(2 * np.pi * (f + det) * tt) * e * .035
        out[a0:a0 + m] += np.sin(2 * np.pi * (root / 2) * tt) * e * .06
        step = beat / 2
        for k in range(8):
            f = (notes[k % 3]) * 2 * (2 if k % 4 == 3 else 1)
            s = sine(f, .5, .004, .12) * .05; o = a0 + int(SR * k * step); mm = min(len(s), n - o)
            if mm > 0: out[o:o + mm] += s[:mm]
        for k in (0, 2):
            s = sine(60, .3, .003, .07, 40) * .22; o = a0 + int(SR * k * beat); mm = min(len(s), n - o)
            if mm > 0: out[o:o + mm] += s[:mm]
        for k in range(8):
            if k % 2 == 1:
                s = rng.standard_normal(int(SR * .05)) * env(int(SR * .05), .0005, .01) * .03; o = a0 + int(SR * k * step); mm = min(len(s), n - o)
                if mm > 0: out[o:o + mm] += s[:mm]
    return out * np.minimum(1, t / 2) * np.minimum(1, (dur - t) / 3)

def save(path, x):
    x = np.tanh(x * 1.05); x = x / (np.max(np.abs(x)) + 1e-9) * .9
    pcm = (np.stack([x, x], 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

d = json.load(open(sys.argv[1])); dur = d['dur']
save(sys.argv[2], music(dur))
fx = np.zeros(int(SR * (dur + 2)))
for e in d['ev']:
    s = KINDS[e['k']](); o = int(SR * e['t']); m = min(len(s), len(fx) - o)
    if m > 0: fx[o:o + m] += s[:m]
save(sys.argv[2].replace('.wav', '-sfx.wav'), fx[:int(SR * dur)])
print('audio ok')
