"""Gera os efeitos sonoros do vídeo do fluxo (toques, deslizes, teclas, avisos) e uma base musical suave.
Uso: python3 ferramentas/sfx_fluxo.py eventos.json saida.wav
Tudo é sintetizado aqui (sem arquivos de terceiros)."""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def env(n, a=0.003, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def sine(f, dur, a=0.003, d=0.1, f2=None):
    n = int(SR * dur)
    t = np.arange(n) / SR
    fr = f if f2 is None else np.linspace(f, f2, n)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fr, n)) / SR
    return np.sin(ph) * env(n, a, d)

def noise_lp(dur, f_start, f_end, shape='sin'):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    fc = np.linspace(f_start, f_end, n)
    alpha = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.zeros(n)
    s = 0.0
    for i in range(n):
        s += alpha[i] * (x[i] - s)
        y[i] = s
    t = np.linspace(0, 1, n)
    e = np.sin(np.pi * t) ** 1.5 if shape == 'sin' else np.exp(-4 * t)
    y = y / (np.max(np.abs(y)) + 1e-9)
    return y * e

def tap():
    n = int(SR * 0.08)
    click = rng.standard_normal(n) * env(n, 0.0005, 0.006) * 0.35
    thump = sine(150, 0.08, 0.001, 0.025, 90) * 0.7
    return click + thump

def key():
    f = rng.uniform(1800, 2600)
    n = int(SR * 0.05)
    return (sine(f, 0.05, 0.0005, 0.006) * 0.35 + rng.standard_normal(n) * env(n, 0.0003, 0.004) * 0.25) * 0.8

def space():
    return sine(900, 0.06, 0.0005, 0.012, 600) * 0.4 + sine(120, 0.06, 0.001, 0.02) * 0.3

def swipe():
    return noise_lp(0.55, 500, 3500) * 0.5

def whoosh():
    return noise_lp(0.7, 300, 5000) * 0.6

def pop():
    return sine(420, 0.16, 0.002, 0.04, 880) * 0.6

def like():
    a = sine(660, 0.25, 0.002, 0.09) * 0.4
    b = np.concatenate([np.zeros(int(SR * 0.09)), sine(990, 0.35, 0.002, 0.12) * 0.4])
    out = np.zeros(max(len(a), len(b)))
    out[:len(a)] += a; out[:len(b)] += b
    return out

def thunk():
    a = sine(80, 0.4, 0.002, 0.12, 45) * 0.9
    b = noise_lp(0.25, 800, 200, 'exp') * 0.3
    a[:len(b)] += b
    return a

def load():
    return noise_lp(0.9, 200, 1800) * 0.18

def kb():
    return sine(300, 0.12, 0.002, 0.03, 220) * 0.35

def send():
    return sine(520, 0.22, 0.002, 0.07, 1500) * 0.5

def arp(freqs, gap, d):
    out = np.zeros(int(SR * (gap * len(freqs) + d * 3)))
    for i, f in enumerate(freqs):
        s = (sine(f, d * 4, 0.003, d) + 0.4 * sine(f * 2, d * 4, 0.003, d / 2)) * 0.4
        o = int(SR * gap * i)
        out[o:o + len(s)] += s[:len(out) - o]
    return out

def chime():
    return arp([523.25, 659.25, 783.99, 1046.5], 0.11, 0.25)

def sent():
    return sine(900, 0.12, 0.002, 0.035, 1300) * 0.45

def tick():
    return sine(1700, 0.06, 0.001, 0.015) * 0.3

def ding():
    n = 1.2
    return (sine(1318.5, n, 0.002, 0.35) + 0.5 * sine(1976, n, 0.002, 0.2) + 0.25 * sine(2637, n, 0.002, 0.12)) * 0.35

def end():
    return arp([261.63, 329.63, 392, 523.25, 659.25], 0.09, 0.5) * 0.9

KINDS = dict(tap=tap, key=key, space=space, swipe=swipe, whoosh=whoosh, pop=pop, like=like, thunk=thunk, load=load, kb=kb,
             send=send, chime=chime, sent=sent, tick=tick, ding=ding, end=end)

def pad(dur):
    """Base musical suave: acordes longos (Am, F, C, G), baixo volume."""
    n = int(SR * dur)
    out = np.zeros(n)
    chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]
    seg = 4.5
    t = np.arange(n) / SR
    for i in range(int(dur / seg) + 1):
        c = chords[i % 4]
        a0 = int(SR * i * seg)
        m = min(n - a0, int(SR * (seg + 1.2)))
        if m <= 0:
            break
        tt = np.arange(m) / SR
        e = np.minimum(1, tt / 1.4) * np.minimum(1, (seg + 1.2 - tt) / 1.4)
        for f in c:
            for det in (-0.6, 0, 0.6):
                out[a0:a0 + m] += np.sin(2 * np.pi * (f + det) * tt) * e * 0.05
        out[a0:a0 + m] += np.sin(2 * np.pi * (c[0] / 2) * tt) * e * 0.07
    # pulso suave (batida leve) para dar ritmo
    for k in range(int(dur * 2)):
        o = int(SR * k * 0.5)
        s = sine(70, 0.25, 0.003, 0.07, 45) * (0.16 if k % 2 == 0 else 0.08)
        m = min(len(s), n - o)
        if m > 0:
            out[o:o + m] += s[:m]
    fade = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 2.0)
    return out * fade

def main(js, wav):
    d = json.load(open(js))
    dur = d['dur']
    n = int(SR * (dur + 1))
    mix = np.zeros(n)
    p = pad(dur) * 0.9
    mix[:len(p)] += p
    for e in d['ev']:
        s = KINDS[e['k']]()
        o = int(SR * e['t'])
        if o >= n:
            continue
        m = min(len(s), n - o)
        mix[o:o + m] += s[:m]
    mix = mix[:int(SR * dur)]
    mix = np.tanh(mix * 1.1)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.85
    st = np.stack([mix, mix], axis=1)
    pcm = (st * 32767).astype('<i2')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('audio ok', round(len(mix) / SR, 1), 's')

main(sys.argv[1], sys.argv[2])
