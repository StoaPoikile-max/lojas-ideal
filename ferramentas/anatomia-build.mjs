/*
  Figura "Como comprar" da Lojas Ideal, no estilo Anatomy (isométrico, peças sólidas, um só destaque).
  Gerador próprio (sem dependências): projeção isométrica, prismas com 4 tons por face, ordem do pintor.
  Objeto: o balcão da loja com uma esteira. A sacola laranja percorre 4 estações = 4 passos:
    1 celular (monte a sacola) · 2 maquininha + Pix (pague) · 3 balão de conversa (confirme no WhatsApp) · 4 prateleira (retire).
  Uso (de dentro de ferramentas/): node anatomia-build.mjs ..   → escreve js/anatomia/figura.html
*/
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const SITE = process.argv[2];
const W = 640, H = 300;
const AZ = 40 * Math.PI / 180, EL = 30 * Math.PI / 180;
const sA = Math.sin(AZ), cA = Math.cos(AZ), sE = Math.sin(EL), cE = Math.cos(EL);
const raw = ([x, y, z]) => [x * sA - y * cA, (x * cA + y * sA) * sE - z * cE];
const profundidade = ([x, y, z]) => (x * cA + y * sA) * cE + z * sE;
let K = 1, OX = 0, OY = 0;
const pr = (p) => { const [u, v] = raw(p); return [OX + u * K, OY + v * K]; };
const f = (n) => (Math.round(n * 100) / 100).toString();
const pt = (p) => { const [a, b] = pr(p); return f(a) + " " + f(b); };

/* ---------- primitivas ---------- */
function anelPlano({ x, y, w, d, r }, passos = 6) {
  r = Math.min(r, w / 2, d / 2);
  const cs = [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]];
  const out = [];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= passos; i++) {
    const a = (a0 + 90 * i / passos) * Math.PI / 180;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}
