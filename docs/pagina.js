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
const NU = 108, NV = 72, vert = [], faces = [];
for (let j = 0; j <= NV; j++) for (let i = 0; i < NU; i++) {
  const t = (j / NV) * Math.PI, f = (i / NU) * 2 * Math.PI, x = Math.sin(t) * Math.cos(f), y = Math.sin(t) * Math.sin(f), z = Math.cos(t), e = E(x, y, z), r = e / 191.1;
  vert.push([x * r, y * r, z * r, e]);
}
for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * NU + i, b = j * NU + (i + 1) % NU; faces.push([a, b, b + NU, a + NU]); }
const TONS = [[52, 28, 122], [112, 48, 190], [206, 52, 142], [242, 96, 52], [252, 176, 60], [255, 240, 160]];
const FAIXAS = 14; // a cor sobe em degraus, como curvas de nível
const tom = (e, luz) => { const k = Math.min(0.999, Math.floor(Math.min(0.999, Math.max(0, (e - 67) / 124)) * FAIXAS) / (FAIXAS - 1)) * 5, i = Math.floor(k), f = k - i; return 'rgb(' + [0, 1, 2].map((c) => Math.round(Math.min(255, (TONS[i][c] * (1 - f) + TONS[i + 1][c] * f) * luz))).join(',') + ')'; };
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
  g.strokeStyle = '#fff'; g.lineWidth = 1.5 * dpr; g.beginPath(); g.arc(W / 2, H / 2, 9 * dpr, 0, 7); g.stroke();
  // eixos do cubo, para saber como o cristal está virado
  const canto = B.width < 480 ? 30 : 46, ox = canto * dpr, oy = H - canto * dpr; g.font = `500 ${14 * dpr}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  ['x', 'y', 'z'].forEach((n, i) => { const a = R[0][i], b = -R[1][i], t = canto * 0.56 * dpr, m = Math.hypot(a, b); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + a * t, oy + b * t); g.stroke(); if (m > 0.12) g.fillText(n, ox + a * t + (a / m) * 10 * dpr, oy + b * t + (b / m) * 10 * dpr); });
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

// O nome em cristal: a textura guarda a fase da cor (R), a luz (G) e onde há cristal (B). O calor desloca a fase, como a camada de óxido que muda de espessura.
(function brasa() {
  const caixa = $('#nome'), tela = $('#brasa');
  if (pouco) return;
  const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const N = 18;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D d;uniform vec2 tam;uniform float t,prop,ini,raio;uniform vec2 inc;uniform vec3 q[${N}];
vec3 cor(float x){x=fract(x)*9.;float i=floor(x),f=x-i;f=f*f*(3.-2.*f);
vec3 c[10];c[0]=vec3(250.,214.,120.);c[1]=vec3(244.,150.,60.);c[2]=vec3(226.,62.,96.);c[3]=vec3(196.,48.,160.);c[4]=vec3(108.,54.,196.);c[5]=vec3(44.,92.,214.);c[6]=vec3(30.,160.,210.);c[7]=vec3(70.,206.,172.);c[8]=vec3(176.,220.,120.);c[9]=c[0];
vec3 r=c[0];for(int k=0;k<9;k++){if(float(k)==i)r=mix(c[k],c[k+1],f);}return r/255.;}
void main(){float y=v.y*prop,h=0.;
for(int k=0;k<${N};k++){vec2 e=vec2(v.x,y)-q[k].xy;h=max(h,q[k].z*exp(-dot(e,e)/raio));}
float b=clamp((v.y-ini)/(1.-ini),0.,1.);b=pow(b,1.3)*(.86+.10*sin(t*.9+v.x*9.)*sin(t*.55+v.x*23.));
vec3 s=vec3(0.);vec2 px=1./tam,g=(floor(v*tam-.5)+.5)*px,f=fract(v*tam-.5);
for(int a=0;a<2;a++)for(int o=0;o<2;o++){vec4 m=texture2D(d,g+vec2(float(a),float(o))*px);float w=(a==0?1.-f.x:f.x)*(o==0?1.-f.y:f.y);
if(m.b>.5){float l=m.g*1.3*255./252.;float k=clamp(max(h,b),0.,1.);
vec3 c=cor(m.r*4.-.5+dot(inc,vec2(v.x-.5,v.y-.5))*.5+.05*sin(t*.35+v.x*5.)+h*.85)*l;c+=(1.-c)*clamp((l-.82)*1.6,0.,.75);
vec3 fogo=clamp(vec3(l*1.3,l*l*.67-.03,l*l*l*l*.27),0.,1.);fogo+=vec3(.25,.42,.30)*smoothstep(.72,1.,h)*l;
s+=w*mix(c,fogo,smoothstep(.0,1.,k)*step(.001,k)*.96);}
else s+=w*vec3(.34,.10,.02)*h*h*.55;}
gl_FragColor=vec4(s,1.);}`;
  const som = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn(gl.getShaderInfoLog(s)), null); };
  const a = som(gl.VERTEX_SHADER, VS), b = som(gl.FRAGMENT_SHADER, FS), pr = gl.createProgram();
  if (!a || !b) return;
  gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n), U = { t: u('t'), tam: u('tam'), prop: u('prop'), ini: u('ini'), raio: u('raio'), inc: u('inc'), q: u('q[0]') };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const estreito = matchMedia('(max-width:820px)'), pts = Array.from({ length: N }, () => ({ x: 0, y: 0, f: 0 }));
  let prop = 1, pronto = false, visivel = true, vez = 0, ultimo = -9, antes = 0, alvo = [0, 0], inc = [0, 0], rodando = false;
  const carregar = () => { const im = new Image(), tipo = estreito.matches ? 'alto' : 'largo'; im.onload = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); prop = im.height / im.width; gl.uniform2f(U.tam, im.width, im.height); gl.uniform1f(U.prop, prop); gl.uniform1f(U.raio, tipo === 'alto' ? 0.0042 : 0.002); gl.uniform1f(U.ini, tipo === 'alto' ? 0.7982 : 0.8578); medir(); pronto = true; ligar(); };
    im.src = `img/nome-${tipo}-dados.webp`; };
  const medir = () => { const r = caixa.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1, 2470 / r.width); tela.width = Math.round(r.width * k); tela.height = Math.round(r.height * k); gl.viewport(0, 0, tela.width, tela.height); };
  const por = (x, y, f) => { const p = pts[vez = (vez + 1) % N]; p.x = x; p.y = y; p.f = f; };
  // caminho do ferreiro: percorre a primeira linha do nome e volta pela segunda
  const passeio = (s) => { const c = (s / 15) % 1, l = estreito.matches ? [0.05, 0.95, 0.2, 0.58] : [0.18, 0.84, 0.28, 0.67], k = c < 0.5 ? c * 2 : 2 - c * 2; return [l[0] + (l[1] - l[0]) * k, (c < 0.5 ? l[2] : l[3]) + 0.08 * Math.sin(s * 2.1)]; };
  let marca = 0;
  function passo(ms) {
    if (!visivel || document.hidden) { rodando = false; return; }
    const s = ms / 1000, dt = Math.min(0.05, s - antes); antes = s;
    for (const p of pts) p.f *= Math.exp(-dt / 1.05);
    if (s - ultimo > 2.5 && s - marca > 0.16) { marca = s; const [x, y] = passeio(s); por(x, y * prop, 1); }
    inc = inc.map((v, i) => v + (alvo[i] - v) * 0.06);
    gl.uniform1f(U.t, s); gl.uniform2f(U.inc, inc[0], inc[1]); gl.uniform3fv(U.q, pts.flatMap((p) => [p.x, p.y, p.f])); gl.drawArrays(gl.TRIANGLES, 0, 3);
    tela.classList.add('acesa'); requestAnimationFrame(passo);
  }
  const ligar = () => { if (pronto && !rodando && visivel) { rodando = true; antes = performance.now() / 1000; requestAnimationFrame(passo); } };
  caixa.addEventListener('pointermove', (e) => { const r = caixa.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, s = performance.now() / 1000; alvo = [x - 0.5, y - 0.5]; const p = pts[vez]; if (s - ultimo > 0.12 || Math.hypot(p.x - x, p.y - y * prop) > 0.014) por(x, y * prop, 1); ultimo = s; });
  caixa.addEventListener('pointerdown', (e) => { const r = caixa.getBoundingClientRect(); por((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width, 1); ultimo = performance.now() / 1000; });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(caixa);
  document.addEventListener('visibilitychange', ligar); addEventListener('resize', () => { if (pronto) medir(); }); estreito.addEventListener('change', carregar);
  tela.addEventListener('webglcontextlost', () => { visivel = false; tela.remove(); });
  carregar();
})();

aplicarIdioma(inicial);
