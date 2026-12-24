// خطوط الحيطان الموحّدة لكل طابق: [{o, at, a, b, full, ext, side}] — ext حائط خارجي (24 سم)، والداخلي 12 سم، side جهة الغرفة
const WT = { ext: 0.24, int: 0.12 };
function wallLines(F) {
  const M = {}; const add = (o, at, a, b, full, sd) => { const k = o + at.toFixed(2); (M[k] = M[k] || { o, at, s: [] }).s.push([a, b, full, sd]); };
  for (const r of F.rooms) { const full = !OPEN.has(r.t); if (!full && r.t !== 'terrace' && r.t !== 'balcony') continue; add('h', r.y, r.x, r.x + r.w, full, 1); add('h', r.y + r.h, r.x, r.x + r.w, full, -1); add('v', r.x, r.y, r.y + r.h, full, 1); add('v', r.x + r.w, r.y, r.y + r.h, full, -1); }
  const out = [];
  for (const k in M) { const { o, at, s } = M[k], pts = [...new Set(s.flatMap(q => [+q[0].toFixed(3), +q[1].toFixed(3)]))].sort((a, b) => a - b); let cur = null;
    for (let i = 0; i < pts.length - 1; i++) { const m = (pts[i] + pts[i + 1]) / 2, c = s.filter(q => q[0] < m && q[1] > m); if (!c.length) { cur = null; continue; } const f = c.filter(q => q[2]), full = f.length > 0, ext = f.length === 1, side = ext ? f[0][3] : 0; if (cur && cur.full === full && cur.ext === ext && cur.side === side) cur.b = pts[i + 1]; else out.push(cur = { o, at, a: pts[i], b: pts[i + 1], full, ext, side }); } }
  return out;
}
// الأعمدة والجسور: عمود بكل ركن للبناء، والباقي على تقاطع الحيطان بمسافات معقولة، وما يوگف بباب أو شباك
const COL_GAP = 2.6, BEAM_MAX = 8;
function structure(p) {
  if (p.st) return p.st; const roof = p.floors.map(F => F.rooms.filter(r => !OPEN.has(r.t))), inR = (fl, x, y) => roof[fl].some(r => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h), M = new Map();
  for (const r of roof[0]) for (const x of [r.x, r.x + r.w]) for (const y of [r.y, r.y + r.h]) M.set(x.toFixed(2) + ',' + y.toFixed(2), { x, y });
  const lines = p.floors.map(wallLines), on = (L, q) => L.some(w => w.full && (w.o === 'h' ? Math.abs(w.at - q.y) < 0.03 && q.x > w.a - 0.03 && q.x < w.b + 0.03 : Math.abs(w.at - q.x) < 0.03 && q.y > w.a - 0.03 && q.y < w.b + 0.03));
  const busy = q => p.floors.some(F => [...F.doors, ...F.wins].some(d => d.o === 'h' ? Math.abs(d.at - q.y) < 0.05 && Math.abs(d.c - q.x) < d.w / 2 + 0.1 : Math.abs(d.at - q.x) < 0.05 && Math.abs(d.c - q.y) < d.w / 2 + 0.1));
  // فوگ لازم يوگف بحائط، أو يكون المكان سطح مفتوح
  const C = [...M.values()].filter(q => !busy(q) && lines.every((L, fl) => on(L, q) || !inR(fl, q.x, q.y))); for (const q of C) q.n = [[1, 1], [1, -1], [-1, 1], [-1, -1]].filter(([a, b]) => inR(0, q.x + a * 0.05, q.y + b * 0.05)).length;
  const cols = [], far = q => Math.min(99, ...cols.map(c => Math.hypot(c.x - q.x, c.y - q.y)));
  for (const n of [1, 3]) for (const q of C) if (q.n === n && far(q) > (n === 1 ? 0.6 : 1.6)) cols.push(q);
  for (;;) { let b = null, bd = COL_GAP; for (const q of C) { const d = far(q); if (d > bd) { bd = d; b = q; } } if (!b) break; cols.push(b); }
  const beams = p.floors.map((_, fl) => { const B = []; for (const [k, j] of [['y', 'x'], ['x', 'y']]) { const G = {}; cols.forEach(c => (G[c[k].toFixed(2)] = G[c[k].toFixed(2)] || []).push(c)); for (const g of Object.values(G)) { g.sort((a, b) => a[j] - b[j]); for (let i = 0; i < g.length - 1; i++) { const a = g[i], b = g[i + 1], l = b[j] - a[j], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (l > 0.7 && l < BEAM_MAX && [[0.1, 0.1], [-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1]].some(([u, v]) => inR(fl, mx + u, my + v))) B.push({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, l }); } } } return B; });
  return p.st = { cols, beams };
}
// ---------- الكميات ----------
// كونكريت: سقف 20 سم، جسر 25×30 تحت السقف، عمود 25×40، قاعدة لكل عمود حسب الطوابق، رباط أرضي 25×40، صبة أرضية 10 سم
// كيلو الحديد لكل متر مكعب حسب مكانه، والسمنت 350 كيلو للمتر
const RATE = { slab: 0.2, beam: 0.075, col: 0.1, foot: [[1.2, 0.4], [1.5, 0.45], [1.8, 0.5]], tie: 0.1, ground: 0.1, stair: 2, kg: { slab: 90, beam: 160, col: 180, foot: 85, tie: 110, ground: 0, stair: 100 }, cemC: 350, cemP: 6, sandC: 0.5, gravel: 0.8 };
// المادة: عدد القطع للمتر المربع [خارجي، داخلي]، السمنت كيلو، الرمل م³، أيام [أسطة، عامل] للمتر المربع
const MASON = {
  brick: { n: 'طابوق', ext: ['bricks', 101], int: ['bricks', 50], cem: [18, 9], sand: [0.067, 0.034], work: [[0.11, 0.22], [0.055, 0.11]] },
  block: { n: 'بلوك', ext: ['blockB', 12.5], int: ['blockS', 12.5], cem: [6, 4], sand: [0.02, 0.013], work: [[0.07, 0.1], [0.06, 0.08]] },
  thermo: { n: 'ثرمستون', ext: ['thermo', 6.7], int: ['thermo', 6.7], cem: [4, 3], sand: [0.004, 0.003], work: [[0.06, 0.07], [0.05, 0.06]] },
};
function quantities(p, mat = 'brick') {
  const S = structure(p), m = MASON[mat], N = p.floors.length, raw = { bricks: 0, blockB: 0, blockS: 0, thermo: 0, cement: 0, sand: 0, kitchen: 1, tank: 1, steps: N * 18 }, vol = { slab: 0, beam: 0, col: 0, foot: 0, tie: 0, ground: 0, stair: N * RATE.stair };
  let doorA = 0, winA = 0, tiles = 0, built = 0, extA = 0, intA = 0, plaster = 0, face = 0; const sk = [0, 0], un = [0, 0];
  p.floors.forEach((F, fl) => {
    const op = { ext: 0, int: 0 }; for (const w of wallLines(F)) { const l = w.b - w.a; if (!w.full) { extA += l; continue; } w.ext ? extA += l * 3 : intA += l * 3; if (!fl) vol.tie += l * RATE.tie;
      let o = 0; for (const q of [...F.doors, ...F.wins]) if (q.o === w.o && Math.abs(q.at - w.at) < 0.02 && q.c > w.a && q.c < w.b) o += q.w * (q.r ? (WET.includes(q.r.t) ? 0.6 : 1.3) : q.kind === 'open' ? 2.5 : 2.15); w.ext ? op.ext += o : op.int += o;
      if (w.o === 'h' && w.ext && w.side > 0 && Math.abs(w.at - p.d.f) < 0.02) face += l * 3.2 - o; }
    extA -= op.ext; intA -= op.int;
    for (const q of F.doors) if (q.kind !== 'open') doorA += q.w * 2.1; for (const q of F.wins) winA += q.w * (WET.includes(q.r.t) ? 0.6 : 1.3);
    const A = F.rooms.filter(r => !OPEN.has(r.t)).reduce((s, r) => s + r.w * r.h, 0), bal = F.rooms.filter(r => r.t === 'balcony').reduce((s, r) => s + r.w * r.h, 0); built += A; vol.slab += (A + bal) * RATE.slab; if (!fl) vol.ground = A * RATE.ground; plaster += A; tiles += A * 0.9; F.rooms.filter(r => WET.includes(r.t)).forEach(r => { tiles += (r.w + r.h) * 2 * 2.4; });
    vol.beam += S.beams[fl].reduce((s, b) => s + b.l, 0) * RATE.beam; vol.col += S.cols.filter(c => F.rooms.some(r => !OPEN.has(r.t) && c.x > r.x - 0.05 && c.x < r.x + r.w + 0.05 && c.y > r.y - 0.05 && c.y < r.y + r.h + 0.05)).length * RATE.col * 3.2;
  });
  const fs = RATE.foot[N - 1]; vol.foot = S.cols.length * fs[0] * fs[0] * fs[1];
  const conc = Object.values(vol).reduce((a, b) => a + b, 0), top = p.floors[N - 1].rooms.filter(q => !OPEN.has(q.t)).reduce((a, q) => a + q.w * q.h, 0), baths = p.floors.flatMap(f => f.rooms).filter(q => ['bath', 'wc', 'mbath'].includes(q.t)).length;
  plaster += extA + intA * 2; let cem = conc * RATE.cemC + plaster * RATE.cemP; raw.sand = conc * RATE.sandC + plaster * 0.02;
  [[extA, m.ext], [intA, m.int]].forEach(([A, [k, n]], i) => { raw[k] += A * n / 1000; cem += A * m.cem[i]; raw.sand += A * m.sand[i]; sk[0] += A * m.work[i][0]; un[0] += A * m.work[i][1]; });
  sk[0] += conc * WORK.conc[0]; un[0] += conc * WORK.conc[1];
  [[plaster, WORK.plaster], [tiles, WORK.tile], [built, WORK.elec], [baths, WORK.bath], [face, WORK.face]].forEach(([q, w]) => { sk[1] += q * w[0]; un[1] += q * w[1]; });
  Object.assign(raw, { steel: Object.keys(vol).reduce((s, k) => s + vol[k] * RATE.kg[k], 0) / 1000, cement: cem / 1000, gravel: conc * RATE.gravel, plaster, tiles, doorA, winA, baths, built, top, face, sk1: sk[0], un1: un[0], sk2: sk[1], un2: un[1], ept: p.floors.reduce((s, _, i) => s + elec(p, i).length, 0), ws: water(p).sup, wd: water(p).dr, mh: water(p).man.length });
  return { built, conc, vol, cols: S.cols.length, extA, intA, raw };
}
