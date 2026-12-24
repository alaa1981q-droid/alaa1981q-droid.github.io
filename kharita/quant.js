// خطوط الحيطان الموحّدة لكل طابق: [{o, at, a, b, full}] — يستعملها المجسم والكميات
function wallLines(F) {
  const M = {}; const add = (o, at, a, b, full) => { const k = o + at.toFixed(2); (M[k] = M[k] || { o, at, s: [] }).s.push([a, b, full]); };
  for (const r of F.rooms) { const full = !OPEN.has(r.t); if (!full && r.t !== 'terrace' && r.t !== 'balcony') continue; add('h', r.y, r.x, r.x + r.w, full); add('h', r.y + r.h, r.x, r.x + r.w, full); add('v', r.x, r.y, r.y + r.h, full); add('v', r.x + r.w, r.y, r.y + r.h, full); }
  const out = [];
  for (const k in M) { const { o, at, s } = M[k], pts = [...new Set(s.flatMap(q => [+q[0].toFixed(3), +q[1].toFixed(3)]))].sort((a, b) => a - b); let cur = null;
    for (let i = 0; i < pts.length - 1; i++) { const m = (pts[i] + pts[i + 1]) / 2, c = s.filter(q => q[0] < m && q[1] > m); if (!c.length) { cur = null; continue; } const full = c.some(q => q[2]); if (cur && cur.full === full) cur.b = pts[i + 1]; else out.push(cur = { o, at, a: pts[i], b: pts[i + 1], full }); } }
  return out;
}
// كميات تقريبية. القواعد: حائط 24 سم، ارتفاع صافي 3 م، سقف 20 سم، أساس شريطي 80×40 سم
const RATE = { brickM3: 420, slab: 0.2, foot: 0.32, steel: 95, cemC: 350, cemB: 75, cemP: 6, sandC: 0.5, gravel: 0.8, sandB: 0.28 };
function quantities(p) {
  let doorA = 0, bricks = 0, roof = 0, wallLen0 = 0, doors = 0, wins = 0, winA = 0, plaster = 0, tiles = 0, built = 0; const wetA = [];
  p.floors.forEach((F, fl) => {
    let len = 0, par = 0, op = 0; for (const w of wallLines(F)) w.full ? len += w.b - w.a : par += w.b - w.a; if (!fl) wallLen0 = len;
    for (const q of F.doors) { op += q.w * (q.kind === 'open' ? 2.4 : 2.1); if (q.kind !== 'open') { doors++; doorA += q.w * 2.1; } } for (const q of F.wins) { const h = WET.includes(q.r.t) ? 0.6 : 1.2; wins++; winA += q.w * h; op += q.w * h; }
    const net = len * 3 - op; bricks += (net + par) * 0.24; plaster += net * 2; const A = F.rooms.filter(r => !OPEN.has(r.t)).reduce((s, r) => s + r.w * r.h, 0); built += A; roof += A; plaster += A; tiles += A * 0.9; F.rooms.filter(r => WET.includes(r.t)).forEach(r => { wetA.push(r); tiles += (r.w + r.h) * 2 * 2.4; });
  });
  const conc = roof * RATE.slab + wallLen0 * RATE.foot * 1 + built * 0.03, cem = conc * RATE.cemC + bricks * RATE.cemB + plaster * RATE.cemP, r = (n, k) => Math.round(n / k) * k;
  const baths = p.floors.flatMap(f => f.rooms).filter(q => ['bath', 'wc', 'mbath'].includes(q.t)).length, top = p.floors[p.floors.length - 1].rooms.filter(q => !OPEN.has(q.t)).reduce((a, q) => a + q.w * q.h, 0);
  const n = bricks * RATE.brickM3 / 1000, d = i => [n * WORK.brick[i] + conc * WORK.conc[i], plaster * WORK.plaster[i] + tiles * WORK.tile[i] + built * WORK.elec[i] + baths * WORK.bath[i]], [sk1, sk2] = d(0), [un1, un2] = d(1);
  return { built, raw: { sk1, sk2, un1, un2, doorA, steps: p.floors.length * 18, tank: 1, bricks: bricks * RATE.brickM3 / 1000, steel: conc * RATE.steel / 1000, cement: cem / 1000, sand: conc * RATE.sandC + bricks * RATE.sandB + plaster * 0.02, gravel: conc * RATE.gravel, plaster, tiles, doors, winA, baths, kitchen: 1, built, top }, items: [['الطابوق', r(bricks * RATE.brickM3, 500), 'طابوقة'], ['الخرسانة (الكونكريت)', r(conc, 1), 'م³'], ['الحديد', f1(conc * RATE.steel / 1000), 'طن'], ['السمنت', f1(cem / 1000), 'طن'], ['الرمل', r(conc * RATE.sandC + bricks * RATE.sandB + plaster * 0.02, 1), 'م³'], ['الحصو', r(conc * RATE.gravel, 1), 'م³'], ['اللبخ', r(plaster, 5), 'م²'], ['الكاشي والسيراميك', r(tiles, 5), 'م²'], ['الأبواب', doors, 'باب'], ['الشبابيك', wins, 'شباك'], ['الحمامات', p.floors.flatMap(f => f.rooms).filter(q => ['bath', 'wc', 'mbath'].includes(q.t)).length, '']] };
}

