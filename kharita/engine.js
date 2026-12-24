// محرّك الترتيب: x على عرض الشارع، y=0 عند الشارع ويزيد للعمق. كل القياسات بالمتر.
// إعدادات القياسات بمكان واحد (مثل ورقة «إعدادات» بالإكسل)
const SET = {
  wall: 0.2, stairW: 2.1, stairL: 4.1, maxBuildW: 13.4, garageW: 3.3,
  // أقل، مثالي، أكثر لكل شريط
  front: 1, frontGarden: 2.5, garage: 5.2, back: 1.2,
  // البيت الصغير (50 و75 متر): غرفة گدام، درج وحمام بالنص، غرفة ورة
  small: { maxW: 8.4, stairs: [1.8, 2.1], pass: [0.95, 1.1], room: [2.8, 3.6, 4.6], B: 4.1 },
  A: [3.2, 4.2, 5.0], B: [4.1, 4.4, 5.5], S: [1.7, 1.9, 2.1], C: [3.3, 4.0, 4.8],
};
const NAMES = { recep: 'استقبال', kitchen: 'مطبخ', hall: 'هول', uhall: 'صالة', entry: 'مدخل', lobby: 'موزّع', corr: 'ممر',
  stairs: 'درج', well: 'منور', bath: 'حمام', wc: 'مرافق', store: 'مخزن', wash: 'غسيل', dining: 'غرفة طعام', office: 'مكتب',
  terrace: 'سطح مفتوح', garage: 'كراج', garden: 'حديقة', yard: 'فضوة ورة', side: 'حديقة جانبية', bed: 'غرفة نوم',
  living: 'معيشة', kids: 'غرفة أطفال', pray: 'مصلّى', mbath: 'حمام الرئيسية', balcony: 'بلكونة' };
const OPEN = new Set(['well', 'garage', 'garden', 'yard', 'side', 'terrace', 'void', 'balcony']);
const WALK = new Set(['hall', 'lobby', 'corr', 'entry']);
const LIVE = new Set(['bed', 'recep', 'kitchen', 'dining', 'office', 'living', 'kids', 'pray']);
const WET = ['bath', 'wc', 'wash', 'mbath'];
// شنو يصير بكل غرفة لما المستخدم يبدّلها
const KINDS = { 0: ['recep', 'kitchen', 'bed', 'kids', 'living', 'dining', 'office', 'pray', 'store'], 1: ['bed', 'kids', 'living', 'office', 'pray', 'kitchen', 'dining', 'store', 'terrace'] };
const r2 = n => Math.round(n * 100) / 100;

function depths(D, m, inp, hallBias) {
  const f0 = inp.garage ? SET.garage : inp.garden ? SET.frontGarden : SET.front, ns = Math.max(m, 1);
  for (const b0 of [SET.back, 0]) {
    const v = { A: SET.A[0], B: SET.B[0], S: SET.S[0], C: SET.C[0] }, n = { A: 1, B: 1, S: ns, C: m };
    let left = D - f0 - b0 - Object.keys(v).reduce((s, k) => s + v[k] * n[k], 0);
    if (left < -1e-6) continue;
    const grow = (keys, lvl) => {
      const need = keys.reduce((s, k) => s + Math.max(0, SET[k][lvl] - v[k]) * n[k], 0); if (need <= 0) return;
      const q = Math.min(1, left / need);
      for (const k of keys) { const d = Math.max(0, SET[k][lvl] - v[k]) * q; v[k] += d; left -= d * n[k]; }
    };
    if (hallBias) grow(['B'], 2);
    grow(['A', 'B', 'S', 'C'], 1); grow(hallBias ? ['A', 'C'] : ['A', 'S', 'C'], 2);
    left = Math.max(0, left);
    const toF = b0 === 0 ? 1 : inp.garden ? 0.6 : 0.25;
    return { ...v, f: f0 + left * toF, b: b0 + left * (1 - toF) };
  }
  return null;
}

