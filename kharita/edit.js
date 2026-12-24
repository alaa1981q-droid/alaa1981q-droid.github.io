// التعديل الحر: الخارطة تصير غرف وأبواب وشبابيك مستقلة، وكل عملية ترجّع نسخة جديدة (أو null إذا ما تصير)
// free = { W, D, BW, sm, floors: [{ rooms: [{t,x,y,w,h,key,name,band..}], doors: [{o,at,c,w,kind,a,b,hf}], wins: [{o,at,c,w,a}] }] }
const SIZES = { bed: [4, 4], kids: [3.6, 4], hall: [5, 4.5], living: [4.5, 4], recep: [5, 4], kitchen: [4, 3.6], dining: [3.6, 3.4], office: [3, 3], pray: [3, 2.6], bath: [2.2, 1.9], wc: [1.6, 1.9], wash: [2, 1.8], store: [2, 1.8], corr: [1.2, 3], entry: [1.6, 3], stairs: [2.1, 4.1], garage: [3.3, 5.2], garden: [4, 3], yard: [4, 2], well: [1.6, 1.8], terrace: [4, 3], balcony: [4, 1.3] };
const SMIN = { stairs: [1.8, 3.6], bed: [2, 2], kids: [2, 2], recep: [2, 2], living: [2, 2], hall: [1.5, 1.5], kitchen: [1.7, 1.7], garage: [2.3, 4], void: [0, 0], garden: [0, 0], yard: [0, 0], side: [0, 0] };
const smin = r => SMIN[r.t] || [0.8, 0.8], EPS = 0.02;
const full = r => r && !OPEN.has(r.t);
function freeze(p) {
  const S = r2, by = (F, q, not) => F.rooms.find(r => r !== not && r.t !== 'void' && touches(r, q));
  return { W: p.W, D: p.D, BW: p.BW, sm: p.V.small ? 1 : 0, floors: p.floors.map(F => ({
    rooms: F.rooms.filter(r => r.w > 0.03 && r.h > 0.03).map((r, i) => ({ t: r.t, x: r.x, y: r.y, w: r.w, h: r.h, key: r.key || 'z' + i, name: r.name || '', ...(r.band ? { band: r.band } : {}), ...(r.ens ? { ens: 1 } : {}), ...(r.paved ? { paved: 1 } : {}) })),
    doors: F.doors.map(q => ({ o: q.o, at: q.at, c: q.c, w: S(q.w), kind: q.kind, a: q.into.key, b: (by(F, q, q.into) || {}).key || '' })),
    wins: F.wins.map(q => ({ o: q.o, at: q.at, c: q.c, w: S(q.w), a: q.r.key })) })) };
}
// هل الفتحة على حافة هالغرفة؟
function touches(r, q) { const h = q.o === 'h', lo = h ? r.x : r.y, hi = lo + (h ? r.w : r.h), p0 = h ? r.y : r.x, p1 = p0 + (h ? r.h : r.w); return (Math.abs(p0 - q.at) < EPS || Math.abs(p1 - q.at) < EPS) && q.c > lo - EPS && q.c < hi + EPS; }
function thaw(f, V) {
  const p = { W: f.W, D: f.D, BW: f.BW, free: 1, unused: 0, score: 0, V: { ...V, small: !!f.sm, adj: null, set: null, names: null } };
  p.floors = f.floors.map((F, fl) => { const rooms = F.rooms.map(r => ({ ...r })), K = Object.fromEntries(rooms.map(r => [r.key, r])); rooms.forEach(r => { if (r.t === 'hall' && fl) r.up = 1; });
    return { rooms, doors: F.doors.filter(q => K[q.a]).map((q, i) => ({ ...q, i, into: K[q.a] })), wins: F.wins.filter(q => K[q.a]).map((q, i) => ({ ...q, i, r: K[q.a] })) }; });
  const m = p.floors[0].doors.find(q => q.kind === 'main' && q.o === 'h' && q.into.y + q.into.h / 2 > q.at), ys = p.floors[0].rooms.filter(full).map(r => r.y);
  p.d = { f: m ? m.at : ys.length ? Math.min(...ys) : 1, b: 0 }; return p;
}
const cloneF = f => ({ ...f, floors: f.floors.map(F => ({ rooms: F.rooms.map(r => ({ ...r })), doors: F.doors.map(q => ({ ...q })), wins: F.wins.map(q => ({ ...q })) })) });
const over = (a, b) => a.x < b.x + b.w - EPS && a.x + a.w > b.x + EPS && a.y < b.y + b.h - EPS && a.y + a.h > b.y + EPS;
// حائط الغرفة من جهة s: l يسار، r يمين، b گدام (الشارع)، t ورة. يرجّع كل الغرف اللي على نفس الحائط
function wallSet(F, key, s) {
  const r = F.rooms.find(q => q.key === key), h = s === 'b' || s === 't', A = h ? 'x' : 'y', L = h ? 'w' : 'h', B = h ? 'y' : 'x', M = h ? 'h' : 'w', up = s === 'r' || s === 't', at = r[B] + (up ? r[M] : 0);
  const neg = new Set(up ? [r] : []), pos = new Set(up ? [] : [r]), hitL = (a, b) => Math.min(a[A] + a[L], b[A] + b[L]) - Math.max(a[A], b[A]) > EPS;
  for (let ch = true; ch;) { ch = false; for (const q of F.rooms) { if (!neg.has(q) && Math.abs(q[B] + q[M] - at) < EPS && [...pos].some(z => hitL(q, z))) { neg.add(q); ch = true; } if (!pos.has(q) && Math.abs(q[B] - at) < EPS && [...neg].some(z => hitL(q, z))) { pos.add(q); ch = true; } } }
  return { h, at, neg, pos, A, L, B, M, hitL };
}
function wallRange(f, F, S) {
  let lo = 0, hi = S.h ? f.D : f.W; const { neg, pos, B, M, hitL, at, h } = S, mi = q => smin(q)[h ? 1 : 0];
  for (const q of neg) lo = Math.max(lo, Math.min(at, q[B] + mi(q))); for (const q of pos) hi = Math.min(hi, Math.max(at, q[B] + q[M] - mi(q)));
  for (const k of F.rooms) { if (neg.has(k) || pos.has(k)) continue; for (const q of neg) if (hitL(q, k) && k[B] > at - EPS) hi = Math.min(hi, k[B]); for (const q of pos) if (hitL(q, k) && k[B] + k[M] < at + EPS) lo = Math.max(lo, k[B] + k[M]); }
  return [lo, hi];
}
const snapTo = (v, L, d = 0.13) => { let b = Math.round(v * 20) / 20, m = d; for (const q of L) if (Math.abs(q - v) < m) { m = Math.abs(q - v); b = q; } return b; };
// يحرّك حائط لمكان جديد. الدرج يتحرك بكل الطوابق سوا
function moveWall(f0, fl, key, s, to, exact) {
  const f = cloneF(f0), r = f.floors[fl].rooms.find(q => q.key === key); if (!r) return null;
  const S0 = wallSet(f.floors[fl], key, s), st = [...S0.neg, ...S0.pos].find(q => q.t === 'stairs'), J = [];
  if (st) { const side = S0.neg.has(st) ? (S0.h ? 't' : 'r') : (S0.h ? 'b' : 'l'); f.floors.forEach((F, i) => { const q = F.rooms.find(z => z.t === 'stairs' && (z === st || over(z, st))); if (q) J.push([F, wallSet(F, q.key, side)]); }); } else J.push([f.floors[fl], S0]);
  let lo = -1e9, hi = 1e9; for (const [F, S] of J) { const [a, b] = wallRange(f, F, S); lo = Math.max(lo, a); hi = Math.min(hi, b); } if (hi < lo) return null;
  if (!exact) to = snapTo(to, f.floors.flatMap(F => F.rooms.flatMap(q => S0.neg.has(q) || S0.pos.has(q) ? [] : [q[S0.B], q[S0.B] + q[S0.M]])).concat(S0.h ? [0, f.D] : [0, f.W])); to = Math.max(lo, Math.min(hi, to)); if (Math.abs(to - S0.at) < 0.004) return f0;
  for (const [F, S] of J) {
    const K = new Set([...S.neg, ...S.pos].map(q => q.key)), o = S.h ? 'h' : 'v'; for (const q of [...F.doors, ...F.wins]) if (q.o === o && Math.abs(q.at - S.at) < EPS && (K.has(q.a) || K.has(q.b))) q.at = to;
    for (const q of S.neg) q[S.M] = to - q[S.B]; for (const q of S.pos) { q[S.M] += q[S.B] - to; q[S.B] = to; }
    F.rooms = F.rooms.filter(q => q.w > 0.03 && q.h > 0.03);
  }
  f.floors.forEach(refit); return f;
}
// مدى الفتحة على حائط غرفة a (وإذا بين غرفتين: الحائط المشترك)
function span(F, q) {
  const A = F.rooms.find(r => r.key === q.a); if (!A) return null; const h = q.o === 'h', p0 = h ? A.y : A.x, p1 = p0 + (h ? A.h : A.w); if (Math.abs(p0 - q.at) > EPS && Math.abs(p1 - q.at) > EPS) return null;
  const B = q.b && F.rooms.find(r => r.key === q.b), e = B && edge(A, B); if (e && e.o === q.o && Math.abs(e.at - q.at) < EPS) return [e.a, e.b];
  if (q.b && q.kind !== 'main') return null; return h ? [A.x, A.x + A.w] : [A.y, A.y + A.h];
}
// أقرب مكان فاضي للفتحة على الحائط
function freeSlot(F, q, lo, hi, w, c, skip) {
  const m = Math.min(0.1, (hi - lo - w) / 2); if (m < 0) return null; const a = lo + m + w / 2, b = hi - m - w / 2, L = [...F.doors, ...F.wins].filter(z => z !== skip && z.o === q.o && Math.abs(z.at - q.at) < EPS).map(z => [z.c - z.w / 2 - w / 2 - 0.08, z.c + z.w / 2 + w / 2 + 0.08]);
  const ok = v => v >= a - 1e-6 && v <= b + 1e-6 && !L.some(z => v > z[0] + 1e-6 && v < z[1] - 1e-6), C = [Math.max(a, Math.min(b, c)), a, b, ...L.flat()].filter(ok).sort((x, y) => Math.abs(x - c) - Math.abs(y - c)); return C.length ? C[0] : null;
}
function refit(F) {
  for (const L of ['doors', 'wins']) { const old = F[L]; F[L] = []; for (const q of old) {
    const s = span(F, q); if (!s) continue; let w = Math.min(q.w, s[1] - s[0] - 0.1); if (w < 0.4) continue; const c = freeSlot(F, q, s[0], s[1], w, q.c); if (c === null) continue; q.w = w; q.c = c; F[L].push(q); link2(F, q); } }
  F.wins = F.wins.filter(q => !across(F, q)); // شباك صار على غرفة ثانية ما ينفع
}
const across = (F, q) => F.rooms.find(r => r.key !== q.a && full(r) && touches(r, q) && inSpan(r, q)), inSpan = (r, q) => { const lo = q.o === 'h' ? r.x : r.y, hi = lo + (q.o === 'h' ? r.w : r.h); return q.c > lo + EPS && q.c < hi - EPS; };
function link2(F, q) { if (q.kind === undefined) return; const b = F.rooms.find(r => r.key !== q.a && r.t !== 'void' && touches(r, q) && inSpan(r, q)); q.b = b ? b.key : ''; }
const inLot = (f, r) => r.x > -EPS && r.y > -EPS && r.x + r.w < f.W + EPS && r.y + r.h < f.D + EPS;
// يحرّك غرفة كاملة، وتلزگ بالحيطان القريبة
function moveRoom(f0, fl, key, x, y) {
  const f = cloneF(f0), r = f.floors[fl].rooms.find(q => q.key === key), O = f.floors[fl].rooms.filter(q => q !== r), X = [0, f.W, ...O.flatMap(q => [q.x, q.x + q.w])], Y = [0, f.D, ...O.flatMap(q => [q.y, q.y + q.h])];
  const best = (v, len, L) => { const a = snapTo(v, L, 0.2), b = snapTo(v + len, L, 0.2) - len; return L.includes(a) ? a : L.some(q => Math.abs(q - b - len) < 1e-9) ? b : a; };
  const nx = Math.max(0, Math.min(f.W - r.w, best(x, r.w, X))), ny = Math.max(0, Math.min(f.D - r.h, best(y, r.h, Y))), dx = nx - r.x, dy = ny - r.y; if (Math.abs(dx) + Math.abs(dy) < 0.004) return f0;
  const T = r.t === 'stairs' ? f.floors.map(F => [F, F.rooms.find(q => q.t === 'stairs' && over(q, r))]).filter(z => z[1]) : [[f.floors[fl], r]];
  for (const [F, q] of T) {
    q.x += dx; q.y += dy; const bad = F.rooms.filter(z => z !== q && over(z, q)); if (bad.some(z => z.t !== 'void') || !inLot(f, q)) return null; F.rooms = F.rooms.filter(z => !bad.includes(z)); if (q.t !== 'stairs') q.band = q.y + q.h / 2 < f.D / 2 ? 'A' : 'C';
    for (const L of [F.doors, F.wins]) for (const z of L) if (z.a === q.key) { if (z.o === 'h') { z.at += dy; z.c += dx; } else { z.at += dx; z.c += dy; } if (z.b !== undefined) link2(F, z); } refit(F); if (!F.doors.some(z => z.a === q.key || z.b === q.key)) autoDoor(F, q.key); if (!F.wins.some(z => z.a === q.key)) autoWin(f, F, q.key);
  }
  return f;
}
const newKey = F => { let n = 1; while (F.rooms.some(r => r.key === 'n' + n)) n++; return 'n' + n; };
function roomName(F, t) { const n = NAMES[t], c = F.rooms.filter(r => r.t === t).length; return t === 'bed' ? (c ? 'نوم ' + (c + 1) : 'غرفة نوم') : c && LIVE.has(t) ? n + ' ' + (c + 1) : n; }
// غرفة جديدة بأول مكان فارغ، ويفضّل اللي يم غيرها
function addRoom(f0, fl, t) {
  const f = cloneF(f0), fls = t === 'stairs' ? f.floors : [f.floors[fl]]; if (t === 'stairs' && f.floors[fl].rooms.some(r => r.t === 'stairs')) return null; const O = fls.flatMap(F => F.rooms.filter(r => r.t !== 'void')), below = fl && t !== 'stairs' ? f.floors[fl - 1].rooms.filter(full) : null, mn = smin({ t });
  for (const [k, turn] of [[1, 0], [1, 1], [0.85, 0], [0.85, 1], [0.7, 0], [0.7, 1], [0.55, 0], [0.55, 1]]) {
    let [w, h] = SIZES[t]; if (turn) { if (t === 'stairs' || t === 'garage') continue; [w, h] = [h, w]; } w = Math.max(mn[0], r2(w * k)); h = Math.max(mn[1], r2(h * k)); if (w > f.W || h > f.D) { w = Math.min(w, f.W); h = Math.min(h, f.D); }
    const X = new Set([0, f.W - w]), Y = new Set([0, f.D - h]); for (const r of [...O, ...(below || [])]) { X.add(r.x); X.add(r.x + r.w); X.add(r.x - w); X.add(r.x + r.w - w); Y.add(r.y); Y.add(r.y + r.h); Y.add(r.y - h); Y.add(r.y + r.h - h); }
    let b = null, bs = -1e9; for (const x of X) for (const y of Y) { const r = { x, y, w, h }; if (!inLot(f, r) || O.some(q => over(q, r))) continue;
      const touch = O.reduce((s, q) => { const e = edge(q, r); return s + (e ? Math.min(e.len, 4) * (WALK.has(q.t) ? 2 : 1) : 0); }, 0), sup = below ? below.reduce((s, q) => s + Math.max(0, Math.min(q.x + q.w, x + w) - Math.max(q.x, x)) * Math.max(0, Math.min(q.y + q.h, y + h) - Math.max(q.y, y)), 0) / (w * h) : 1, outd = t === 'garage' || t === 'garden' ? -y * 3 : t === 'yard' ? y * 3 : 0;
      const s = touch + sup * 12 + outd - y * 0.05 - x * 0.01; if (s > bs) { bs = s; b = r; } }
    if (!b) continue; let key = ''; for (const F of fls) { F.rooms = F.rooms.filter(q => q.t !== 'void' || !over(q, b)); const q = { t, ...b, key: newKey(F), name: roomName(F, t) }; if (t !== 'stairs') q.band = b.y + b.h / 2 < f.D / 2 ? 'A' : 'C'; F.rooms.push(q); if (F === f.floors[fl]) key = q.key; if (t === 'stairs') stairDoor(F, q); else { autoDoor(F, q.key); autoWin(f, F, q.key); } }
    return { f, key };
  }
  return null;
}
function stairDoor(F, r) { for (const s of ['r', 'l']) { const at = s === 'r' ? r.x + r.w : r.x, n = F.rooms.find(q => q !== r && full(q) && Math.abs((s === 'r' ? q.x : q.x + q.w) - at) < EPS && q.y < r.y + 0.9 && q.y + q.h > r.y + 0.1); if (n) { const lo = Math.max(r.y, n.y), hi = Math.min(r.y + 1, n.y + n.h); if (hi - lo > 0.75) { F.doors.push({ o: 'v', at, c: (lo + hi) / 2, w: r2(hi - lo - 0.1), kind: 'open', a: r.key, b: n.key }); return true; } } }
  const n = F.rooms.find(q => q !== r && full(q) && Math.abs(q.y + q.h - r.y) < EPS && Math.min(q.x + q.w, r.x + r.w) - Math.max(q.x, r.x) > 1); if (!n) return false; const lo = Math.max(r.x, n.x), hi = Math.min(r.x + r.w, n.x + n.w); F.doors.push({ o: 'h', at: r.y, c: (lo + hi) / 2, w: r2(Math.min(1.2, hi - lo - 0.1)), kind: 'open', a: r.key, b: n.key }); return true; }
