# Bilgi yarışmasının özgün müziği ve efektleri (sentez, telifsiz): python3 ses.py <çıkış klasörü>. numpy ve ffmpeg ister. Hiçbir programın müziği örnek alınmadı.
import sys, os, subprocess, wave
import numpy as np
S = 44100; O = sys.argv[1]; os.makedirs(O, exist_ok=True); rng = np.random.default_rng(4)
T = lambda s: np.arange(int(s * S)) / S
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def zarf(n, a=.005, r=.05):
    e = np.ones(n); A = max(1, int(a * S)); B = max(1, int(r * S)); e[:A] = np.linspace(0, 1, A); e[-B:] *= np.linspace(1, 0, B); return e
def alcak(x, f):  # yumuşak alçak geçiren, FFT ile
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / S); return np.fft.irfft(X / np.sqrt(1 + (q / f) ** 6), len(x))
def yuksek(x, f):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / S) + 1e-9; return np.fft.irfft(X / np.sqrt(1 + (f / q) ** 6), len(x))
def testere(f, s, ayar=(-.06, 0, .07)):
    t = T(s); return sum(2 * ((t * f * 2 ** (a / 12) + rng.random()) % 1) - 1 for a in ayar) / len(ayar)
def yayli(n, s, v=.2, kes=1800, a=.25, r=.4): x = alcak(testere(hz(n), s), kes); return x * zarf(len(x), a, r) * v
def tel(n, s=.5, v=.3, p=2600):  # kısa, tok tel
    t = T(s); f = hz(n); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in range(1, 8) if f * k < p * 3) * v * zarf(len(t), .003, .05)
def zil(n, s=1.4, v=.25):
    t = T(s); f = hz(n); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-3 * t) + .25 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-7 * t)) * np.exp(-3.2 * t) * v * zarf(len(t), .002, .1)
def bas(n, s=.3, v=.4): t = T(s); f = hz(n); return np.tanh(1.8 * (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6 * np.pi * f * t))) * zarf(len(t), .006, .09) * v
def davul(v=.7, f0=150, f1=52, s=.38): t = T(s); return np.tanh(2 * np.sin(2 * np.pi * (f1 * t + (f0 - f1) / 26 * (1 - np.exp(-26 * t))))) * np.exp(-8 * t) * v * zarf(len(t), .001, .04)
def tik(v=.16, f=5200, s=.045): t = T(s); return (yuksek(rng.standard_normal(len(t)), f) * .6 + np.sin(2 * np.pi * 2300 * t)) * np.exp(-90 * t) * v
def ruzgar(s, v=.3, ters=False):
    t = T(s); g = rng.standard_normal(len(t)); k = 8; y = np.zeros(len(t))
    for i in range(k): m = np.exp(-((t / s * k - i - .5) ** 2) * 1.2); y += alcak(yuksek(g, 250 * 1.5 ** i), 700 * 1.5 ** i) * m
    return (y if not ters else y[::-1]) * (t / s if not ters else 1 - t / s) ** 1.5 * v
def zimba(v=.8): t = T(1.6); return (np.tanh(3 * np.sin(2 * np.pi * (46 * t + 2.5 * (1 - np.exp(-18 * t))))) * np.exp(-2.8 * t) + alcak(rng.standard_normal(len(t)), 900) * np.exp(-9 * t) * .8) * v
class Parca:
    def __init__(s, sure, kuyruk=0): s.n = int(sure * S); s.b = np.zeros((s.n + int(kuyruk * S), 2))
    def koy(s, t, x, pan=0.):
        pan = np.clip(pan, -.9, .9); i = int(t * S); m = len(s.b); x = x[:max(0, len(x))]
        if s.dongu: idx = (i + np.arange(len(x))) % m
        else: x = x[:m - i]; idx = np.arange(i, i + len(x))
        np.add.at(s.b[:, 0], idx, x * np.sqrt((1 - pan) / 2) * 1.2); np.add.at(s.b[:, 1], idx, x * np.sqrt((1 + pan) / 2) * 1.2)
    dongu = False
    def yaz(s, ad, oda=.25, tepe=.9, rms=None):
        L = int(1.5 * S); t = np.arange(L) / S; y = []
        for k in (0, 1):
            x = s.b[:, k]; ir = alcak(rng.standard_normal(L), 4200) * np.exp(-3.6 * t); ir /= np.sqrt((ir ** 2).sum()); n = len(x) if s.dongu else len(x) + L
            if s.dongu: h = np.zeros(n); np.add.at(h, np.arange(L) % n, ir)
            else: h = ir
            w = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]; y.append(x + oda * w)
        y = np.stack(y, 1); y = y / np.sqrt((y ** 2).mean()) * (rms or .14); y = np.tanh(y * 1.1) / 1.1; y *= min(1, tepe / abs(y).max())
        if not s.dongu: B = int(.05 * S); y[-B:] *= np.linspace(1, 0, B)[:, None]
        w = f'/tmp/_{ad}.wav'; f = wave.open(w, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(S); f.writeframes((y * 32767).astype('<i2').tobytes()); f.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '112k', f'{O}/{ad}.mp3'], check=True); os.remove(w); print(ad, round(len(y) / S, 2), 'sn')

