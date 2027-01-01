/* 4point tıklamalı imza. Ortada yalnız 4 durur; dokununca renk yayılır, 4'ün içinden logonun parçaları çıkar ve 4point yazılır.
   Kullanım: sayfaya <div data-4point="mavi" data-ipucu="Dokunun"></div> koyup bu dosyayı ekleyin. Sayfanın en altına tam genişlikte koymak için yalnız
   <script src="/marka/4point-imza.js" data-kapanis defer></script> yeter; modülden: FourPointImza.kapanis(altBilgi) o öğenin hemen üstüne koyar.
   data-4point: mavi (krem zeminden maviye döner) | acik (açık sayfa üstünde, zeminsiz) | koyu (koyu sayfa üstünde, zeminsiz)
   data-oto: ekrana gelince kendiliğinden açılır. Tekrar dokununca 4'e döner. Başka dosya gerekmez.
   3B çizim ekrana yaklaşınca başlar. Baskıda, PDF'te ve WebGL olmayan cihazda düz tam logo görünür. */
(() => {
const YAZI = {"n":[2.7315,0.946,0.0972],"h":[[[[0.457,0.271],[0.086,0.271],[0.071,0.273],[0.054,0.279],[0.04,0.287],[0.026,0.298],[0.014,0.311],[0.007,0.323],[0.002,0.339],[0.0,0.353],[0.001,0.369],[0.004,0.381],[0.007,0.39],[0.013,0.402],[0.02,0.411],[0.478,0.972],[0.485,0.979],[0.494,0.986],[0.504,0.992],[0.514,0.995],[0.524,0.998],[0.535,1.0],[0.547,1.0],[0.559,0.999],[0.573,0.996],[0.585,0.99],[0.597,0.983],[0.605,0.975],[0.614,0.964],[0.621,0.952],[0.625,0.939],[0.628,0.925],[0.629,0.913],[0.629,0.429],[0.718,0.428],[0.734,0.425],[0.741,0.423],[0.751,0.418],[0.759,0.413],[0.769,0.404],[0.776,0.396],[0.782,0.385],[0.787,0.373],[0.789,0.362],[0.79,0.349],[0.789,0.335],[0.787,0.325],[0.783,0.316],[0.778,0.307],[0.774,0.301],[0.767,0.294],[0.759,0.287],[0.751,0.281],[0.741,0.277],[0.729,0.273],[0.716,0.272],[0.629,0.271],[0.629,0.087],[0.628,0.075],[0.626,0.064],[0.622,0.053],[0.618,0.043],[0.611,0.034],[0.602,0.023],[0.593,0.016],[0.583,0.01],[0.57,0.004],[0.559,0.002],[0.544,0.0],[0.527,0.001],[0.514,0.004],[0.501,0.01],[0.49,0.017],[0.477,0.029],[0.469,0.041],[0.463,0.053],[0.459,0.067],[0.457,0.084]],[[0.226,0.429],[0.457,0.429],[0.457,0.714]]],[[[1.073,-0.199],[1.072,-0.213],[1.068,-0.23],[1.062,-0.243],[1.052,-0.257],[1.04,-0.268],[1.028,-0.276],[1.013,-0.282],[0.999,-0.285],[0.981,-0.285],[0.964,-0.283],[0.951,-0.279],[0.936,-0.271],[0.924,-0.259],[0.914,-0.246],[0.906,-0.231],[0.903,-0.217],[0.901,-0.199],[0.901,0.677],[0.902,0.692],[0.906,0.709],[0.912,0.721],[0.922,0.735],[0.934,0.747],[0.946,0.754],[0.961,0.761],[0.975,0.764],[0.993,0.764],[1.008,0.762],[1.021,0.758],[1.036,0.75],[1.046,0.741],[1.058,0.728],[1.065,0.716],[1.069,0.703],[1.072,0.689],[1.073,0.67],[1.088,0.687],[1.104,0.702],[1.126,0.72],[1.144,0.733],[1.163,0.744],[1.184,0.754],[1.206,0.763],[1.229,0.77],[1.252,0.775],[1.272,0.777],[1.297,0.779],[1.322,0.778],[1.346,0.775],[1.369,0.771],[1.392,0.766],[1.414,0.759],[1.428,0.753],[1.449,0.743],[1.476,0.728],[1.496,0.715],[1.508,0.705],[1.526,0.69],[1.537,0.679],[1.548,0.668],[1.563,0.65],[1.577,0.63],[1.586,0.617],[1.606,0.581],[1.619,0.55],[1.628,0.526],[1.633,0.51],[1.641,0.475],[1.646,0.44],[1.647,0.421],[1.649,0.393],[1.647,0.345],[1.645,0.317],[1.642,0.299],[1.635,0.264],[1.628,0.239],[1.623,0.223],[1.616,0.207],[1.606,0.184],[1.586,0.148],[1.563,0.115],[1.548,0.097],[1.532,0.08],[1.515,0.064],[1.497,0.05],[1.478,0.036],[1.465,0.028],[1.445,0.018],[1.424,0.008],[1.402,0.001],[1.388,-0.004],[1.365,-0.009],[1.343,-0.012],[1.327,-0.013],[1.303,-0.014],[1.279,-0.013],[1.261,-0.012],[1.243,-0.009],[1.221,-0.004],[1.2,0.003],[1.179,0.011],[1.16,0.02],[1.141,0.029],[1.124,0.04],[1.108,0.051],[1.09,0.066],[1.073,0.082]],[[1.27,0.621],[1.25,0.62],[1.226,0.616],[1.208,0.611],[1.186,0.602],[1.17,0.593],[1.151,0.579],[1.137,0.567],[1.121,0.549],[1.109,0.534],[1.097,0.514],[1.086,0.491],[1.079,0.472],[1.073,0.453],[1.069,0.427],[1.066,0.405],[1.066,0.377],[1.067,0.35],[1.07,0.329],[1.076,0.304],[1.082,0.284],[1.092,0.261],[1.104,0.239],[1.115,0.223],[1.13,0.205],[1.147,0.188],[1.162,0.177],[1.182,0.165],[1.199,0.157],[1.217,0.151],[1.236,0.146],[1.255,0.144],[1.281,0.143],[1.306,0.145],[1.325,0.148],[1.343,0.154],[1.361,0.161],[1.377,0.169],[1.396,0.182],[1.414,0.198],[1.426,0.212],[1.441,0.231],[1.453,0.252],[1.464,0.275],[1.471,0.294],[1.476,0.314],[1.481,0.339],[1.484,0.366],[1.484,0.389],[1.483,0.411],[1.48,0.437],[1.474,0.463],[1.468,0.482],[1.46,0.5],[1.448,0.522],[1.435,0.542],[1.42,0.56],[1.403,0.576],[1.389,0.587],[1.369,0.6],[1.352,0.608],[1.335,0.614],[1.316,0.618],[1.296,0.621]]],[[[2.523,0.372],[2.521,0.334],[2.517,0.306],[2.514,0.289],[2.508,0.263],[2.502,0.246],[2.49,0.213],[2.475,0.182],[2.466,0.168],[2.452,0.146],[2.432,0.12],[2.415,0.101],[2.404,0.09],[2.392,0.079],[2.372,0.063],[2.359,0.053],[2.338,0.04],[2.316,0.028],[2.301,0.02],[2.27,0.008],[2.246,0.0],[2.229,-0.004],[2.196,-0.01],[2.161,-0.013],[2.143,-0.014],[2.116,-0.014],[2.099,-0.013],[2.073,-0.01],[2.039,-0.004],[2.023,0.0],[1.999,0.008],[1.968,0.02],[1.953,0.028],[1.931,0.04],[1.91,0.053],[1.896,0.063],[1.871,0.084],[1.853,0.101],[1.842,0.114],[1.831,0.126],[1.816,0.146],[1.798,0.175],[1.782,0.205],[1.775,0.221],[1.766,0.246],[1.757,0.28],[1.75,0.316],[1.746,0.353],[1.746,0.372],[1.746,0.401],[1.748,0.429],[1.75,0.447],[1.757,0.483],[1.761,0.5],[1.769,0.525],[1.782,0.557],[1.798,0.588],[1.807,0.603],[1.821,0.623],[1.837,0.643],[1.847,0.656],[1.871,0.679],[1.89,0.695],[1.903,0.705],[1.931,0.724],[1.953,0.736],[1.968,0.743],[1.999,0.756],[2.031,0.766],[2.047,0.77],[2.073,0.774],[2.107,0.778],[2.125,0.778],[2.152,0.778],[2.17,0.777],[2.196,0.774],[2.229,0.768],[2.262,0.759],[2.278,0.753],[2.301,0.743],[2.331,0.728],[2.345,0.719],[2.366,0.705],[2.392,0.684],[2.404,0.673],[2.421,0.656],[2.442,0.63],[2.452,0.617],[2.466,0.595],[2.479,0.573],[2.487,0.557],[2.5,0.525],[2.51,0.492],[2.517,0.456],[2.521,0.42],[2.522,0.401]],[[2.351,0.388],[2.35,0.411],[2.346,0.439],[2.341,0.46],[2.333,0.485],[2.325,0.503],[2.312,0.525],[2.3,0.541],[2.284,0.559],[2.267,0.575],[2.248,0.589],[2.227,0.601],[2.209,0.608],[2.192,0.614],[2.168,0.619],[2.144,0.621],[2.119,0.621],[2.095,0.618],[2.077,0.614],[2.055,0.606],[2.038,0.599],[2.017,0.586],[1.998,0.572],[1.984,0.559],[1.968,0.541],[1.954,0.521],[1.944,0.503],[1.935,0.485],[1.927,0.46],[1.922,0.439],[1.919,0.417],[1.917,0.393],[1.918,0.364],[1.92,0.341],[1.923,0.32],[1.929,0.299],[1.938,0.275],[1.946,0.256],[1.96,0.235],[1.974,0.216],[1.987,0.202],[2.005,0.186],[2.025,0.173],[2.042,0.164],[2.063,0.155],[2.086,0.148],[2.105,0.145],[2.124,0.143],[2.149,0.143],[2.173,0.146],[2.192,0.15],[2.214,0.158],[2.231,0.166],[2.248,0.175],[2.267,0.189],[2.284,0.205],[2.297,0.22],[2.309,0.235],[2.322,0.256],[2.331,0.275],[2.338,0.294],[2.344,0.315],[2.349,0.341],[2.351,0.364]]],[[[2.817,0.087],[2.816,0.072],[2.812,0.056],[2.806,0.043],[2.797,0.029],[2.784,0.017],[2.77,0.009],[2.757,0.004],[2.74,0.0],[2.722,0.0],[2.705,0.004],[2.69,0.01],[2.679,0.017],[2.666,0.029],[2.656,0.043],[2.65,0.058],[2.647,0.072],[2.646,0.087],[2.646,0.677],[2.646,0.689],[2.649,0.703],[2.654,0.716],[2.661,0.728],[2.67,0.739],[2.681,0.749],[2.69,0.754],[2.703,0.76],[2.716,0.763],[2.735,0.764],[2.752,0.762],[2.768,0.757],[2.782,0.749],[2.795,0.737],[2.805,0.724],[2.812,0.709],[2.816,0.692],[2.817,0.677]]],[[[3.147,0.653],[3.169,0.679],[3.192,0.701],[3.217,0.722],[3.243,0.739],[3.271,0.754],[3.301,0.766],[3.33,0.773],[3.357,0.777],[3.372,0.778],[3.393,0.778],[3.434,0.776],[3.456,0.772],[3.47,0.769],[3.497,0.761],[3.509,0.756],[3.525,0.748],[3.545,0.734],[3.566,0.715],[3.585,0.692],[3.598,0.673],[3.608,0.651],[3.617,0.628],[3.624,0.604],[3.631,0.572],[3.636,0.539],[3.64,0.504],[3.641,0.475],[3.641,0.078],[3.639,0.067],[3.637,0.058],[3.631,0.043],[3.621,0.029],[3.613,0.021],[3.607,0.016],[3.597,0.01],[3.59,0.006],[3.574,0.002],[3.565,0.0],[3.553,0.0],[3.541,0.001],[3.532,0.003],[3.517,0.009],[3.507,0.014],[3.501,0.019],[3.494,0.025],[3.487,0.034],[3.482,0.041],[3.477,0.051],[3.472,0.067],[3.47,0.084],[3.47,0.465],[3.467,0.498],[3.462,0.525],[3.454,0.547],[3.449,0.559],[3.444,0.567],[3.437,0.577],[3.431,0.584],[3.417,0.597],[3.409,0.602],[3.4,0.607],[3.38,0.615],[3.36,0.619],[3.334,0.621],[3.301,0.62],[3.288,0.619],[3.272,0.616],[3.249,0.609],[3.238,0.604],[3.225,0.597],[3.212,0.588],[3.201,0.579],[3.184,0.561],[3.175,0.55],[3.168,0.538],[3.162,0.525],[3.156,0.512],[3.15,0.487],[3.148,0.472],[3.147,0.457],[3.147,0.081],[3.146,0.069],[3.143,0.058],[3.14,0.051],[3.135,0.041],[3.128,0.031],[3.121,0.023],[3.114,0.017],[3.105,0.011],[3.095,0.006],[3.087,0.004],[3.076,0.001],[3.064,0.0],[3.052,0.0],[3.041,0.002],[3.03,0.005],[3.022,0.009],[3.015,0.013],[3.006,0.019],[2.998,0.027],[2.991,0.036],[2.985,0.045],[2.98,0.058],[2.977,0.072],[2.976,0.084],[2.976,0.677],[2.977,0.692],[2.98,0.706],[2.986,0.721],[2.996,0.735],[3.009,0.747],[3.022,0.756],[3.038,0.761],[3.055,0.764],[3.074,0.764],[3.09,0.76],[3.105,0.753],[3.117,0.745],[3.128,0.733],[3.138,0.719],[3.143,0.706],[3.146,0.692],[3.147,0.68]]],[[[3.974,0.928],[3.986,0.927],[3.997,0.925],[4.008,0.921],[4.017,0.916],[4.026,0.909],[4.034,0.901],[4.041,0.893],[4.048,0.881],[4.053,0.865],[4.056,0.848],[4.056,0.75],[4.16,0.75],[4.174,0.749],[4.186,0.745],[4.196,0.741],[4.204,0.736],[4.212,0.729],[4.22,0.721],[4.226,0.713],[4.23,0.704],[4.234,0.694],[4.236,0.684],[4.237,0.67],[4.236,0.657],[4.234,0.647],[4.229,0.635],[4.223,0.625],[4.214,0.615],[4.206,0.608],[4.196,0.602],[4.181,0.596],[4.163,0.593],[4.056,0.593],[4.056,0.204],[4.057,0.192],[4.06,0.181],[4.066,0.17],[4.075,0.16],[4.086,0.154],[4.1,0.15],[4.114,0.149],[4.128,0.15],[4.138,0.152],[4.156,0.159],[4.171,0.161],[4.185,0.161],[4.196,0.158],[4.204,0.153],[4.209,0.148],[4.215,0.143],[4.22,0.136],[4.224,0.129],[4.227,0.121],[4.231,0.104],[4.231,0.085],[4.228,0.069],[4.221,0.055],[4.21,0.042],[4.201,0.035],[4.191,0.028],[4.169,0.016],[4.147,0.007],[4.123,0.002],[4.107,0.0],[4.094,0.0],[4.054,0.002],[4.019,0.006],[4.004,0.01],[3.99,0.015],[3.976,0.021],[3.965,0.026],[3.954,0.033],[3.944,0.04],[3.934,0.049],[3.925,0.059],[3.917,0.07],[3.909,0.082],[3.899,0.103],[3.893,0.123],[3.888,0.145],[3.885,0.176],[3.884,0.199],[3.884,0.593],[3.813,0.593],[3.8,0.595],[3.785,0.6],[3.776,0.604],[3.769,0.609],[3.761,0.616],[3.754,0.624],[3.75,0.63],[3.745,0.639],[3.742,0.649],[3.74,0.659],[3.739,0.67],[3.739,0.683],[3.741,0.694],[3.744,0.703],[3.75,0.714],[3.756,0.722],[3.765,0.731],[3.774,0.738],[3.783,0.743],[3.789,0.745],[3.797,0.748],[3.808,0.749],[3.819,0.75],[3.884,0.75],[3.885,0.848],[3.887,0.865],[3.893,0.881],[3.9,0.893],[3.907,0.901],[3.918,0.911],[3.927,0.917],[3.937,0.922],[3.948,0.926],[3.959,0.928]]]]};
const PI = Math.PI, PN = 16, TX = 96, PAY = .25, KW = 1.3, ALT = -.55, KH = 1.85, SON = 2.5; // parça noktası, doku sıklığı, harf kutusu, süre (sn)
const RENK = { // dört parça, harfler, i noktası; u: parçaların 4'ten çıkarkenki rengi
  mavi: {p: ['#F7F4EE', '#F7F4EE', '#F7F4EE', '#5CCBFA'], u: ['#5CCBFA', '#DDF1FC', '#0B1424', '#5CCBFA'], h: '#F7F4EE', h0: '#0B1424', n: '#5CCBFA', golge: .2},
  acik: {p: ['#12203A', '#1FA8E8', '#1F63E6', '#1FA8E8'], h: '#0B1424', h0: '#0B1424', n: '#1FA8E8', golge: .15},
  koyu: {p: ['#F7F4EE', '#5CCBFA', '#2F7BFF', '#5CCBFA'], h: '#F7F4EE', h0: '#F7F4EE', n: '#5CCBFA', golge: .5}
};
const YER = {k: 1.36, x: 1.638, y: -.603}, CX = 3.1, CY = -.22, GEN = 10.1, BOY = 4.4; // yazının yeri, çerçeve (birim: işaretin yarıçapı)
const DORT = [[[.085, .352], [.545, .915]], [[.085, .352], [.705, .352]], [[.545, .085], [.545, .915]]]; // 4'ün üç çizgisi
const YAY = [[161.9, 108.1], [198.1, 251.9], [288.1, 341.9]].map(([a, b]) => Array.from({length: PN}, (_, i) => { const t = (a + (b - a) * i / (PN - 1)) * PI / 180; return [1.02 * Math.cos(t), 1.02 * Math.sin(t)]; }));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), kis = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), yum = t => t * t * (3 - 2 * t), kar = (a, b, t) => a + (b - a) * t;
const cik = t => 1 - (1 - t) ** 3, otur = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // otur: hafif taşıp yerine oturur
const SOL = YAZI.h.map(h => Math.min(...h.flat().map(p => p[0])));