function smallDepths(W, D, inp, big) {
  const q = SET.small, f0 = inp.garage ? SET.garage : inp.garden ? SET.frontGarden : 0; let left = D - f0 - q.B - 2 * q.room[0]; if (left < -1e-6) return null;
  const v = { A: q.room[0], C: q.room[0] };
  for (const lvl of [1, 2]) for (const k of big ? ['C', 'A'] : ['A', 'C']) { const g = Math.max(0, Math.min(left, q.room[lvl] - v[k])); v[k] += g; left -= g; }
  left = Math.max(0, left); let f = f0, b = 0; if (left >= 1) b = Math.min(left, 3); else if (f0) f += left; else v.A += left; if (left > b && left >= 1) f += left - b;
  if (f > 0 && f < 0.8) { v.A += f; f = 0; }
  return { A: v.A, B: q.B, S: 0, C: v.C, f, b };
}
function smallFloor(fl, W, D, d, inp) {
  const R = [], add = (t, x, y, w, h, o = {}) => { if (w > 0.01 && h > 0.01) R.push({ t, x, y, w, h, ...o }); }, q = SET.small, g = fl === 0, wide = W >= 4.7 ? 1 : 0;
  const sw = q.stairs[wide], pw = q.pass[wide], rest = W - sw - pw, bh = 2.3; let y = d.f;
  if (!g) add('void', 0, 0, W, y); else if (inp.garage) { const gw = Math.min(SET.garageW, W - 1); add('garage', 0, 0, gw, y); add('garden', gw, 0, W - gw, y); } else add('garden', 0, 0, W, y);
  if (g) add('hall', 0, y, W, d.A); else add('slot', 0, y, W, d.A, { band: 'A', fl }); y += d.A;
  add('stairs', 0, y, sw, d.B); add('lobby', sw, y, pw, d.B); 
  if (rest > 3.4) { add('wet', sw + pw, y, rest - 1.4, bh); add('well', W - 1.4, y, 1.4, bh); add('store', sw + pw, y + bh, rest - 1.8, d.B - bh); add('well', W - 1.8, y + bh, 1.8, d.B - bh); }
  else { add('wet', sw + pw, y, rest, bh); add('well', sw + pw, y + bh, rest, d.B - bh); }
  y += d.B; add('slot', 0, y, W, d.C, { band: 'C', fl, last: true }); y += d.C; if (D - y > 0.05) add(g ? 'yard' : 'void', 0, y, W, D - y);
  return R;
}