# --- Salon: sıcak, yürüyen döngü (8 ölçü, 104 vuruş)
v = 60 / 104; p = Parca(32 * v); p.dongu = True
for o, (k, a) in enumerate([(38, (62, 65, 69)), (34, (62, 65, 70)), (41, (60, 65, 69)), (36, (60, 64, 67))] * 2):
    z = o * 4 * v
    for i, n in enumerate(a): p.koy(z, yayli(n, 4 * v + .3, .16, 1500), (i - 1) * .6); p.koy(z, yayli(n - 12, 4 * v + .3, .08, 900), (1 - i) * .5)
    for i, b in enumerate((0, 1.5, 2, 3.5)): p.koy(z + b * v, bas(k + (12 if b == 3.5 else 0), .34, .3))
    for i in range(16): p.koy(z + i * v / 4, tel([a[0], a[1], a[2], a[1] + 12, a[0] + 12, a[2], a[1], a[2]][i % 8], .45, .17 if i % 4 else .25), .55 * np.sin(i))
    for b in range(4): p.koy(z + b * v, davul(.5) if b % 2 == 0 else tik(.34, 2200, .12)); p.koy(z + (b + .5) * v, tik(.12), .3)
p.yaz('salon', .3)

# --- Soru: gerilim döngüsü (8 ölçü, 100 vuruş); saat tıkı her vuruşta
v = .6; p = Parca(32 * v); p.dongu = True
for o in range(8):
    z = o * 4 * v; kok = [38, 38, 39, 38, 38, 38, 41, 39][o]; ust = [(57, 62), (57, 62), (58, 63), (57, 62), (57, 65), (57, 65), (60, 65), (58, 63)][o]
    for i in range(16): p.koy(z + i * v / 4, tel(kok + 12 + (0, 0, 7, 0, 1 if o % 2 else 0, 0, 7, 12)[i % 8] + (12 if i % 4 else 0), .3, .34 if i % 4 == 0 else .3), .25 * (-1) ** i)
    for b in range(4): p.koy(z + b * v, tik(.3, 4200, .06), -.35 if b % 2 else .35); p.koy(z + b * v, davul(.42 if b % 2 == 0 else .22, 120, 58, .3))
    p.koy(z, bas(kok, 1.9 * v, .3)); p.koy(z + 2.5 * v, bas(kok, .8 * v, .22))
    for i, n in enumerate(ust): x = yayli(n, 4 * v + .2, .17, 1300, .5); p.koy(z, x * (1 + .35 * np.sin(2 * np.pi * (4 / v) * np.arange(len(x)) / S)), .7 * (-1) ** i)
    if o % 2: p.koy(z + 3 * v, zil(74 + (1 if o == 7 else 0), 1.2, .16), .5)
p.yaz('soru', .22)

# --- Son 10 saniye: hızlanan, yükselen; bitişte vuruş
p = Parca(10, 1.6); t = 0
while t < 9.98:
    k = t / 10; adim = .25 if t < 5 else .125; n = 50 + int(k * 5) * 2 - (1 if int(k * 5) == 4 else 0)
    p.koy(t, tel(n + (0 if round(t / adim) % 4 else 12), .28, .25 + .2 * k), .3 * (-1) ** round(t / adim)); t += adim
for i in range(10): p.koy(i, tik(.5, 3600, .08)); p.koy(i, davul(.5 + .03 * i, 140, 60, .35)); p.koy(i + .5, tik(.3 if i < 5 else .45, 5200, .06)); i >= 5 and p.koy(i + .5, davul(.45, 140, 60, .25))
for i, n in enumerate((50, 51, 53, 55, 56)): p.koy(i * 2, yayli(n + 12, 2.2, .13 + .03 * i, 1400 + 350 * i, .2), .5); p.koy(i * 2, yayli(n + 19, 2.2, .1 + .03 * i, 1400 + 350 * i, .2), -.5)
p.koy(6, ruzgar(4, .5)); p.koy(10, zimba(1)); p.koy(10, yayli(38, 1.5, .4, 700, .01, 1)); p.yaz('son10', .2, rms=.17)