/* harflerin uzaklık dokusu: her harf kendi kutusunda */
let doku;
const dokuYap = () => {
  if (doku) return doku;
  const w = Math.round(KW * TX), h = Math.round(KH * TX), W = w * 6, a = new Float32Array(W * h);
  YAZI.h.forEach((hf, n) => {
    const S = []; for (const r of hf) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; S.push(p[0] - SOL[n], p[1], q[0] - p[0], q[1] - p[1]); });
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      const x = (i + .5) / TX - PAY, y = (j + .5) / TX + ALT; let d = 1e9, ic = false;
      for (let s = 0; s < S.length; s += 4) { const ax = x - S[s], ay = y - S[s + 1], bx = S[s + 2], by = S[s + 3], t = Math.max(0, Math.min(1, (ax * bx + ay * by) / (bx * bx + by * by || 1))), u = ax - bx * t, v = ay - by * t; d = Math.min(d, u * u + v * v); if ((S[s + 1] > y) !== (S[s + 1] + by > y) && x < bx * ay / by + S[s]) ic = !ic; }
      a[j * W + n * w + i] = (ic ? -1 : 1) * Math.sqrt(d);
    }
  });
  return doku = {a, W, h};
};

const VS = `#version 300 es
in vec2 q; out vec2 v; uniform vec4 cer; void main() { v = cer.xy + q * cer.zw; gl_Position = vec4(q, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 cikti;
uniform vec2 P[${PN * 3}]; uniform vec3 H[6], R[4], HF, HF0, NK, orta; uniform vec4 nokta, inok; uniform vec3 iz; uniform vec2 dalga; uniform float K, kd, kh, px, golge, zemin; uniform sampler2D tx;
float smin(float a, float b, float k) { if (k < .001) return min(a, b); float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cizgi(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / max(dot(e, e), 1e-6), 0., 1.)); }
float parca(vec2 p, int n) { float d = 9.; for (int i = 0; i < ${PN - 1}; i++) d = min(d, cizgi(p, P[n * ${PN} + i], P[n * ${PN} + i + 1])); return d - K; }
float harf(vec2 p, int n) { if (H[n].z < .02) return 9.; vec2 b = vec2(${KW.toFixed(3)}, ${KH.toFixed(3)}), q = ((p - H[n].xy) / H[n].z - vec2(${(-PAY).toFixed(3)}, ${ALT.toFixed(3)})) / b, c = clamp(q, .006, .994); return (texture(tx, vec2((c.x + float(n)) / 6., c.y)).r + length((q - c) * b)) * H[n].z; }
float alan(vec2 p, out vec3 renk, out float kal) {
  float q0 = parca(p, 0), q1 = parca(p, 1), q2 = parca(p, 2), dn = length(p - nokta.xy) - nokta.z, iz1 = iz.z > .01 ? length(p - iz.xy) - iz.z : 9., d4 = harf(p, 0), dh = 9., di = inok.z > .01 ? length(p - inok.xy) - inok.z : 9.;
  for (int i = 1; i < 6; i++) dh = smin(dh, harf(p, i), kh);
  dn = smin(dn, iz1, .25);
  float d = smin(smin(smin(q0, q1, kd), smin(q2, dn, kd), kd), smin(d4, dh, kh), kd); d = smin(d, di, inok.w);
  float t = 0., w; renk = vec3(0.); kal = 0.;
  #define EK(x, c, b) w = exp(-max(x - d, 0.) * 22. / (1. + 4. * kd)); renk += (c) * w; kal += (b) * w; t += w;
  EK(q0, R[0], K) EK(q1, R[1], K) EK(q2, R[2], K) EK(dn, R[3], max(nokta.z * .9, .05)) EK(d4, HF, .075 * H[0].z) EK(dh, HF, .1) EK(di, NK, max(inok.z, .03))
  renk /= max(t, 1e-5); kal /= max(t, 1e-5); return d;
}
void main() {
  vec3 c, b; float k, e, d = alan(v, c, k), u = length(v - orta.xy), m1 = smoothstep(-px, px, dalga.x - u) , m2 = smoothstep(-px, px, dalga.y - u);
  vec4 s = vec4(0.);
  if (zemin > .5) { s = vec4(mix(mix(vec3(.969, .957, .933), vec3(.361, .796, .98), m1), vec3(.122, .388, .902), m2), 1.); c = mix(HF0, c, max(m2, clamp(orta.z, 0., 1.))); }
  float g = golge * (1. - smoothstep(-.12, .22, alan(v - vec2(.2, -.24), b, e)));
  s = vec4(mix(s.rgb, vec3(.043, .078, .141), zemin > .5 ? g : 1.) * (zemin > .5 ? 1. : g), zemin > .5 ? 1. : g);
  float a = clamp(.5 - d / px, 0., 1.);
  if (a > 0.) {
    float h = .02; vec2 n2 = vec2(alan(v + vec2(h, 0.), b, e) - alan(v - vec2(h, 0.), b, e), alan(v + vec2(0., h), b, e) - alan(v - vec2(0., h), b, e)) / (2. * h);
    float y1 = 1. - clamp(-d / max(k, .02), 0., 1.); vec3 n = normalize(vec3(n2 * y1, sqrt(max(1. - y1 * y1, 0.)) + .02));
    vec3 L = normalize(vec3(-.42, .62, .8)), r = reflect(vec3(0., 0., -1.), n); float f = max(dot(n, L), 0.), y = .5 + .5 * n.y;
    vec3 o = c * (.6 + .34 * f + .2 * y) + vec3(.035) * f; o += vec3(.5 * smoothstep(.86, .985, dot(r, L)) + .1 * smoothstep(.2, .9, r.y) * (1. - n.z)); c = o * (1. - .16 * pow(y1, 5.));
  }
  cikti = vec4(mix(s.rgb, clamp(c, 0., 1.), a), a + s.a * (1. - a));
}`;