// يبني كل الطوابق لاختيار واحد، أو يرجّع null إذا ما تسع
function makePlan(inp, V) {
  const W = inp.w, D = inp.d, BW = W > SET.maxBuildW + 1 ? SET.maxBuildW : W;
  if (V.small && (W > SET.small.maxW || inp.recep || W < 4)) return null; if (!V.small && W < 4.95) return null;
  const d = V.small ? smallDepths(W, D, inp, V.hallBias) : depths(D, V.m, inp, V.hallBias); if (!d) return null;
  if (V.adj) {
    const n = { A: 1, B: V.small ? 0 : 1, C: V.m }, lim = k => V.small ? SET.small.room : SET[k], fMin = inp.garage ? SET.garage : V.small ? 0 : SET.front; let need = 0;
    for (const k of ['A', 'B', 'C']) { const q = V.adj[k] || 0; if (!q || !n[k]) continue; d[k] += q; need += q * n[k]; if (d[k] < lim(k)[0] - 1e-6 || d[k] > lim(k)[2] + 1.5) return null; }
    if (need > 0) { const fb = Math.min(need, Math.max(0, d.b - SET.back)); d.b -= fb; need -= fb; const ff = Math.min(need, Math.max(0, d.f - fMin)); d.f -= ff; need -= ff; if (need > 0.011) return null; }
    else if (d.b > 0) d.b -= need; else if (d.f > 0) d.f -= need; else return null;
  }
  const narrow = BW < 7; if (narrow && V.m > 1) return null;
  const nA = BW >= 8.4 ? 2 : 1, nUA = BW >= 6.4 ? 2 : 1, nC = narrow ? 1 : 2;
  const hallX = V.stair === 'L' ? [SET.stairW, BW] : [0, BW - SET.stairW], stX = V.stair === 'L' ? [0, SET.stairW] : [BW - SET.stairW, BW];
  const floors = [], gFree = []; const upFree = [];
  for (let fl = 0; fl < inp.floors; fl++) {
    if (V.small) {
      const R = smallFloor(fl, BW, D, d, inp); if (fl === 0 && !inp.garden) R.forEach(r => { if (r.t === 'garden') { r.paved = true; r.name = 'ممشى'; } });
      R.forEach((r, i) => { r.key = fl + ':' + i; if (r.t === 'slot') { r.slot = true; (fl ? upFree : gFree).push(r); } }); R.forEach(r => { if (r.t === 'lobby') r.name = 'ممر'; });
      floors.push({ R, wet: R.filter(r => r.t === 'wet') }); continue;
    }
    const R = [], add = (t, x0, y0, x1, y1, o = {}) => { const r = { t, x: x0, y: y0, w: x1 - x0, h: y1 - y0, ...o }; R.push(r); return r; };
    let y = d.f; const g = fl === 0;
    // قدّام البيت
    if (g) {
      if (inp.garage) {
        const gx = nA === 2 ? [BW - SET.garageW, BW] : [0, Math.min(SET.garageW, BW - 1.7)];
        add('garage', gx[0], 0, gx[1], y);
        if (gx[0] > 0) add('garden', 0, 0, gx[0], y); if (gx[1] < BW) add('garden', gx[1], 0, BW, y);
      } else add('garden', 0, 0, BW, y);
    } else add('void', 0, 0, BW, y);
    if (g && !inp.garden) R.forEach(r => { if (r.t === 'garden') { r.paved = true; r.name = 'ممشى'; } });
    if (BW < W) add(g ? 'side' : 'void', BW, 0, W, D);
    // الشريط الأول
    const free = g ? gFree : upFree;
    if (g) {
      const ew = BW < 7 ? 1.3 : BW < 9 ? 1.5 : 1.7;
      if (nA === 2) {
        const a = r2((BW - ew) * 0.54);
        const r1 = add('slot', 0, y, a, y + d.A, { band: 'A' }); add('entry', a, y, a + ew, y + d.A);
        const r2_ = add('slot', a + ew, y, BW, y + d.A, { band: 'A' });
        if (inp.recep) { r1.t = 'recep'; free.push(r2_); } else free.push(r1, r2_);
      } else {
        const r1 = add('slot', 0, y, BW - ew, y + d.A, { band: 'A' }); add('entry', BW - ew, y, BW, y + d.A);
        if (inp.recep) r1.t = 'recep'; else free.push(r1);
      }
    } else if (nUA === 2) {
      const half = V.stair === 'L' ? Math.max(BW / 2, SET.stairW + 1.1) : Math.min(BW / 2, BW - SET.stairW - 1.1);
      free.push(add('slot', 0, y, half, y + d.A, { band: 'A', fl }), add('slot', half, y, BW, y + d.A, { band: 'A', fl }));
    } else free.push(add('slot', 0, y, BW, y + d.A, { band: 'A', fl }));
    y += d.A;
    // الهول والدرج
    add('hall', hallX[0], y, hallX[1], y + d.B, { up: !g });
    const extra = d.B - SET.stairL >= 1.1;
    add('stairs', stX[0], y, stX[1], y + (extra ? SET.stairL : d.B), { fl });
    if (extra) add('store', stX[0], y + SET.stairL, stX[1], y + d.B);
    y += d.B;
    // شريط المنور والحمامات، وبعده الغرف
    const wet = []; let lob;
    for (let i = 0; i < Math.max(V.m, 1); i++) {
      const y1 = y + d.S;
      if (narrow) {
        const we = 1.3 + (BW - 5) * 0.25, co = 1.15, ba = 1.7 + (BW - 5) * 0.3, seq = [['well', we], ['lobby', co], ['wet', ba], ['well', BW - we - co - ba]];
        let x = 0; for (const [t, w] of seq) { const x0 = V.stair === 'L' ? BW - x - w : x; const r = add(t, x0, y, x0 + w, y1); if (t === 'wet') wet.push(r); if (t === 'lobby') lob = r; x += w; }
      } else {
        const lw = 1.95, l0 = BW / 2 - lw / 2, l1 = l0 + lw, ba = Math.min(2.6, Math.max(1.55, l0 * 0.58));
        add('well', 0, y, l0 - ba, y1); wet.push(add('wet', l0 - ba, y, l0, y1)); lob = add('lobby', l0, y, l1, y1);
        wet.push(add('wet', l1, y, l1 + ba, y1)); add('well', l1 + ba, y, BW, y1);
      }
      y = y1;
      if (V.m > 0) {
        const last = i === V.m - 1, y2 = y + d.C;
        if (nC === 1) free.push(add('slot', 0, y, BW, y2, { band: 'C', fl, last }));
        else if (last) free.push(add('slot', 0, y, BW / 2, y2, { band: 'C', fl, last }), add('slot', BW / 2, y, BW, y2, { band: 'C', fl, last }));
        else { const c0 = BW / 2 - 0.65, c1 = BW / 2 + 0.65; free.push(add('slot', 0, y, c0, y2, { band: 'C', fl }), add('slot', c1, y, BW, y2, { band: 'C', fl })); add('corr', c0, y, c1, y2); }
        y = y2;
      }
    }
    if (D - y > 0.05) add(g ? 'yard' : 'void', 0, y, BW, D);
    R.forEach((r, i) => { r.key = fl + ':' + i; if (r.t === 'slot' || r.t === 'recep') r.slot = true; });
    floors.push({ R, wet });
  }
  // المطبخ
  let pool = gFree.slice(), kit;
  if (V.kit === 'front') kit = pool.find(r => r.band === 'A' && r.x > 0) || pool.find(r => r.band === 'A');
  else kit = pool.filter(r => r.band === 'C' && r.last).pop();
  if (!kit) return null; kit.t = 'kitchen'; pool = pool.filter(r => r !== kit);
  // غرف النوم
  if (V.g > pool.length || inp.beds - V.g > upFree.length || inp.beds < V.g) return null;
  pool.sort((a, b) => b.y - a.y); pool.slice(0, V.g).forEach(r => r.t = 'bed');
  const spare = pool.slice(V.g); ['dining', 'office', 'store'].forEach((t, i) => spare[i] && (spare[i].t = t)); if (spare.length > 3) return null;
  let up = inp.beds - V.g; const per = [];
  for (let fl = 1; fl < inp.floors; fl++) per[fl] = upFree.filter(r => r.fl === fl);
  while (up > 0) for (let fl = 1; fl < inp.floors && up > 0; fl++) if (per[fl].length) { per[fl].shift().t = 'bed'; up--; }
  for (let fl = 1; fl < inp.floors; fl++) { if (!floors[fl].R.some(r => r.t === 'bed')) return null; per[fl].forEach(r => r.t = 'terrace'); }
  // الحمامات: واحد لكل طابق أول، وبعدين الثاني
  let nb = inp.baths; const maxWet = Math.max(...floors.map(f => f.wet.length));
  for (let i = 0; i < maxWet; i++) floors.forEach((f, fl) => { const c = f.wet[i]; if (!c) return; if (nb > 0) { c.t = fl === 0 && i === 1 ? 'wc' : 'bath'; nb--; } else c.t = fl === 0 ? 'store' : 'wash'; });
  if (nb > 0) return null;
  // تبديلات المستخدم
  if (V.set) for (const f of floors) for (const r of f.R) if (V.set[r.key] && r.slot) r.t = V.set[r.key];
  // حمام داخل النوم الرئيسية: ينقص من أكبر غرفة نوم، وفوگ أول
  if (inp.ensuite) {
    const c = floors.flatMap((f, fl) => f.R.filter(r => r.t === 'bed' && r.w >= 4.7).map(r => ({ f, r, s: r.w * r.h + (fl ? 100 : 0) }))).sort((a, b) => b.s - a.s)[0];
    if (!c) return null; const { r, f } = c, bw = Math.min(1.9, r.w - 3), left = r.x + r.w / 2 <= BW / 2 + 0.01;
    f.R.push({ t: 'mbath', x: left ? r.x : r.x + r.w - bw, y: r.y, w: bw, h: r.h, band: r.band, key: r.key + 'b' }); if (left) r.x += bw; r.w -= bw; r.ens = true;
  }
  // بلكونة على الشارع
  if (inp.balcony) for (const f of floors.slice(1)) {
    const v = f.R.find(r => r.t === 'void' && r.y === 0 && r.x === 0), a = f.R.filter(r => r.band === 'A' && LIVE.has(r.t)).sort((p, q) => q.w - p.w)[0]; if (!v || !a || d.f < 1.3) continue;
    const y0 = d.f - 1.3; v.h = y0; f.R.push({ t: 'balcony', x: a.x, y: y0, w: a.w, h: 1.3, key: a.key + 'l' });
    if (a.x > 0.01) f.R.push({ t: 'void', x: 0, y: y0, w: a.x, h: 1.3 }); if (a.x + a.w < BW - 0.01) f.R.push({ t: 'void', x: a.x + a.w, y: y0, w: BW - a.x - a.w, h: 1.3 });
  }
  const allBeds = floors.flatMap(f => f.R.filter(r => r.t === 'bed')), mas = allBeds.slice().sort((a, b) => (b.ens ? 99 : 0) + b.w * b.h - (a.ens ? 99 : 0) - a.w * a.h)[0];
  let k = 2; allBeds.forEach(r => r.name = allBeds.length === 1 ? 'غرفة نوم' : r === mas ? 'نوم رئيسية' : 'نوم ' + k++);
  const plan = { W, D, BW, V, d, floors: floors.map(f => ({ rooms: f.R })), unused: spare.length + per.flat().length };
  for (const f of plan.floors) { for (const r of f.rooms) r.name = (V.names && V.names[r.key]) || r.name || (r.t === 'hall' && r.up ? NAMES.uhall : NAMES[r.t] || ''); if (!openings(f, plan)) return null; }
  // الدرجة: أقل = أحسن
  let s = plan.unused * 3 + (d.b === 0 ? 3 : 0) + V.m * 0.5 + (V.hallBias ? 1.2 : 0) + (inp.floors > 1 && V.g === 0 ? 0.8 : 0) + (V.g > 1 && inp.floors > 1 ? V.g : 0) + (V.stair === 'L' ? 0 : 0.4);
  for (const f of plan.floors) for (const r of f.rooms) if (LIVE.has(r.t)) { const q = Math.max(r.w, r.h) / Math.min(r.w, r.h); if (q > 1.5) s += (q - 1.5) * 2; }
  plan.score = s; return plan;
}