const KW = { bath: 0.75, wc: 0.75, store: 0.75, wash: 0.75, mbath: 0.75 };
function putOpen(F, q, lo, hi, w, c, L) { const s = freeSlot(F, q, lo, hi, w, c); if (s === null) return false; q.w = r2(w); q.c = s; F[L].push(q); if (L === 'doors') link2(F, q); return true; }
// باب جديد للغرفة: على الهول أو الممر إذا أكو، وإلا على أطول حائط مشترك
function autoDoor(F, key) {
  const r = F.rooms.find(q => q.key === key); if (r.t === 'stairs') return stairDoor(F, r); if (['garden', 'yard', 'side', 'garage', 'well', 'void'].includes(r.t)) return false; const used = new Set(F.doors.filter(q => q.a === key || q.b === key).flatMap(q => [q.a, q.b])), pass = WALK.has(r.t);
  const N = F.rooms.filter(q => q !== r && full(q) && q.t !== 'stairs').map(q => ({ q, e: edge(r, q) })).filter(z => z.e && z.e.len > 0.95).sort((a, b) => (used.has(a.q.key) - used.has(b.q.key)) || (WALK.has(b.q.t) - WALK.has(a.q.t)) || ((WET.includes(a.q.t) || a.q.t === 'store') - (WET.includes(b.q.t) || b.q.t === 'store')) || b.e.len - a.e.len);
  for (const { q, e } of N) { const op = pass && WALK.has(q.t), w = op ? Math.min(1.5, e.len - 0.2) : KW[r.t] || 0.9; if (putOpen(F, { o: e.o, at: e.at, kind: op ? 'open' : 'door', a: key }, e.a, e.b, Math.min(w, e.len - 0.15), e.a + 0.6, 'doors')) return true; }
  return false;
}
// حيطان الغرفة اللي على الهوا: مو على جار، ومو على غرفة ثانية
function outer(f, F, r) { const out = [];
  for (const [o, at, lo, hi, s] of [['h', r.y, r.x, r.x + r.w, -1], ['h', r.y + r.h, r.x, r.x + r.w, 1], ['v', r.x, r.y, r.y + r.h, -1], ['v', r.x + r.w, r.y, r.y + r.h, 1]]) {
    if ((o === 'v' && (at < 0.3 || at > f.W - 0.3)) || (o === 'h' && s > 0 && at > f.D - 0.3)) continue; let P = [[lo, hi]];
    for (const q of F.rooms) { if (q === r || !full(q)) continue; const p = o === 'h' ? (s < 0 ? q.y + q.h : q.y) : (s < 0 ? q.x + q.w : q.x), near = s < 0 ? at - p : p - at; if (near < -EPS || near > 0.5) continue; const a = o === 'h' ? q.x : q.y, b = a + (o === 'h' ? q.w : q.h); P = P.flatMap(z => [[z[0], Math.min(z[1], a)], [Math.max(z[0], b), z[1]]].filter(k => k[1] - k[0] > 0.7)); }
    for (const z of P) out.push({ o, at, lo: z[0], hi: z[1], s }); }
  return out.sort((a, b) => (b.o === 'h' && b.s < 0) - (a.o === 'h' && a.s < 0) || (b.hi - b.lo) - (a.hi - a.lo)); }