const glKur = c => {
  const g = c.getContext('webgl2', {alpha: true, antialias: false, preserveDrawingBuffer: true}); if (!g) return null;
  const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const q = g.getAttribLocation(pr, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
  const D = dokuYap(); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, D.W, D.h, 0, g.RED, g.FLOAT, D.a);
  for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  const L = {}; return (n, x) => { if (!n) { g.viewport(0, 0, c.width, c.height); g.drawArrays(g.TRIANGLES, 0, 3); return; } const l = L[n] ??= g.getUniformLocation(pr, n); typeof x === 'number' ? g.uniform1f(l, x) : n === 'P' || x.length === 2 ? g.uniform2fv(l, x) : x.length === 4 && n !== 'R' ? g.uniform4fv(l, x) : g.uniform3fv(l, x); };
};

/* t anındaki kare */
function ciz(u, c, renk, t) {
  const R = RENK[renk], as = c.width / c.height, H = Math.max(BOY, GEN / as), W = H * as, zemin = renk === 'mavi';
  const bk = Math.min(H * .46, W * .42), bas = Math.sin(PI * kis(t, 0, .26)) * .1, g4 = yum(kis(t, .2, .95)); // 4: ortada büyük durur, yazıdaki yerine gider
  const ox = CX, oy = CY + .05, k4 = kar(bk, YER.k, g4) * (1 - bas), x4 = kar(ox - .39 * bk * (1 - bas), YER.x, g4), y4 = kar(oy - .5 * bk * (1 - bas), YER.y, g4);
  const P = new Float32Array(PN * 6);
  for (let i = 0; i < 3; i++) for (let j = 0; j < PN; j++) {
    const f = j / (PN - 1), q = kis(t, .26 + i * .1 + .05 * f, 1.25 + i * .1 + .05 * f), s = otur(q ** 1.45), n = DORT[i], kav = Math.sin(PI * q) * [.45, -.1, -.55][i];
    P[(i * PN + j) * 2] = kar(x4 + k4 * kar(n[0][0], n[1][0], f), YAY[i][j][0], s); P[(i * PN + j) * 2 + 1] = kar(y4 + k4 * kar(n[0][1], n[1][1], f), YAY[i][j][1], s) + kav;
  }
  /* büyük nokta 4'ün içinden fırlar, yerine düşer; küçüğü ondan kopup i'nin üstüne atlar */
  const nk = z => { const q = yum(kis(z, .22, 1.2)), e = 1 - q, bx = x4 + .545 * k4, by = y4 + .5 * k4; return [e * e * bx + 2 * e * q * 2 + q * q * .808, e * e * by + 2 * e * q * 2.6 + q * q * .808]; };
  const a = nk(t), b = nk(t - .07), nr = .394 * kar(.15, 1, cik(kis(t, .2, .75))) + .05 * Math.sin(PI * kis(t, 1.2, 1.5)) * -1;
  const h = [[x4, y4, k4]]; let kh = 0;
  for (let i = 1; i < 6; i++) { const q = kis(t, .78 + i * .1, 1.33 + i * .1), s = otur(q), x = YER.x + SOL[i] * YER.k; h.push([x - (1 - s) * .55, YER.y + (1 - s) * .35 * YER.k, YER.k * s]); kh = Math.max(kh, .22 * Math.sin(PI * q)); }
  const ix = YER.x + YAZI.n[0] * YER.k, iy = YER.y + YAZI.n[1] * YER.k, iq = kis(t, 1.3, 2.05), e = 1 - iq, zip = Math.abs(Math.sin(PI * kis(t, 2.05, 2.4))) * .14;
  u('cer', [CX, CY, W / 2, H / 2]); u('px', H / c.height * 1.2); u('zemin', zemin ? 1 : 0); u('golge', R.golge);
  u('P', P); u('K', kar(.06 * k4, .232, yum(kis(t, .25, .95)))); u('kd', .5 * Math.sin(PI * kis(t, .2, 1.05))); u('kh', kh);
  const don = yum(kis(t, 1.05, 1.75)), ilk = yum(kis(t, .2, .45)); // parçanın rengi: 4'ün rengi, uçuş rengi, son renk
  u('R', R.p.flatMap((p, i) => { const s = rgb(p), m = rgb((R.u || R.p)[i]), o = rgb(R.h); return s.map((z, j) => kar(kar(o[j], m[j], ilk), z, don)); }));
  u('HF', rgb(R.h)); u('HF0', rgb(R.h0)); u('NK', rgb(R.n)); u('H', h.flat());
  u('nokta', [...a, t < .22 ? -1 : nr, 0]); const hz = Math.hypot(a[0] - b[0], a[1] - b[1]); u('iz', [...b, hz > .03 && t > .25 ? nr * .7 : 0]);
  u('inok', [e * e * .808 + 2 * e * iq * 2.1 + iq * iq * ix, e * e * .808 + 2 * e * iq * 2.1 + iq * iq * iy + zip, t < 1.3 ? 0 : YAZI.n[2] * YER.k, .3 * (1 - kis(t, 1.3, 1.6))]);
  const R0 = Math.hypot(W, H) * .62; u('orta', [ox, oy, kis(t, .9, 1)]); u('dalga', [t <= 0 ? -1 : cik(kis(t, .06, .8)) * R0, t <= 0 ? -1 : cik(kis(t, .15, .95)) * R0]);
  u();
}