# --- Son karar: kalp atışı ve kabaran uğultu, 2 sn
p = Parca(2.1, .2)
for i, t in enumerate((0, .55, 1.06, 1.5)): p.koy(t, davul(.9, 130, 62, .3)); p.koy(t + .17, davul(.55, 110, 58, .25))
p.koy(0, ruzgar(2.1, .5)); p.koy(0, yayli(50, 2.1, .2, 900, .6, .1), -.5); p.koy(0, yayli(51, 2.1, .2, 1100, 1, .1), .5)
for i in range(28): p.koy(i * .075, tik(.05 + .2 * i / 28, 2000, .07), .3)
p.yaz('karar', .2, rms=.17)

# --- Kısa efektler
p = Parca(.5, .3); p.koy(0, zil(74, .5, .4)); p.koy(.06, zil(81, .6, .4)); p.koy(0, tik(.3, 2500)); p.yaz('sec', .15, rms=.13)
p = Parca(1.6, .6); p.koy(0, zimba(.7)); p.koy(0, ruzgar(.9, .5, True)); p.koy(.05, yayli(50, 1.5, .3, 1200, .02, 1)); p.koy(.05, zil(86, 1.5, .2), .4); p.yaz('basla', .3, rms=.15)
p = Parca(2.2, .8)
for i, n in enumerate((62, 66, 69, 74, 78)): p.koy(i * .085, zil(n + 12, 1.6, .32), (i - 2) * .3); p.koy(i * .085, tel(n, .6, .3))
for n in (50, 57, 62, 66, 69): p.koy(.42, yayli(n, 1.7, .2, 3200, .03, 1), (n % 3 - 1) * .5)
p.koy(.42, davul(.9)); p.koy(.42, tik(.5, 2500, .3)); p.koy(.42, bas(38, .9, .4)); p.yaz('dogru', .35, rms=.17)
p = Parca(2, .8)
for t, n in ((0, 57), (.3, 56), (.6, 53)): [p.koy(t, yayli(n + q, .34 if t < .6 else 1.4, .3, 3600, .02, .15 if t < .6 else .9), (q % 5 - 2) * .25) for q in (0, -6, -12)]
p.koy(.6, zimba(.9)); p.koy(0, davul(.6)); p.koy(.3, davul(.6)); p.yaz('yanlis', .25, rms=.17)
# --- Seyirci: alkış, hayıflanma; joker düdüğü
p = Parca(3.2, .4)
for _ in range(1500):
    t = rng.random() * 3.1; g = min(1, t / .25) * (1 if t < 1.7 else max(0, 1 - (t - 1.7) / 1.45)); n = int(.02 * S); f = 900 + rng.random() * 1500; q = np.arange(n) / S
    p.koy(t, rng.standard_normal(n) * np.exp(-q * (160 + rng.random() * 120)) * (.5 + .5 * np.sin(2 * np.pi * f * q)) * .35 * g * rng.random(), rng.random() * 1.8 - .9)
p.yaz('alkis', .3, rms=.11)
p = Parca(1.7, .5)
for _ in range(26):
    f = 130 * 2 ** (rng.random() * 1.3); s = 1.1 + rng.random() * .4; t = T(s); w = 2 * np.pi * np.cumsum(f * (1 - .22 * (t / s) ** 1.4 + .006 * np.sin(2 * np.pi * 5 * t + rng.random() * 6))) / S
    p.koy(rng.random() * .18, alcak(sum(np.sin(k * w) * a for k, a in ((1, .7), (2, 1), (3, .6), (4, .35), (5, .15))), 950) * zarf(len(t), .12, .6) * .12, rng.random() * 1.6 - .8)
p.yaz('eyvah', .35, rms=.12)
p = Parca(1.3, .6)
for i, n in enumerate((62, 69, 74, 81)): p.koy(i * .11, zil(n, 1, .35), (i - 1.5) * .4); p.koy(i * .11, tel(n - 12, .4, .3))
p.koy(.44, ruzgar(.8, .4, True)); p.yaz('joker', .3, rms=.14)
# --- Milyoner: kısa bando
p = Parca(6.4, 1.2); t = 0
for a, s in (((62, 66, 69), .22), ((62, 66, 69), .22), ((62, 66, 69), .22), ((67, 71, 74), .66), ((66, 69, 74), .22), ((67, 71, 76), .66), ((69, 73, 76), .66), ((66, 69, 74, 78, 81), 3.2)):
    for i, n in enumerate(a): p.koy(t, yayli(n, s + .1, .26, 3600, .015, .12 if s < 1 else 1.8), (i - 1) * .5); p.koy(t, zil(n + 12, 1.2, .1), (1 - i) * .4)
    p.koy(t, davul(.8)); p.koy(t, tik(.4, 2400, .18)); p.koy(t, bas(a[0] - 24, min(s, 1.2), .4)); t += s
p.koy(t - 3.2, zimba(.9))
for i in range(24): p.koy(t - 3 + i * .11, zil([86, 90, 93, 98][i % 4] - (12 if i % 3 == 0 else 0), .9, .13), np.sin(i * 1.3))
p.yaz('milyoner', .35, rms=.18)