function edge(a, b) {
  const e = 0.01, near = (p, q) => Math.abs(p - q) < e; let o = null;
  const xs = [Math.max(a.x, b.x), Math.min(a.x + a.w, b.x + b.w)], ys = [Math.max(a.y, b.y), Math.min(a.y + a.h, b.y + b.h)];
  if (near(a.y + a.h, b.y) || near(b.y + b.h, a.y)) o = { o: 'h', at: near(a.y + a.h, b.y) ? b.y : a.y, a: xs[0], b: xs[1] };
  else if (near(a.x + a.w, b.x) || near(b.x + b.w, a.x)) o = { o: 'v', at: near(a.x + a.w, b.x) ? b.x : a.x, a: ys[0], b: ys[1] };
  if (!o || o.b - o.a < 0.05) return null; o.len = o.b - o.a; return o;
}

// الأبواب والشبابيك؛ يرجّع false إذا غرفة بلا باب أو بلا شباك
function openings(f, p) {
  const R = f.rooms, mid = p.BW / 2; f.doors = []; f.wins = [];
  const put = (r, e, w, kind, pos) => {
    w = Math.min(w, e.len - 0.1); const m = Math.min(0.15, (e.len - w) / 2);
    let c; if (pos === 'mid') c = (e.a + e.b) / 2; else { const lo = e.a + m + w / 2, hi = e.b - m - w / 2; c = pos === 'lo' ? lo : pos === 'hi' ? hi : Math.abs(lo - mid) < Math.abs(hi - mid) ? lo : hi; }
    f.doors.push({ o: e.o, at: e.at, c, w, kind, into: r });
  };
  const near = (r, set) => R.filter(q => q !== r && set.has(q.t)).map(q => ({ q, e: edge(r, q) })).filter(z => z.e).sort((a, b) => b.e.len - a.e.len);
  const lob0 = R.find(r => r.t === 'lobby'), hall = R.find(r => r.t === 'hall') || lob0, small = p.V.small;
  if (small && hall.t === 'hall') { const o = near(hall, new Set(['garden', 'garage'])).sort((a, b) => (a.q.t === 'garage') - (b.q.t === 'garage'))[0]; put(hall, o ? o.e : { o: 'h', at: hall.y, a: hall.x, b: hall.x + hall.w, len: hall.w }, 1.1, 'main', 'hi'); }
  for (const r of R) {
    if (r.t === 'hall' || r.t === 'void' || ['garage', 'garden', 'side', 'yard', 'well'].includes(r.t)) continue;
    if (r.t === 'mbath') { const z = near(r, new Set(['bed'])).filter(z => z.e.o === 'v')[0]; if (!z) return false; put(r, z.e, 0.75, 'door', r.band === 'A' ? 'hi' : 'lo'); continue; }
    if (r.t === 'balcony') { const z = near(r, LIVE)[0]; if (!z) return false; put(r, z.e, 1, 'door'); continue; }
    if (r.t === 'entry') {
      const e = edge(r, hall); if (!e || e.len < 1) return false; put(r, e, 1.3, 'open', 'mid');
      const o = near(r, new Set(['garden', 'garage']))[0]; if (!o) return false; put(r, { ...o.e, a: r.x, b: r.x + r.w, len: r.w }, 1.1, 'main', 'mid'); continue;
    }
    if (small && r.t === 'lobby') { if (hall !== r) put(r, edge(r, hall), 3, 'open', 'mid'); continue; }
    if (r.t === 'lobby' || r.t === 'corr') { const z = near(r, new Set(r.t === 'lobby' ? ['hall', 'corr'] : ['lobby'])).filter(z => z.e.at <= r.y + 0.01)[0]; if (!z || z.e.len < 0.9) return false; put(r, z.e, 3, 'open', 'mid');
      if (r.t === 'lobby') { const back = near(r, new Set(['yard']))[0]; if (back) put(r, back.e, 0.9, 'door', 'mid'); } continue; }
    if (r.t === 'stairs') { put(r, { o: 'v', at: r.x > (small ? lob0 : hall).x ? r.x : r.x + r.w, a: r.y, b: r.y + 1, len: 1 }, 0.9, 'open', 'mid'); continue; }
    if (r.t === 'recep') { const z = near(r, new Set(['entry']))[0]; if (!z) return false; put(r, z.e, 0.95, 'door', 'mid'); const h = edge(r, hall); if (h && h.len > 1.3) put(r, h, 1.2, 'door'); }
    else {
      const small = ['bath', 'wc', 'store', 'wash'].includes(r.t), c = near(r, WALK).filter(z => z.q.t !== 'entry' && z.e.len >= (small ? 0.85 : 0.9));
      if (!c.length) return false; const z = c[0]; put(r, z.e, small ? 0.75 : 0.85, 'door', z.e.o === 'v' ? 'lo' : undefined);
      if (r.t === 'kitchen') { const y = near(r, new Set(['yard']))[0]; if (y) put(r, y.e, 0.85, 'door'); }
    }
  }
  for (const r of R) {
    if (!LIVE.has(r.t) && r.t !== 'hall' && !WET.includes(r.t)) continue;
    const wet = WET.includes(r.t), big = LIVE.has(r.t) || r.t === 'hall';
    const street = r.y < 0.01 && r.h > 1 ? [{ q: { t: 'garden' }, e: { o: 'h', at: r.y, a: r.x, b: r.x + r.w, len: r.w } }] : [];
    let c = [...street, ...near(r, OPEN)].filter(z => z.e.len >= (wet ? 0.8 : 0.85)); const outer = c.filter(z => z.q.t !== 'well');
    if (LIVE.has(r.t) && outer.length) c = outer; if (!c.length) return false;
    for (const z of c.slice(0, 2)) {
      let { a, b } = z.e; const bd = f.doors.find(q => (q.into === r || q.into === z.q) && q.o === z.e.o && Math.abs(q.at - z.e.at) < 0.01 && q.c > a && q.c < b);
      if (bd) { if (bd.c > (a + b) / 2) b = bd.c - bd.w / 2 - 0.1; else a = bd.c + bd.w / 2 + 0.1; }
      const w = Math.min(big ? 1.8 : 0.6, b - a - 0.3); if (w < 0.4) continue; f.wins.push({ o: z.e.o, at: z.e.at, c: (a + b) / 2, w, r });
    }
    if (!f.wins.some(w => w.r === r)) return false;
  }
  return true;
}