function autoWin(f, F, key) { const r = F.rooms.find(q => q.key === key), wet = WET.includes(r.t); if (!LIVE.has(r.t) && r.t !== 'hall' && !wet) return false; const have = F.wins.filter(q => q.a === key), L = outer(f, F, r).sort((a, b) => have.some(q => q.o === a.o && Math.abs(q.at - a.at) < EPS) - have.some(q => q.o === b.o && Math.abs(q.at - b.at) < EPS));
  for (const z of L) for (const w of [Math.min(wet ? 0.6 : 1.5, z.hi - z.lo - 0.3), 0.6]) if (w >= 0.4 && putOpen(F, { o: z.o, at: z.at, a: key }, z.lo, z.hi, w, (z.lo + z.hi) / 2, 'wins')) return true; return false; }
function mainDoor(f) { const F = f.floors[0]; if (F.doors.some(q => q.kind === 'main')) return false; const R = F.rooms.filter(r => full(r) && r.t !== 'stairs').sort((a, b) => (['entry', 'hall', 'corr'].includes(b.t) - ['entry', 'hall', 'corr'].includes(a.t)) || a.y - b.y); for (const r of R) for (const z of outer(f, F, r).filter(z => z.o === 'h' && z.s < 0)) if (putOpen(F, { o: 'h', at: z.at, kind: 'main', a: r.key }, z.lo, z.hi, Math.min(1.1, z.hi - z.lo - 0.2), (z.lo + z.hi) / 2, 'doors')) return true; return false; }
const act = (f0, fn) => { const f = cloneF(f0); return fn(f) === false ? null : f; };
const delRoom = (f0, fl, key) => act(f0, f => { const r = f.floors[fl].rooms.find(q => q.key === key); for (const F of r.t === 'stairs' ? f.floors : [f.floors[fl]]) { const K = F === f.floors[fl] ? key : (F.rooms.find(q => q.t === 'stairs' && over(q, r)) || {}).key; F.rooms = F.rooms.filter(q => q.key !== K); F.doors = F.doors.filter(q => q.a !== K && (q.b !== K || q.kind === 'main')); F.wins = F.wins.filter(q => q.a !== K); } });
// يقسم الغرفة نصين على الطول
const splitRoom = (f0, fl, key) => act(f0, f => { const F = f.floors[fl], r = F.rooms.find(q => q.key === key), v = r.w >= r.h, len = v ? r.w : r.h; if (len < 2.4 || r.t === 'stairs') return false; const a = Math.round(len / 2 * 20) / 20, n = { ...r, key: newKey(F), t: full(r) ? 'store' : r.t, name: full(r) ? roomName(F, 'store') : r.name }; delete n.ens; if (v) { n.x += a; n.w -= a; r.w = a; } else { n.y += a; n.h -= a; r.h = a; } F.rooms.push(n);
  for (const L of [F.doors, F.wins]) for (const q of L) for (const k of ['a', 'b']) if (q[k] === key && !(touches(r, q) && inSpan(r, q)) && touches(n, q)) q[k] = n.key; refit(F); if (full(n) && !F.doors.some(q => q.a === n.key || q.b === n.key)) autoDoor(F, n.key); if (full(r) && !F.doors.some(q => q.a === key || q.b === key)) autoDoor(F, key); });