const CSS = `.fp4{position:relative;display:block;width:100%;aspect-ratio:21/9;padding:0;border:0;background:none;cursor:pointer;overflow:hidden;font:500 16px/1.4 Poppins,system-ui,sans-serif;color:#0B1424;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.fp4[data-renk=koyu]{color:#F7F4EE}.fp4[data-renk=mavi]{background:#F7F4EE}.fp4[data-renk=mavi].acik{color:#F7F4EE}
.fp4 .baski{position:absolute;inset:0}.fp4 canvas,.fp4 svg{position:absolute;inset:0;width:100%;height:100%}.fp4>span{position:absolute;inset:auto 16px 7%;text-align:center;transition:opacity .35s,color .3s .2s}.fp4 .son{opacity:0}.fp4.acik .ipucu{opacity:0}.fp4.acik .son{opacity:1;transition-delay:1.7s,.2s}.fp4:focus-visible{outline:3px solid #1FA8E8;outline-offset:-5px}.fp4.duz{cursor:default}.fp4.duz .ipucu,.fp4 .baski{display:none}
button.fp4.fp4{margin:0;max-width:none;min-height:0;border-radius:0;box-shadow:none;transform:none;text-align:center}.fp4-kapanis{display:block;position:relative;width:100%;grid-column:1/-1;margin:0;padding:0}.fp4-kapanis .fp4{aspect-ratio:auto;height:clamp(340px,72vh,760px);height:clamp(340px,72svh,760px)}
@media print{.fp4{-webkit-print-color-adjust:exact;print-color-adjust:exact}.fp4.fp4{background:none!important}.fp4 canvas,.fp4>.ipucu,.fp4>.son,.fp4>svg{display:none}.fp4 .baski{display:block}.fp4-kapanis{break-inside:avoid}.fp4-kapanis .fp4{height:240px}}`;
function kur(kutu, o = {}) {
  if (!document.getElementById('fp4-css')) { const s = document.createElement('style'); s.id = 'fp4-css'; s.textContent = CSS; document.head.append(s); }
  const ds = kutu.dataset, istenen = o.renk || ds['4point'], renk = RENK[istenen] ? istenen : 'mavi', az = matchMedia('(prefers-reduced-motion: reduce)');
  const b = document.createElement('button'), c = document.createElement('canvas'), yaz = (s, m) => { const e = document.createElement('span'); e.className = s; e.textContent = m; b.append(e); };
  b.type = 'button'; b.className = 'fp4'; b.dataset.renk = renk; b.setAttribute('aria-label', '4point logosu, açmak için dokunun'); b.setAttribute('aria-pressed', 'false'); b.append(c);
  yaz('ipucu', o.ipucu ?? ds.ipucu ?? 'Dokunun'); const son = o.son ?? ds.son; if (son) yaz('son', son); b.insertAdjacentHTML('beforeend', `<i class="baski">${duz(renk)}</i>`); kutu.replaceChildren(b);
  let u = null, hazir = false, t = 0, yon = 0, once = 0, acik = false, is = 0, bitti = -1e4, olcek = 1, agir = 0;
  const duzGec = () => { u = null; cancelAnimationFrame(is); is = 0; c.remove(); b.classList.add('duz'); if (!b.querySelector(':scope>svg')) b.insertAdjacentHTML('afterbegin', duz(renk)); };
  const baslat = () => { if (hazir) return; hazir = true; try { u = glKur(c); } catch { u = null; } if (u) { boyut(); kare(); } else duzGec(); };
  c.addEventListener('webglcontextlost', duzGec);
  const kare = () => { if (u && c.width) ciz(u, c, renk, t); };
  const dongu = z => { const d = Math.min(.12, Math.max(0, (z - once) / 1000)); once = z; agir = d > .03 ? agir + 1 : 0; if (agir > 2 && olcek > .35) { olcek *= .7; agir = 0; boyut(); } // ağır cihazda çözünürlük düşer, hız düşmez
    t = Math.min(SON, Math.max(0, t + d * (yon > 0 ? 1 : -1.9))); kare(); is = t > 0 && t < SON ? requestAnimationFrame(dongu) : 0; if (!is) { bitti = performance.now(); if (olcek < 1) { const o = olcek; olcek = 1; boyut(); olcek = o; } } }; // dururken tam net
  const git = a => { baslat(); if (!u) return; acik = a; yon = a ? 1 : -1; b.classList.toggle('acik', a); b.setAttribute('aria-pressed', a); if (az.matches) { t = a ? SON : 0; kare(); bitti = performance.now(); return; } t = Math.min(SON - .001, Math.max(.001, t)); if (!is) { if (olcek < 1) boyut(); once = performance.now(); is = requestAnimationFrame(dongu); } };
  /* fare basıldığı anda, parmak dokunup kalkınca (kaydırırken açılmasın). Oynarken ve hemen sonrasında gelen dokunuş sayılmaz: çift tık geri kapatmaz */
  let fare = false; const dokun = () => { if (!is && performance.now() - bitti > 500) git(!acik); };
  b.addEventListener('pointerdown', e => { fare = false; if (e.pointerType === 'mouse' && e.button === 0) { fare = true; dokun(); } });
  b.addEventListener('click', e => { if (fare && e.detail) { fare = false; return; } fare = false; dokun(); });
  const boyut = () => { const k = b.getBoundingClientRect(), p = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.4e6 / (k.width * k.height || 1))) * olcek, w = Math.round(k.width * p), h = Math.round(k.height * p); if (w && h && (w !== c.width || h !== c.height)) { c.width = w; c.height = h; kare(); } };
  new ResizeObserver(boyut).observe(b);
  new IntersectionObserver((l, g) => { if (l.some(x => x.isIntersecting)) { g.disconnect(); baslat(); } }, {rootMargin: '300px'}).observe(b);
  if (o.oto ?? 'oto' in ds) new IntersectionObserver((l, g) => { if (l[0].isIntersecting) { g.disconnect(); setTimeout(() => acik || git(true), 900); } }, {threshold: .6}).observe(b);
  return {ac: () => git(true), kapat: () => git(false), an: z => { cancelAnimationFrame(is); is = 0; t = z; kare(); }};
}
/* WebGL yoksa duran düz logo */
function duz(renk) {
  const R = RENK[renk === 'mavi' ? 'acik' : renk], f = z => z.toFixed(4), yol = h => h.map(r => 'M' + r.map(p => f(YER.x + p[0] * YER.k) + ' ' + f(-YER.y - p[1] * YER.k)).join('L') + 'Z').join('');
  return `<svg viewBox="${CX - GEN / 2} ${-CY - BOY / 2} ${GEN} ${BOY}" aria-hidden="true">` + YAY.map((p, i) => `<path fill="none" stroke="${R.p[i]}" stroke-width=".464" stroke-linecap="round" d="M${p.map(q => f(q[0]) + ' ' + f(-q[1])).join('L')}"/>`).join('') + `<circle cx=".808" cy="-.808" r=".394" fill="${R.p[3]}"/><path fill="${R.h}" fill-rule="evenodd" d="${YAZI.h.map(yol).join('')}"/><circle cx="${f(YER.x + YAZI.n[0] * YER.k)}" cy="${f(-YER.y - YAZI.n[1] * YER.k)}" r="${f(YAZI.n[2] * YER.k)}" fill="${R.n}"/></svg>`;
}
/* Sayfanın kapanışı: tam genişlik, her müşteride aynı */
const kapanis = once => {
  const v = document.querySelector('.fp4-kapanis'); if (v) return v.fp4;
  const e = document.createElement('div'); e.className = 'fp4-kapanis'; e.dataset['4point'] = 'mavi'; once ? once.before(e) : document.body.append(e); return e.fp4 = kur(e);
};
const betik = document.currentScript, sonda = !!betik && 'kapanis' in betik.dataset;
const basla = () => document.querySelectorAll('[data-4point]').forEach(e => { if (!e.fp4) e.fp4 = kur(e); });
const ilkKur = () => { basla(); if (sonda) kapanis(); };
window.FourPointImza = {kur, basla, kapanis};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ilkKur) : ilkKur();
})();