function* variants(inp) {
  for (const m of [0, 1, 2, 3]) for (const stair of ['L', 'R']) for (const kit of ['back', 'front']) for (const hallBias of [0, 1]) for (let g = 0; g <= inp.beds; g++) yield { m, stair, kit, hallBias, g };
  for (const hallBias of [0, 1]) for (let g = 0; g <= Math.min(1, inp.beds); g++) yield { m: 1, stair: 'L', kit: 'back', hallBias, g, small: true };
}
function allPlans(inp) { const out = []; for (const V of variants(inp)) { const p = makePlan(inp, V); if (p) out.push(p); } return out.sort((a, b) => a.score - b.score); }
function fits(inp) { for (const V of variants(inp)) if (makePlan(inp, V)) return true; return false; }
// أحسن ثلاثة مختلفين فعلاً
function best3(inp, N = 3) {
  const L = allPlans(inp), pick = [];
  const diff = (a, b) => (a.V.kit !== b.V.kit ? 3 : 0) + (a.V.g !== b.V.g ? 3 : 0) + (a.V.stair !== b.V.stair ? 1.5 : 0) + (a.V.m !== b.V.m ? 1 : 0) + (Math.abs(a.d.B - b.d.B) >= 0.4 ? 1 : 0);
  if (L.length) pick.push(L[0]);
  while (pick.length < N) {
    let bst = null, bs = -1e9;
    for (const p of L) { const dd = Math.min(...pick.map(q => diff(p, q))); if (dd < 1) continue; const s = Math.min(dd, 4) * 2 - (p.score - L[0].score); if (s > bs) { bs = s; bst = p; } }
    if (!bst) break; pick.push(bst);
  }
  return pick;
}
// إذا ما تسع: يجرّب تغيير واحد ويرجّع اللي ينفع
function rescue(inp) {
  const t = [], tryIt = (label, ch) => { const n = { ...inp, ...ch }; if (fits(n)) t.push({ label, ch }); };
  if (inp.floors < 3) tryIt(inp.floors === 1 ? 'خليها طابقين' : 'خليها ثلاث طوابق', { floors: inp.floors + 1 });
  if (inp.garage) tryIt('بلا كراج', { garage: false });
  if (inp.garden) tryIt('بلا حديقة', { garden: false });
  if (inp.ensuite) tryIt('بلا حمام داخل النوم', { ensuite: false });
  if (inp.recep) tryIt('بلا استقبال منفصل', { recep: false });
  for (let b = inp.beds - 1; b >= 1; b--) if (fits({ ...inp, beds: b })) { t.push({ label: b === 1 ? 'غرفة نوم وحدة' : b === 2 ? 'غرفتين نوم' : b + ' غرف نوم', ch: { beds: b } }); break; }
  for (let b = inp.baths - 1; b >= 1; b--) if (fits({ ...inp, baths: b })) { t.push({ label: b === 1 ? 'حمام واحد' : b === 2 ? 'حمامين' : b + ' حمامات', ch: { baths: b } }); break; }
  if (inp.floors > 1) tryIt(inp.floors === 2 ? 'خليها طابق واحد' : 'خليها طابقين', { floors: inp.floors - 1 });
  // تغيير واحد ما يكفي: ندوّر أقرب شي يسع
  if (!t.length) look: for (let b = inp.beds; b >= 1; b--) for (const fl of [inp.floors, 3, 2, 1]) for (const recep of [inp.recep, false]) for (const garage of [inp.garage, false]) for (let ba = inp.baths; ba >= 1; ba--) {
    const ch = { beds: b, floors: fl, recep, garage, garden: false, ensuite: false, baths: ba };
    if (fits({ ...inp, ...ch })) { t.push({ label: 'أقرب شي يسع: ' + (fl === 1 ? 'طابق واحد' : fl === 2 ? 'طابقين' : 'ثلاث طوابق') + '، نوم ' + b + '، حمام ' + ba + (inp.recep && !recep ? '، بلا استقبال' : '') + (inp.garage && !garage ? '، بلا كراج' : ''), ch }); break look; }
  }
  return t;
}
function flip(p) {
  const q = JSON.parse(JSON.stringify({ W: p.W, D: p.D, BW: p.BW, V: p.V, d: p.d, unused: p.unused, score: p.score, floors: p.floors.map(f => ({ rooms: f.rooms })) }));
  for (const f of q.floors) { for (const r of f.rooms) { if (r.x < p.BW - 0.001) r.x = p.BW - r.x - r.w; } openings(f, q); }
  q.mir = true; return q;
}

