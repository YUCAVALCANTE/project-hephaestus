// Idioma: ?lang= na URL, depois a escolha salva (a mesma da página inicial), depois o navegador.
const raiz = document.documentElement;
const META = JSON.parse(document.getElementById('meta-idiomas').textContent);
const L = (pt, en) => (raiz.lang === 'en' ? en : pt);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nf = (v, d = 0) => v.toLocaleString(raiz.lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const redesenhar = [];
function aplicarIdioma(id) {
  raiz.lang = id === 'en' ? 'en' : 'pt-BR';
  document.title = META[id].titulo;
  $('meta[name="description"]').content = META[id].descricao;
  for (const b of $$('.idiomas button')) b.setAttribute('aria-pressed', String(b.dataset.lang === id));
  for (const el of $$('[data-en]')) {
    const attr = el.dataset.attr || 'alt';
    if (el.dataset.pt === undefined) el.dataset.pt = el.getAttribute(attr);
    el.setAttribute(attr, id === 'en' ? el.dataset.en : el.dataset.pt);
  }
  redesenhar.forEach((f) => f());
}
let salvo = null;
try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
const daUrl = new URLSearchParams(location.search).get('lang');
const inicial = [daUrl, salvo].find((x) => x === 'pt' || x === 'en') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
for (const b of $$('.idiomas button')) b.addEventListener('click', () => {
  aplicarIdioma(b.dataset.lang);
  try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', b.dataset.lang); history.replaceState(null, '', u); }
});
const pouco = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Constantes elásticas medidas do cobre (Ledbetter e Naimon, 1974), em GPa.
const C11 = 169.0, C12 = 121.8, C44 = 75.3;
const den = (C11 - C12) * (C11 + 2 * C12), S11 = (C11 + C12) / den, S12 = -C12 / den, S44 = 1 / C44;
const E = (x, y, z) => 1 / (S11 - 2 * (S11 - S12 - S44 / 2) * (x * x * y * y + y * y * z * z + z * z * x * x));
const NU = 72, NV = 48, vert = [], faces = [];
for (let j = 0; j <= NV; j++) for (let i = 0; i < NU; i++) {
  const t = (j / NV) * Math.PI, f = (i / NU) * 2 * Math.PI, x = Math.sin(t) * Math.cos(f), y = Math.sin(t) * Math.sin(f), z = Math.cos(t), e = E(x, y, z), r = e / 191.1;
  vert.push([x * r, y * r, z * r, e]);
}
for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * NU + i, b = j * NU + (i + 1) % NU; faces.push([a, b, b + NU, a + NU]); }
const TONS = [[42, 36, 64], [100, 69, 148], [187, 163, 255], [244, 241, 252]];
const tom = (e, luz) => { const k = Math.min(0.999, Math.max(0, (e - 67) / 124)) * 3, i = Math.floor(k), f = k - i; return 'rgb(' + [0, 1, 2].map((c) => Math.round(Math.min(255, (TONS[i][c] * (1 - f) + TONS[i + 1][c] * f) * luz))).join(',') + ')'; };
// matriz de rotação: as linhas são os eixos da tela (direita, cima, para quem olha)
const norm = (v) => { const n = Math.hypot(...v); return v.map((q) => q / n); };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const olhar = (d) => { const w = norm(d), u = norm(cruz([0, 0, 1], w)); return [u, cruz(w, u), w]; };
const DIR = { 100: [1, 0, 0], 110: [1, 1, 0], 111: [1, 1, 1] };
let R = olhar([1, 0.55, 0.5]), marcado = null, quadro = 0;
const cv = $('#cu'), g = cv.getContext('2d');
const girar = (dx, dy) => { const [u, v, w] = R, a = -dx, b = dy; const w1 = norm(w.map((q, i) => q + u[i] * a + v[i] * b)); const u1 = norm(u.map((q, i) => q - w1[i] * (u[0] * w1[0] + u[1] * w1[1] + u[2] * w1[2]))); R = [u1, cruz(w1, u1), w1]; };
function pintar() {
  const B = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(B.width * dpr), H = Math.round(B.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  g.clearRect(0, 0, W, H);
  const k = Math.min(W, H) * 0.47, P = vert.map((v) => [W / 2 + k * (R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2]), H / 2 - k * (R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2]), R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2]]);
  const ord = [];
  for (const f of faces) {
    const [a, b, c, d] = f.map((i) => P[i]); const p = [c[0] - a[0], -(c[1] - a[1]), (c[2] - a[2]) * k], q = [d[0] - b[0], -(d[1] - b[1]), (d[2] - b[2]) * k]; let n = cruz(q, p); const m = Math.hypot(...n) || 1; n = n.map((x) => x / m);
    const s = 1; if (n[2] * s <= 0) continue;
    const l = Math.max(0, n[0] * -0.72 * s + n[1] * 0.5 * s + n[2] * 0.48 * s);
    ord.push([(a[2] + b[2] + c[2] + d[2]) / 4, [a, b, c, d], tom((vert[f[0]][3] + vert[f[2]][3]) / 2, 0.5 + 0.72 * l)]);
  }
  ord.sort((x, y) => x[0] - y[0]);
  for (const [, q, cor] of ord) { g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fillStyle = cor; g.strokeStyle = cor; g.lineWidth = 1; g.fill(); g.stroke(); }
  g.strokeStyle = '#11111b'; g.lineWidth = 1.5 * dpr; g.beginPath(); g.arc(W / 2, H / 2, 9 * dpr, 0, 7); g.stroke();
  // eixos do cubo, para saber como o cristal está virado
  const ox = 46 * dpr, oy = H - 46 * dpr; g.font = `500 ${14 * dpr}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#11111b';
  ['x', 'y', 'z'].forEach((n, i) => { const a = R[0][i], b = -R[1][i], t = 26 * dpr, m = Math.hypot(a, b); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + a * t, oy + b * t); g.stroke(); if (m > 0.12) g.fillText(n, ox + a * t + (a / m) * 10 * dpr, oy + b * t + (b / m) * 10 * dpr); });
}
function desenhar() {
  const e = E(...R[2]); $('#e').textContent = nf(e);
  $('#ver').textContent = L(`É a rigidez do cobre na direção que aponta para você. Para esticar o cristal 0,1% por esse lado, é preciso uma tensão de ${nf(e)} MPa.`, `This is the stiffness of copper in the direction pointing at you. Stretching the crystal by 0.1% this way takes a stress of ${nf(e)} MPa.`);
  $$('.lab .bt').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.d === marcado)));
  pintar();
}
const pedir = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; desenhar(); }); };
let ult = null;
cv.addEventListener('pointerdown', (e) => { ult = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (!ult) return; const k = 2.6 / cv.clientWidth; girar((e.clientX - ult[0]) * k, (e.clientY - ult[1]) * k); ult = [e.clientX, e.clientY]; marcado = null; pedir(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { ult = null; });
cv.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key]; if (m) { e.preventDefault(); girar(...m); marcado = null; desenhar(); } });
for (const x of $$('.lab .bt')) x.addEventListener('click', () => { marcado = x.dataset.d; R = olhar(DIR[marcado]); desenhar(); });
addEventListener('resize', pedir);
redesenhar.push(desenhar);

aplicarIdioma(inicial);
