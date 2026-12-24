// الكهرباء والماي والمجاري: نقاط مقترحة لكل غرفة، والمستخدم يحرّكها ويمسحها ويزيدها
// p.ep = { mv: {id:[dx,dy]}, del: {id:1}, add: [{id,t,fl,x,y}] }
const EPT = { L: ['ضوء', '#e0a100'], F: ['مروحة سقف', '#0b8f7a'], S: ['سويچ', '#1d56b3'], P: ['بلك', '#c94f1d'], A: ['تبريد', '#2f8fd6'], T: ['تلفزيون وإنترنت', '#7a3fc0'], H: ['سخان', '#b3261e'], X: ['ساحبة هوا', '#5b6472'], B: ['بورد الكهرباء', '#14284a'] };
const FXN = { sink: 'مغسلة المطبخ', shower: 'دوش أو بانيو', wc: 'مرافق', basin: 'مغسلة', washer: 'غسالة' };
function elec(p, fl) {
  if (p.el && p.el[fl]) return p.el[fl]; const F = p.floors[fl], out = [], ep = p.ep || {}, m = p.mir ? -1 : 1;
  const wallPts = r => { const P = [], g = 0.14, ops = [...F.doors, ...F.wins.filter(w => !WET.includes(r.t))].filter(q => touchR(r, q)); for (const [o, at, lo, hi, s] of [['h', r.y, r.x, r.x + r.w, 1], ['h', r.y + r.h, r.x, r.x + r.w, -1], ['v', r.x, r.y, r.y + r.h, 1], ['v', r.x + r.w, r.y, r.y + r.h, -1]]) for (let c = lo + 0.35; c < hi - 0.3; c += 0.25) { if (ops.some(q => q.o === o && Math.abs(q.at - at) < 0.02 && Math.abs(q.c - c) < q.w / 2 + 0.2)) continue; P.push(o === 'h' ? { x: c, y: at + s * g } : { x: at + s * g, y: c }); } return P; };
  for (const r of F.rooms) {
    if (['void', 'well', 'side'].includes(r.t)) continue; const n = {}, put = (t, x, y) => { n[t] = (n[t] || 0) + 1; out.push({ id: `${fl}:${r.key}:${t}${n[t]}`, t, x, y, r }); }, a = r.w * r.h, cx = r.x + r.w / 2, cy = r.y + r.h / 2, liv = LIVE.has(r.t) || r.t === 'hall', wet = WET.includes(r.t), out_ = ['garden', 'yard', 'terrace', 'balcony', 'garage'].includes(r.t);
    if (out_) { put('L', cx, r.t === 'garden' ? r.y + r.h - 0.3 : cy); if (['garage', 'yard', 'terrace'].includes(r.t)) { const q = wallPts(r)[0]; if (q) put('P', q.x, q.y); } continue; }
    const big = a > 18 && !wet, hz = r.w >= r.h; if (liv && r.t !== 'kitchen') put('F', cx, cy); if (liv && r.t !== 'kitchen' || big) { const d = (hz ? r.w : r.h) / 4; put('L', hz ? cx - d : cx, hz ? cy : cy - d); put('L', hz ? cx + d : cx, hz ? cy : cy + d); } else put('L', cx, cy);
    // السويچ يم مقبض الباب
    const D = F.doors.filter(q => touchR(r, q)).sort((q, z) => (q.kind === 'open') - (z.kind === 'open')).slice(0, r.t === 'hall' ? 2 : 1); for (const q of D) { const l = leaf(q), k = Math.sign(l.o - l.h), at = q.o === 'h', lo = at ? r.x : r.y, hi = lo + (at ? r.w : r.h), c = Math.max(lo + 0.15, Math.min(hi - 0.15, l.o + k * 0.2)), s = (at ? cy : cx) > q.at ? 0.14 : -0.14; put('S', at ? c : q.at + s, at ? q.at + s : c); }
    const want = [], cnt = { bed: 4, kids: 4, recep: 4, living: 4, hall: 4, kitchen: 5, dining: 2, office: 4, pray: 2, wash: 2, store: 1, corr: 1, lobby: 1 }[r.t] || 0;
    if (['recep', 'living', 'hall'].includes(r.t)) want.push('T'); if (['bed', 'kids', 'recep', 'living', 'hall', 'office', 'dining'].includes(r.t)) want.push('A'); if (['bath', 'mbath'].includes(r.t)) want.push('H'); if (wet && r.t !== 'wash' || r.t === 'kitchen') want.push('X'); for (let i = 0; i < cnt; i++) want.push('P');
    const W = wallPts(r), me = out.filter(q => q.r === r && q.t === 'S').map(q => [q.x, q.y]); for (const t of want) { let b = null, bd = -1; for (const q of W) { const d = me.length ? Math.min(...me.map(z => Math.hypot(z[0] - q.x, z[1] - q.y))) : 1; if (d > bd) { bd = d; b = q; } } if (!b || bd < 0.3) break; me.push([b.x, b.y]); put(t, b.x, b.y); }
  }
  if (!fl) { const q = F.doors.find(z => z.kind === 'main'); if (q) { const h = q.o === 'h', r = q.into, s = (h ? r.y + r.h / 2 : r.x + r.w / 2) > q.at ? 0.14 : -0.14, l = leaf(q), lo = h ? r.x : r.y, c = Math.max(lo + 0.3, Math.min(lo + (h ? r.w : r.h) - 0.3, l.h - Math.sign(l.o - l.h) * 0.45)); out.push({ id: '0:main:B1', t: 'B', x: h ? c : q.at + s, y: h ? q.at + s : c, r }); } }
  const L = out.filter(q => !(ep.del || {})[q.id]); for (const q of (ep.add || [])) if (q.fl === fl) L.push({ id: q.id, t: q.t, x: p.mir ? p.BW - q.x : q.x, y: q.y, own: 1 });
  for (const q of L) { const d = (ep.mv || {})[q.id]; if (d) { q.x += d[0] * m; q.y += d[1]; } q.x = Math.max(0.1, Math.min(p.W - 0.1, q.x)); q.y = Math.max(0.1, Math.min(p.D - 0.1, q.y)); }
  (p.el = p.el || [])[fl] = L; return L;
}
// الماي والمجاري: كل نقطة تنزل على أقرب نازل، والنوازل على خط رئيسي للشارع
function water(p) {
  if (p.wt) return p.wt; const fl = p.floors.map((F, i) => { const fx = furn(p, i).filter(q => q.fx).map(q => ({ t: q.fx, x: q.x + q.w / 2, y: q.y + q.h / 2 })); for (const q of fx) q.r = F.rooms.find(r => q.x > r.x && q.x < r.x + r.w && q.y > r.y && q.y < r.y + r.h); return { fx: fx.filter(q => q.r) }; });
  // نازل لكل غرفة رطبة، بالزاوية الأقرب لمنور أو فضوة، ونفس النازل للي فوگه
  const V = []; fl.forEach((L, i) => { const F = p.floors[i], op = F.rooms.filter(r => ['well', 'garden', 'yard', 'garage', 'side'].includes(r.t)); L.st = []; for (const r of new Set(L.fx.map(q => q.r))) { const C = [[r.x + 0.18, r.y + 0.18], [r.x + r.w - 0.18, r.y + 0.18], [r.x + 0.18, r.y + r.h - 0.18], [r.x + r.w - 0.18, r.y + r.h - 0.18]], ds = c => Math.min(99, ...op.map(o => Math.hypot(Math.max(o.x - c[0], 0, c[0] - o.x - o.w), Math.max(o.y - c[1], 0, c[1] - o.y - o.h)))) + (F.doors.some(q => touchR(r, q) && Math.hypot((q.o === 'h' ? q.c : q.at) - c[0], (q.o === 'h' ? q.at : q.c) - c[1]) < 0.7) ? 3 : 0);
    let s = V.find(v => v.x > r.x && v.x < r.x + r.w && v.y > r.y && v.y < r.y + r.h); if (!s) { C.sort((a, b) => ds(a) - ds(b)); s = { x: C[0][0], y: C[0][1], lo: i, n: V.length + 1 }; V.push(s); } L.st.push(s); L.fx.filter(q => q.r === r).forEach(q => q.s = s); } });
  const md = L => L.slice().sort((a, b) => a - b)[L.length >> 1], mx = V.length ? md(V.map(v => v.x)) : 0, top = V.length ? Math.max(...V.map(v => v.y)) : 0, man = []; for (const v of V.slice().sort((a, b) => b.y - a.y)) if (!man.length || man[man.length - 1].y - v.y > 1.5) man.push({ x: mx, y: v.y }); if (V.length) { if (man[man.length - 1].y > 1.4) man.push({ x: mx, y: 0.5 }); }
  const st = p.floors[p.floors.length - 1].rooms.find(r => r.t === 'stairs'), tank = st ? { x: st.x + st.w / 2, y: st.y + st.h - 1 } : V[0] ? { x: V[0].x, y: V[0].y } : null, N = p.floors.length;
  const l1 = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y); let sup = 0, dr = 0; for (const L of fl) for (const q of L.fx) { sup += l1(q, q.s) * (['wc'].includes(q.t) ? 1 : 2) + 1; dr += l1(q, q.s) + 0.5; }
  if (tank && V.length) { sup += p.D * 0.6 + N * 3.2 + 3; for (const v of V) sup += (l1(v, tank) * 0.7 + (N - v.lo) * 3.2) * 1.3; } for (const v of V) dr += Math.abs(v.x - mx) + (N - 1) * 3.2 * 0.7 + 1; dr += top + 1;
  return p.wt = { fl, V, mx, top, man, tank, sup, dr, pts: fl.reduce((s, L) => s + L.fx.length, 0) };
}