// القطعة بأربع أضلاع: گدام F، ورة B، يمين R، يسار L (والقطر من يسار گدام ليمين ورة إذا معروف)
function lotFromSides({ F, B, R, L, G }) {
  const at = a => { const P = [L * Math.cos(a), L * Math.sin(a)], dx = F - P[0], dy = -P[1], q = Math.hypot(dx, dy);
    if (q > B + R || q < Math.abs(B - R)) return null; const t = (B * B - R * R + q * q) / (2 * q), h = Math.sqrt(Math.max(0, B * B - t * t)), ux = dx / q, uy = dy / q;
    const c = [[P[0] + ux * t - uy * h, P[1] + uy * t + ux * h], [P[0] + ux * t + uy * h, P[1] + uy * t - ux * h]].sort((m, n) => n[1] - m[1])[0]; return [[0, 0], [F, 0], c, P]; };
  let best = null, bs = 1e9;
  for (let a = 50; a <= 130; a += 0.1) { const p = at(a * Math.PI / 180); if (!p || p[2][1] < 1) continue;
    let cv = true; for (let i = 0; i < 4; i++) { const A = p[i], b = p[(i + 1) % 4], c = p[(i + 2) % 4]; if ((b[0] - A[0]) * (c[1] - b[1]) - (b[1] - A[1]) * (c[0] - b[0]) <= 0) cv = false; } if (!cv) continue;
    const br = Math.atan2(p[2][1], F - p[2][0]) * 180 / Math.PI, s = G ? Math.abs(Math.hypot(...p[2]) - G) : Math.abs(a - 90) + Math.abs(br - 90); if (s < bs) { bs = s; best = p; } }
  if (!best || (G && bs > 0.15)) return null;
  const area = Math.abs(best.reduce((s, q, i) => { const n = best[(i + 1) % 4]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
  // أكبر مستطيل يوازي الشارع داخل القطعة
  const inside = (x, y) => best.every((A, i) => { const b = best[(i + 1) % 4]; return (b[0] - A[0]) * (y - A[1]) - (b[1] - A[1]) * (x - A[0]) >= -1e-9; });
  let r = null, top = Math.max(L, R, best[2][1]) + 1;
  for (let x0 = 0; x0 < F - 3.9; x0 += 0.05) for (let x1 = F; x1 - x0 >= 4; x1 -= 0.05) { if (r && (x1 - x0) * top <= r.w * r.d) break; let lo = 0, hi = top; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; inside(x0, m) && inside(x1, m) ? lo = m : hi = m; } if (!r || (x1 - x0) * lo > r.w * r.d) r = { x0, w: x1 - x0, d: lo }; }
  if (!r) return null;
  const w = Math.floor(r.w * 100 + 0.3) / 100, d = Math.floor(r.d * 100 + 0.3) / 100;
  return { area, w, d, poly: best.map(q => [q[0] - r.x0, q[1]]) };
}