function anelCirculo(cx, cy, r, passos = 28) {
  return Array.from({ length: passos }, (_, i) => { const a = i / passos * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
}
const VISTA = [cA, sA];
function cascaConvexa(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function prisma(anel, z, h, { tom = "mid", lit = false } = {}) {
  const n = anel.length;
  const centro = anel.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const faces = [];
  for (let i = 0; i < n; i++) {
    const a = anel[i], b = anel[(i + 1) % n];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const mx = (a[0] + b[0]) / 2 - centro[0], my = (a[1] + b[1]) / 2 - centro[1];
    if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
    const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
    if (nx * VISTA[0] + ny * VISTA[1] <= 0.001) continue;
    const luz = -nx * 0.42 + ny * 0.9;
    const tomFace = luz > 0.55 ? 3 : luz > 0.1 ? 2 : luz > -0.4 ? 1 : 0;
    faces.push(`<path class="iso-shade" data-shade="${tomFace}" d="M${pt([a[0], a[1], z])}L${pt([b[0], b[1], z])}L${pt([b[0], b[1], z + h])}L${pt([a[0], a[1], z + h])}Z"/>`);
  }
  const topo = "M" + anel.map((p) => pt([p[0], p[1], z + h])).join("L") + "Z";
  const casca = cascaConvexa([...anel.map((p) => pr([p[0], p[1], z])), ...anel.map((p) => pr([p[0], p[1], z + h]))]);
  const contorno = "M" + casca.map(([a, b]) => f(a) + " " + f(b)).join("L") + "Z";
  return `<g class="iso-solid"${lit ? " data-lit" : ""}><path class="iso-fill" d="${contorno}"/>${faces.join("")}<path class="iso-top" d="${topo}"/><path class="iso-crease" d="${topo}"/><path class="iso-outline" data-tone="${tom}" d="${contorno}"/></g>`;
}
const laje = (plan, z, h, o) => prisma(anelPlano(plan, plan.r > 4 ? 8 : 4), z, h, o);
const cilindro = (cx, cy, r, z, h, o) => prisma(anelCirculo(cx, cy, r), z, h, o);
const linha = (d, tom = "lo") => `<path class="iso-line" data-tone="${tom}" d="${d}"/>`;
const contornoTopo = (plan, z) => "M" + anelPlano(plan, plan.r > 4 ? 8 : 4).map((p) => pt([p[0], p[1], z])).join("L") + "Z";
const aro = (cx, cy, r, z) => "M" + anelCirculo(cx, cy, r, 20).map((p) => pt([p[0], p[1], z])).join("L") + "Z";
const seg = (a, b) => `M${pt(a)}L${pt(b)}`;
const pontos = (lista, r = 0.5, tom = "mid") => `<g class="iso-dots" data-tone="${tom}">${lista.map((p) => { const [a, b] = pr(p); return `<circle cx="${f(a)}" cy="${f(b)}" r="${r}"/>`; }).join("")}</g>`;
const encolher = ({ x, y, w, d, r }, by) => ({ x: x + by, y: y + by, w: w - 2 * by, d: d - 2 * by, r: Math.max(0, r - by) });
const cantos = ({ x, y, w, d }, m) => [[x + m, y + m], [x + w - m, y + m], [x + w - m, y + d - m], [x + m, y + d - m]];
const halo = (plan, z) => `<path class="iso-halo" d="${contornoTopo(encolher(plan, -6), z)}"/>`;

/* ---------- o mundo ---------- */
const BALCAO = { x: -170, y: -70, w: 340, d: 130, r: 8 };
const BALCAO_H = 14, PE_H = 6;
const ESTEIRA = { x: -150, y: -12, w: 300, d: 26, r: 4 };
const EZ = 6;
const PARADAS = [-112, -38, 38, 112];
const NOMES = ["Monte a sacola", "Pague do seu jeito", "Confirme no WhatsApp", "Retire ou receba"];
const FY = -50;

{
  const amostra = [];
  for (const [x, y] of cantos(BALCAO, 0)) amostra.push([x, y, -BALCAO_H - PE_H], [x, y, 0]);
  amostra.push([-112, FY, 30], [86, FY - 14, 58], [138, FY + 12, 58], [0, 0, 44], [21, FY - 13, 40]);
  const us = amostra.map(raw);
  const minU = Math.min(...us.map((u) => u[0])), maxU = Math.max(...us.map((u) => u[0]));
  const minV = Math.min(...us.map((u) => u[1])), maxV = Math.max(...us.map((u) => u[1]));
  const pad = 20;
  K = Math.min((W - pad * 2) / (maxU - minU), (H - pad * 2) / (maxV - minV));
  OX = W / 2 - (minU + maxU) / 2 * K; OY = H / 2 - (minV + maxV) / 2 * K;
}

function balcao() {
  const o = [halo(BALCAO, -BALCAO_H - PE_H)];
  const pes = cantos(BALCAO, 22).sort((a, b) => profundidade([...a, 0]) - profundidade([...b, 0]));
  for (const [x, y] of pes) {
    o.push(cilindro(x, y, 7, -BALCAO_H - PE_H, 1.6, { tom: "lo" }));
    o.push(cilindro(x, y, 5.2, -BALCAO_H - PE_H + 1.6, PE_H - 1.6));
  }
  o.push(laje(BALCAO, -BALCAO_H, BALCAO_H));
  o.push(linha(contornoTopo(encolher(BALCAO, 5), 0), "lo"));
  const paraf = cantos(BALCAO, 10);
  o.push(linha(paraf.map(([x, y]) => aro(x, y, 2.2, 0)).join(""), "lo"), pontos(paraf.map(([x, y]) => [x, y, 0]), 0.55));
  const ry = BALCAO.y + BALCAO.d - 16;
  o.push(laje({ x: -150, y: ry, w: 300, d: 7, r: 1 }, 0, 0.6, { tom: "lo" }));
  let menores = "", maiores = "";
  for (let i = 0, x = -146; x <= 146; x += 5, i++) {
    const l = i % 5 === 0 ? 3.6 : 2;
    const t = seg([x, ry + 0.8, 0.6], [x, ry + 0.8 + l, 0.6]);
    if (i % 5 === 0) maiores += t; else menores += t;
  }
  o.push(linha(menores, "lo"), linha(maiores, "mid"));
  o.push(pontos([[-148, ry + 3.5, 0.6], [148, ry + 3.5, 0.6]], 0.45));
  return o.join("");
}
function celular(x) {
  const o = [];
  o.push(laje({ x: x - 16, y: FY - 12, w: 32, d: 24, r: 3 }, 0, 4));
  o.push(cilindro(x, FY, 4, 4, 18));
  const corpo = { x: x - 13, y: FY - 21, w: 26, d: 42, r: 4 };
  o.push(laje(corpo, 22, 3, { tom: "hi" }));
  o.push(linha(contornoTopo(encolher(corpo, 2.4), 25), "mid"));
  for (const [cx, cy] of [[-6, -14], [3, -14], [-6, -3], [3, -3]]) o.push(linha(contornoTopo({ x: x + cx - 3.4, y: FY + cy, w: 7.4, d: 8, r: 1 }, 25), "lo"));
  o.push(linha(contornoTopo({ x: x - 8, y: FY + 9, w: 16, d: 5, r: 2 }, 25), "mid"));
  o.push(pontos([[x, FY + 17.5, 25]], 0.6));
  return o.join("");
}
function maquininha(x) {
  const o = [];
  const corpo = { x: x - 15, y: FY - 20, w: 30, d: 40, r: 4 };
  o.push(laje(corpo, 0, 12, { tom: "hi" }));
  o.push(linha(contornoTopo({ x: x - 11, y: FY - 16, w: 22, d: 13, r: 1.5 }, 12), "mid"));
  o.push(linha(seg([x - 8, FY - 9.5, 12], [x + 4, FY - 9.5, 12]), "lo"));
  const teclas = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) teclas.push([x - 7 + i * 7, FY + 1 + j * 4.2, 12]);
  o.push(pontos(teclas, 0.8));
  o.push(laje({ x: x - 8, y: FY + 20, w: 16, d: 8, r: 1 }, 4, 0.8));
  const pix = { x: x + 19, y: FY - 8, w: 16, d: 16, r: 1.5 };
  o.push(laje(pix, 0, 2));
  const mapa = [1,1,1,0,1, 1,0,1,1,0, 1,1,1,0,1, 0,1,0,1,1, 1,0,1,1,1];
  o.push(pontos(mapa.map((v, i) => v ? [pix.x + 3.2 + (i % 5) * 2.4, pix.y + 3.2 + Math.floor(i / 5) * 2.4, 2] : null).filter(Boolean), 0.6, "hi"));
  return o.join("");
}
function conversa(x) {
  const o = [];
  o.push(cilindro(x, FY, 9, 0, 3));
  o.push(cilindro(x, FY, 2.4, 3, 30));
  o.push(laje({ x: x - 13, y: FY + 8, w: 7, d: 8, r: 2 }, 33, 5, { tom: "hi" }));
  const balao = { x: x - 17, y: FY - 13, w: 34, d: 26, r: 10 };
  o.push(laje(balao, 33, 5, { tom: "hi" }));
  o.push(linha(contornoTopo(encolher(balao, 3), 38), "faint"));
  return o.join("");
}
function prateleira(x) {
  const o = [];
  const tabua = { x: x - 26, y: FY - 14, w: 52, d: 26, r: 2 };
  o.push(laje({ x: x - 24.5, y: FY - 12, w: 5, d: 5, r: 1 }, 0, 46));
  o.push(laje(tabua, 22, 3));
  o.push(laje({ x: x - 20, y: FY - 10, w: 14, d: 14, r: 1 }, 25, 10));
  o.push(laje({ x: x + 19.5, y: FY - 12, w: 5, d: 5, r: 1 }, 0, 46));
  o.push(laje(tabua, 46, 3));
  o.push(laje({ x: x + 2, y: FY - 9, w: 16, d: 12, r: 1 }, 49, 8));
  o.push(pontos([[x - 22, FY - 9.5, 25], [x + 22, FY - 9.5, 25], [x - 22, FY - 9.5, 49], [x + 22, FY - 9.5, 49]], 0.5));
  return o.join("");
}
function esteira() {
  const o = [];
  o.push(laje(encolher(ESTEIRA, -4), 0, EZ - 1));
  for (const xx of [ESTEIRA.x - 12, ESTEIRA.x + ESTEIRA.w + 4]) o.push(laje({ x: xx, y: ESTEIRA.y - 3, w: 8, d: ESTEIRA.d + 6, r: 3.5 }, 0, EZ + 2));
  o.push(laje(ESTEIRA, EZ - 1, 1, { tom: "lo" }));
  let emendas = "";
  for (let i = 0; i < 30; i++) { const ex = ESTEIRA.x + 5 + i * 10; emendas += seg([ex, ESTEIRA.y + 2, EZ], [ex, ESTEIRA.y + ESTEIRA.d - 2, EZ]); }
  o.push(`<g data-part="lona">${linha(emendas, "faint")}</g>`);
  for (const y of [ESTEIRA.y - 4, ESTEIRA.y + ESTEIRA.d]) {
    o.push(laje({ x: ESTEIRA.x - 4, y, w: ESTEIRA.w + 8, d: 4, r: 1 }, EZ, 2.4));
    o.push(pontos([[ESTEIRA.x + 2, y + 2, EZ + 2.4], [ESTEIRA.x + ESTEIRA.w - 2, y + 2, EZ + 2.4]], 0.45));
  }
  PARADAS.forEach((px, i) => o.push(`<path data-marco="${i}" class="iso-line" data-tone="mid" d="${seg([px - 5, ESTEIRA.y + ESTEIRA.d + 2, EZ + 2.4], [px + 5, ESTEIRA.y + ESTEIRA.d + 2, EZ + 2.4])}"/>`));
  const m = [ESTEIRA.x + ESTEIRA.w + 4, ESTEIRA.y + ESTEIRA.d + 16];
  o.push(cilindro(m[0], m[1], 6, 0, 9));
  o.push(pontos([[m[0], m[1], 9]], 0.6));
  return o.join("");
}
function sacola() {
  const z = EZ + 2.4;
  const corpo = { x: -11, y: -9, w: 22, d: 18, r: 1.5 };
  const o = [`<path class="iso-halo" d="${contornoTopo(encolher(corpo, -3), z)}"/>`];
  o.push(laje(corpo, z, 24, { tom: "hi", lit: true }));
  o.push(linha(contornoTopo(encolher(corpo, 2.5), z + 24), "lo"));
  const alca = (y) => { const a = pr([-5, y, z + 24]), b = pr([5, y, z + 24]), t = pr([0, y, z + 33]); return `M${f(a[0])} ${f(a[1])}Q${f(t[0])} ${f(t[1] - 5)} ${f(b[0])} ${f(b[1])}`; };
  o.push(`<path class="iso-line alca" d="${alca(-4) + alca(4)}"/>`);
  o.push(pontos([[-5, -4, z + 24], [5, -4, z + 24], [-5, 4, z + 24], [5, 4, z + 24]], 0.6, "hi"));
  return o.join("");
}

const umX = pr([1, 0, 0]), zero = pr([0, 0, 0]);
const UX = umX[0] - zero[0], UY = umX[1] - zero[1];
const tr = (x) => `translate(${f(UX * x)} ${f(UY * x)})`;
const corpo = [
  balcao(),
  celular(PARADAS[0]), maquininha(PARADAS[1]), conversa(PARADAS[2]), prateleira(PARADAS[3]),
  `<g data-part="pontos">${pontos([-7, 0, 7].map((dx) => [PARADAS[2] + dx, FY, 38]), 1.1, "hi")}</g>`,
  esteira(),
  `<g data-part="sacola" transform="${tr(PARADAS[0])}">${sacola()}</g>`,
];
const svg = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Como comprar na Lojas Ideal: uma sacola laranja passa por uma esteira no balcão da loja e para em quatro estações: o celular onde você monta a sacola, a maquininha e a placa do Pix onde você paga, o balão de conversa do WhatsApp onde você confirma e a prateleira onde você retira.">${corpo.join("")}</svg>`;

const css = `
.ideal-fig{--a-card:#fffaf5;--a-paper:#fffaf5;--a-top:#ffffff;--a-s0:#e9d6c4;--a-s1:#f0e2d4;--a-s2:#f6ece2;--a-s3:#fbf5ee;--a-hi:#3a281e;--a-mid:#9b8573;--a-lo:#c9b6a5;--a-faint:#e4d5c7;--a-dot:#5a4334;--a-halo:#a0582a;--a-text:#6e5d51;--a-strong:#211712;margin:22px 0 0}
html[data-tema="escuro"] .ideal-fig{--a-card:#1c1410;--a-paper:#1c1410;--a-top:#2c2018;--a-s0:#120c09;--a-s1:#17100c;--a-s2:#1d1510;--a-s3:#231912;--a-hi:#f1e4d8;--a-mid:#8b7565;--a-lo:#5b4a3e;--a-faint:#3a2d24;--a-dot:#e9d9cb;--a-halo:#000;--a-text:#c9b6a5;--a-strong:#fff2e6}
.ideal-fig .iso-plate{position:relative;max-width:820px;margin:0 auto;background:var(--a-card);border-radius:18px;box-shadow:0 8px 20px rgba(60,20,0,.07);padding:34px 14px 30px}
.ideal-fig .iso-svg{display:block;width:100%;height:auto;overflow:visible}
.ideal-fig .iso-svg path,.ideal-fig .iso-svg circle{vector-effect:non-scaling-stroke}
.ideal-fig .iso-fill{fill:var(--a-paper)}
.ideal-fig .iso-shade[data-shade="0"]{fill:var(--a-s0)}.ideal-fig .iso-shade[data-shade="1"]{fill:var(--a-s1)}.ideal-fig .iso-shade[data-shade="2"]{fill:var(--a-s2)}.ideal-fig .iso-shade[data-shade="3"]{fill:var(--a-s3)}
.ideal-fig .iso-top{fill:var(--a-top)}
.ideal-fig .iso-crease{fill:none;stroke:var(--a-faint);stroke-width:.6px;stroke-linejoin:round}
.ideal-fig .iso-outline{fill:none;stroke-width:.75px;stroke-linejoin:round}
.ideal-fig .iso-outline[data-tone="hi"]{stroke:var(--a-hi)}.ideal-fig .iso-outline[data-tone="mid"]{stroke:var(--a-mid)}.ideal-fig .iso-outline[data-tone="lo"]{stroke:var(--a-lo)}
.ideal-fig .iso-line{fill:none;stroke-width:.6px;stroke-linecap:round;stroke-linejoin:round}
.ideal-fig .iso-line[data-tone="hi"]{stroke:var(--a-hi)}.ideal-fig .iso-line[data-tone="mid"]{stroke:var(--a-mid)}.ideal-fig .iso-line[data-tone="lo"]{stroke:var(--a-lo)}.ideal-fig .iso-line[data-tone="faint"]{stroke:var(--a-faint)}
.ideal-fig .iso-dots{fill:var(--a-dot)}.ideal-fig .iso-dots[data-tone="hi"]{fill:var(--a-hi)}
.ideal-fig .iso-halo{fill:var(--a-halo);opacity:.16;filter:blur(5px)}
.ideal-fig [data-part="sacola"] .iso-top{fill:#FFB04A}
.ideal-fig [data-part="sacola"] .iso-shade[data-shade="0"]{fill:#C94F08}.ideal-fig [data-part="sacola"] .iso-shade[data-shade="1"]{fill:#E4580F}
.ideal-fig [data-part="sacola"] .iso-shade[data-shade="2"]{fill:#F26A1B}.ideal-fig [data-part="sacola"] .iso-shade[data-shade="3"]{fill:#FF8E24}
.ideal-fig [data-part="sacola"] .iso-fill{fill:#F26A1B}
.ideal-fig [data-part="sacola"] .iso-outline,.ideal-fig [data-part="sacola"] .iso-crease{stroke:#8a3505}
.ideal-fig .alca{stroke:#8a3505;stroke-width:1.2px}
.ideal-fig [data-marco].ativo{stroke:#E4380F;stroke-width:2.2px}
.ideal-fig [data-part="pontos"]{opacity:.2;transition:opacity .35s}
.ideal-fig [data-part="pontos"].ativo{opacity:1}
.ideal-fig .canto{position:absolute;font:600 .78rem/1 var(--corpo,system-ui);color:var(--a-text);letter-spacing:.01em}
.ideal-fig .canto[data-c="fig"]{left:16px;top:14px}.ideal-fig .canto[data-c="titulo"]{right:16px;top:14px;color:var(--a-strong)}
.ideal-fig .canto[data-c="dica"]{left:16px;bottom:12px}.ideal-fig .canto[data-c="leitura"]{right:16px;bottom:12px;color:#C94F08;font-weight:800}
html[data-tema="escuro"] .ideal-fig .canto[data-c="leitura"]{color:#FFB21E}
.ideal-fig .iso-stage{cursor:pointer;border-radius:10px}.ideal-fig .iso-stage:focus-visible{outline:2px solid #C94F08;outline-offset:4px}
.passos li.ativo{box-shadow:0 0 0 2px #F26A1B,0 8px 20px rgba(60,20,0,.1)}
@media (max-width:720px){.ideal-fig{margin-top:12px}.ideal-fig .iso-plate{padding:28px 4px 26px}.ideal-fig .canto[data-c="dica"]{display:none}}
`;
const html = `<style>${css}</style><figure class="ideal-fig" style="margin-left:0;margin-right:0"><div class="iso-plate"><span class="canto" data-c="fig" data-fig>Passo 1 de 4</span><span class="canto" data-c="titulo">O caminho da sua sacola</span><div class="iso-stage" tabindex="0" role="slider" aria-label="Como comprar: use as setas para ir de um passo a outro" aria-valuemin="1" aria-valuemax="4" aria-valuenow="1" aria-valuetext="${NOMES[0]}" data-paradas="${PARADAS.join(",")}" data-ux="${f(UX)}" data-uy="${f(UY)}" data-nomes="${NOMES.join("|")}">${svg}</div><span class="canto" data-c="dica">Toque num passo para levar a sacola</span><span class="canto" data-c="leitura" data-leitura>${NOMES[0]}</span></div></figure>`;
mkdirSync(join(SITE, "js/anatomia"), { recursive: true });
writeFileSync(join(SITE, "js/anatomia/figura.html"), html);
console.log("figura.html", Buffer.byteLength(html), "bytes");