const setKind = (f0, fl, key, t) => act(f0, f => { const F = f.floors[fl], r = F.rooms.find(q => q.key === key); if (r.t === 'stairs' || t === 'stairs') return false; r.t = t; r.name = ''; r.name = roomName({ rooms: F.rooms.filter(q => q !== r) }, t); delete r.ens; delete r.paved; if (!r.band) r.band = r.y + r.h / 2 < f.D / 2 ? 'A' : 'C'; if (OPEN.has(t)) F.wins = F.wins.filter(q => q.a !== key); refit(F); if (full(r)) { if (!F.doors.some(q => q.a === key || q.b === key)) autoDoor(F, key); if (!F.wins.some(q => q.a === key)) autoWin(f, F, key); } });
// الفتحات: k = doors أو wins، i رقمها
const delOpen = (f0, fl, k, i) => act(f0, f => { f.floors[fl][k].splice(i, 1); });
const sizeOpen = (f0, fl, k, i, d) => act(f0, f => { const F = f.floors[fl], q = F[k][i], s = k === 'wins' ? winSpan(f, F, q) : span(F, q), w = r2(q.w + d); if (!s || w < 0.4 || w > 6) return false; const c = freeSlot(F, q, s[0], s[1], w, q.c, q); if (c === null) return false; q.w = w; q.c = c; });
function winSpan(f, F, q) { const r = F.rooms.find(z => z.key === q.a), z = outer(f, F, r).find(z => z.o === q.o && Math.abs(z.at - q.at) < EPS && q.c > z.lo - EPS && q.c < z.hi + EPS); return z ? [z.lo, z.hi] : span(F, q); }
// الباب: أول يبدّل المفصلة، وبعدين يبدّل الجهة اللي ينفتح عليها
const flipOpen = (f0, fl, i) => act(f0, f => { const q = f.floors[fl].doors[i]; if (!q.hf) q.hf = 1; else { delete q.hf; const F = f.floors[fl], b = F.rooms.find(r => r.key === q.b); if (b && full(b) && q.kind === 'door') [q.a, q.b] = [q.b, q.a]; } });
// سحب باب أو شباك: يروح لأقرب حائط من الإصبع
function dragOpen(f0, fl, k, i, x, y) {
  return act(f0, f => { const F = f.floors[fl], q = F[k][i], C = [];
    if (k === 'wins') for (const r of F.rooms.filter(full)) for (const z of outer(f, F, r)) C.push({ o: z.o, at: z.at, lo: z.lo, hi: z.hi, a: r.key });
    else for (const r of F.rooms.filter(full)) { if (q.kind === 'main') { for (const z of outer(f, F, r)) C.push({ o: z.o, at: z.at, lo: z.lo, hi: z.hi, a: r.key }); continue; } for (const n of F.rooms) { if (n === r || n.t === 'void' || (full(n) && n.key < r.key)) continue; const e = edge(r, n); if (e && e.len > 0.6) C.push({ o: e.o, at: e.at, lo: e.a, hi: e.b, a: r.key, b: n.key }); } }
    const D = C.map(z => { const u = z.o === 'h' ? x : y, v = z.o === 'h' ? y : x, m = Math.max(z.lo, Math.min(z.hi, u)); return { z, u, d: Math.hypot(v - z.at, u - m) + (z.o === q.o && Math.abs(z.at - q.at) < EPS ? -0.25 : 0) }; }).sort((a, b) => a.d - b.d);
    for (const { z, u, d } of D) { if (d > 1.2) return false; const w = Math.min(q.w, z.hi - z.lo - 0.1); if (w < 0.4) continue; const c = freeSlot(F, z, z.lo, z.hi, w, Math.round(u * 20) / 20, q); if (c === null || Math.abs(c - u) > 1.2) continue; const keep = q.o === z.o && Math.abs(q.at - z.at) < EPS && k === 'doors' && (q.a === z.b || q.a === z.a) && (q.b === z.a || q.b === z.b); Object.assign(q, { o: z.o, at: z.at, c, w }); if (!keep) { q.a = z.a; if (k === 'doors') q.b = z.b || ''; } if (k === 'doors') { if (!keep && q.kind === 'open') { const n = F.rooms.find(r => r.key === q.b); if (!full(n)) q.kind = 'door'; } } return; } return false; });
}
function flipFree(f0) { return act(f0, f => { for (const F of f.floors) { for (const r of F.rooms) r.x = Math.max(0, f.W - r.x - r.w); for (const q of [...F.doors, ...F.wins]) if (q.o === 'h') { q.c = f.W - q.c; } else q.at = f.W - q.at; } }); }
// قياس صافي مكتوب بالضبط: يحرّك حائط اليمين/الورة، وإذا ما كفى يحرّك المقابل
function setSize(f0, fl, key, w, h) { let f = f0; for (const [v, D, a, b] of [[w, 'w', 'r', 'l'], [h, 'h', 't', 'b']]) { if (!v) continue; for (const s of [a, b]) { const r = f.floors[fl].rooms.find(q => q.key === key), d = v + SET.wall - r[D]; if (Math.abs(d) < 0.005) break; const P = D === 'w' ? r.x : r.y, n = moveWall(f, fl, key, s, s === a ? P + r[D] + d : P - d, 1); if (n) f = n; } } return f; }
// أرض فارغة، وإذا أكثر من طابق ينحط الدرج
function blank(W, D, n) { let f = { W, D, BW: W, sm: 0, floors: Array.from({ length: n }, () => ({ rooms: [], doors: [], wins: [] })) }; if (n > 1) { const y = Math.max(0, Math.min(D - 4.1, Math.round(D * 0.42 * 20) / 20)); for (const F of f.floors) F.rooms.push({ t: 'stairs', x: 0, y, w: 2.1, h: 4.1, key: 'n1', name: 'درج' }); } return f; }
