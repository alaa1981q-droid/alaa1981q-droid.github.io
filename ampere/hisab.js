// حساب «أمبير»: كل عمليات الفلوس هنا، بلا أي شاشة، حتى تنفحص وحدها.
(function (root) {
'use strict';
const PAY = 'PAY', EXP = ['GAS', 'MAINT', 'SALARY', 'ADVANCE', 'OTHER'];
const pad = n => String(n).padStart(2, '0');
const mkOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const dim = mk => { const [y, m] = mk.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const nextMk = mk => { const [y, m] = mk.split('-').map(Number); return mkOf(new Date(y, m, 1)); };
const r500 = n => Math.floor((n + 250) / 500) * 500;
const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const whole = (n, msg) => { need(Number.isFinite(n) && n > 0, msg || 'اكتب مبلغاً صحيحاً'); return Math.round(n); };
const find = (list, id, msg) => { const x = list.find(i => i.id === id); need(x, msg || 'غير موجود'); return x; };
const id = S => ++S.seq;

// اليوم داخل شهر الجباية: قبل بدايته = 1، وبعد نهايته = آخر يوم
function dayIn(S, now) {
  const mk = mkOf(now);
  return mk === S.month ? now.getDate() : mk < S.month ? 1 : dim(S.month);
}

// used = أيام انحسبت قبل الإيقاف، from = أول يوم فعّال بعدها
function bill(S, c) {
  const plan = S.plans.find(p => p.id === c.plan);
  const D = dim(S.month);
  const price = c.special != null ? c.special : plan ? plan.price : 0;
  const days = Math.min(D, c.used + (c.st === 'A' ? Math.max(0, D - c.from + 1) : 0));
  const full = c.amps * price;
  const charge = c.free ? 0 : days === D ? full : r500(full * days / D);
  const disc = Math.min(c.disc, charge);           // الخصم من شهره فقط، ما يمسح دين قديم
  const due = c.prev + charge + c.fines - disc;
  const rem = due - c.paid;                        // سالب = للزبون رصيد
  const state = c.st === 'E' ? 'ENDED' : c.st === 'P' ? 'PAUSED' : rem <= 0 ? (c.free ? 'FREE' : 'PAID')
    : c.over >= 1 ? 'OVERDUE' : c.paid > 0 ? 'PARTIAL' : 'UNPAID';
  return { price, days, D, full, charge, disc, due, rem, state, plan, old: Math.max(0, c.prev - c.paid) };
}

const worker = S => (S.workers.find(w => w.id === S.set.worker) || {}).name || 'المدير';
function log(S, now, act, who, amt, det) {
  S.log.unshift({ t: +now, by: worker(S), act, who: who || '', amt: amt || 0, det: det || '' });
  if (S.log.length > 400) S.log.length = 400;
}
function wal(S, now, type, amt, why, more) {
  const w = Object.assign({ id: id(S), type, amt, why, by: worker(S), t: +now, mk: S.month, rev: false }, more);
  S.wal.unshift(w); return w;
}
function tx(S, now, c, type, amt, more) {
  const t = Object.assign({ id: id(S), cid: c.id, name: c.name, no: 0, type, amt, by: worker(S), t: +now, mk: S.month, rev: false, note: '' }, more);
  S.tx.unshift(t); return t;
}

function pay(S, cid, amt, now, note, allowCredit) {
  const c = find(S.cust, cid, 'الزبون غير موجود'); amt = whole(amt);
  const b = bill(S, c);
  need(amt <= b.rem || allowCredit, 'المبلغ أكثر من المتبقي');
  const before = c.over; c.paid += amt; c.last = +now;
  const left = b.rem - amt; if (left <= 0) c.over = 0;
  const t = tx(S, now, c, PAY, amt, { no: ++S.rcpt, left, over: before, note: note || '' });
  wal(S, now, 'IN_SUB', amt, 'جباية: ' + c.name + ' (جوزة ' + c.br + ')', { tx: t.id });
  log(S, now, left <= 0 ? 'تسديد كامل' : 'تسديد جزئي', c.name, amt, 'وصل #' + t.no);
  return t;
}
function undo(S, tid, now) {
  const t = find(S.tx, tid); need(!t.rev, 'تم التراجع عنها سابقاً');
  need(t.type === PAY || t.type === 'FINE', 'هذه الحركة لا يمكن التراجع عنها');
  const c = find(S.cust, t.cid, 'الزبون محذوف'); const same = t.mk === S.month;
  if (t.type === PAY) {
    if (same) c.paid -= t.amt; else c.prev += t.amt;   // وصل شهر مغلق يرجع ديناً
    if (bill(S, c).rem > 0) c.over = Math.max(c.over, same ? t.over : 1);
    wal(S, now, 'OUT_UNDO', t.amt, 'تراجع عن وصل #' + t.no + ' (' + c.name + ')', { tx: t.id });
  } else if (same) c.fines -= t.amt; else c.prev -= t.amt;
  t.rev = true; t.revMk = S.month;
  log(S, now, 'تراجع عن حركة', c.name, t.amt, t.no ? 'وصل #' + t.no : t.note);
}
function fine(S, cid, amt, why, now) {
  const c = find(S.cust, cid); amt = whole(amt); c.fines += amt;
  log(S, now, 'مخالفة', c.name, amt, why);
  return tx(S, now, c, 'FINE', amt, { note: why || 'مخالفة سحب زائد' });
}
function status(S, cid, st, now) {
  const c = find(S.cust, cid); if (c.st === st) return;
  const d = dayIn(S, now), D = dim(S.month);
  if (c.st === 'A') { c.used = Math.min(D, c.used + Math.max(0, d - c.from + 1)); c.from = d + 1; }
  if (st === 'A') c.from = Math.max(d, c.from);
  c.st = st;
  const w = { A: 'إعادة تفعيل', P: 'إيقاف مؤقت', E: 'إنهاء اشتراك' }[st];
  tx(S, now, c, 'STATUS', 0, { note: w }); log(S, now, w, c.name, 0, 'أيام محسوبة: ' + bill(S, c).days);
}
function checkCust(S, d, self) {
  need(d.name, 'اكتب اسم الزبون'); need(d.br, 'اكتب رقم الجوزة');
  need(Number.isInteger(d.amps) && d.amps > 0, 'اكتب عدد الأمبيرات');
  need(S.plans.some(p => p.id === d.plan), 'اختر نوع الاشتراك');
  const o = S.cust.find(c => c.id !== self && c.st !== 'E' && c.br === d.br);
  need(!o, o && 'رقم الجوزة مسجل باسم: ' + o.name);
}
function addCust(S, d, now) {
  checkCust(S, d);
  const c = Object.assign({ phone: '', addr: '', from: 1, used: 0, prev: 0, paid: 0, fines: 0, disc: 0, special: null, free: false, st: 'A', over: 0, notes: '', last: 0 }, d,
    { id: id(S), start: +now });
  c.uid = c.uid || 'AMP-' + c.id + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  if (c.prev > 0 && !c.over) c.over = 1;
  S.cust.unshift(c); log(S, now, 'إضافة زبون', c.name, 0, 'جوزة ' + c.br + ' - ' + c.amps + ' أمبير'); return c;
}
function editCust(S, cid, d, now) {
  const c = find(S.cust, cid); checkCust(S, Object.assign({}, c, d), cid);
  Object.assign(c, d); log(S, now, 'تعديل زبون', c.name); return c;
}
function delCust(S, cid, now) {
  const c = find(S.cust, cid); S.cust = S.cust.filter(x => x !== c);
  log(S, now, 'حذف زبون', c.name, Math.max(0, bill(S, c).rem), 'جوزة ' + c.br);
}

function spend(S, type, amt, why, now, liters) {
  amt = whole(amt); need(['GAS', 'MAINT', 'OTHER', 'IN', 'OUT'].includes(type), 'نوع غير معروف');
  if (type === 'GAS' && liters > 0) { S.set.stock = stock(S, now) + liters; S.set.stockAt = +now; }
  return wal(S, now, type, amt, why, liters > 0 ? { l: liters } : {});
}
function undoWal(S, wid, now) {
  const w = find(S.wal, wid);
  need(!w.rev && w.mk === S.month && ['GAS', 'MAINT', 'OTHER', 'IN', 'OUT'].includes(w.type), 'لا يمكن التراجع عن هذه الحركة');
  w.rev = true; if (w.l) { S.set.stock = Math.max(0, stock(S, now) - w.l); S.set.stockAt = +now; }
  log(S, now, 'تراجع عن حركة', w.why, w.amt);
}
// الخزين ينقص وحده مع ساعات التشغيل
function stock(S, now) {
  const s = S.set; if (!s.stock) return 0;
  return Math.max(0, s.stock - Math.max(0, now - s.stockAt) / 864e5 * s.burn * s.hours);
}
function gasDays(S, now) { const u = S.set.burn * S.set.hours; return u > 0 ? stock(S, now) / u : null; }

const openAdv = (S, wid) => S.adv.filter(a => a.wid === wid).reduce((n, a) => n + a.open, 0);
function advance(S, wid, amt, now) {
  const w = find(S.workers, wid); amt = whole(amt);
  S.adv.push({ id: id(S), wid, amt, open: amt, t: +now });
  log(S, now, 'سلفة عامل', w.name, amt); return wal(S, now, 'ADVANCE', amt, 'سلفة للعامل ' + w.name);
}
function salary(S, wid, now) {
  const w = find(S.workers, wid); need(w.paidMk !== S.month, 'راتب هذا الشهر مدفوع سابقاً');
  whole(w.salary, 'حدد راتب العامل أولاً');
  let cut = Math.min(w.salary, openAdv(S, wid)); const net = w.salary - cut;
  for (const a of S.adv) if (a.wid === wid && cut > 0) { const x = Math.min(a.open, cut); a.open -= x; cut -= x; }
  w.paidMk = S.month; log(S, now, 'دفع راتب', w.name, net);
  if (net > 0) wal(S, now, 'SALARY', net, 'راتب ' + w.name + (net < w.salary ? ' بعد خصم السلف' : ''));
  return net;
}

function totals(S) {
  const T = { due: 0, paid: 0, rem: 0, credit: 0, old: 0, amps: 0, n: 0, col: 0, exp: 0, cash: 0, by: {}, cnt: {} };
  for (const c of S.cust) {
    const b = bill(S, c); T.cnt[b.state] = (T.cnt[b.state] || 0) + 1;
    T.due += Math.max(0, b.due); T.paid += Math.min(c.paid, Math.max(0, b.due));
    T.rem += Math.max(0, b.rem); T.credit += Math.max(0, -b.rem); if (b.rem > 0) T.old += Math.min(b.old, b.rem);
    if (c.st === 'A') { T.n++; T.amps += c.amps; }
  }
  for (const t of S.tx) if (t.type === PAY) {
    if (t.mk === S.month && !t.rev) T.col += t.amt;
    if (t.rev && t.mk !== S.month && t.revMk === S.month) T.col -= t.amt;
  }
  for (const w of S.wal) if (!w.rev) {
    const out = EXP.includes(w.type) || w.type.startsWith('OUT');
    T.cash += out ? -w.amt : w.amt;
    if (EXP.includes(w.type) && w.mk === S.month) { T.exp += w.amt; T.by[w.type] = (T.by[w.type] || 0) + w.amt; }
  }
  T.net = T.col - T.exp; T.pct = T.due > 0 ? Math.round(T.paid / T.due * 100) : 0;
  return T;
}
function today(S, now) {
  const k = new Date(now).toDateString();
  const l = S.tx.filter(t => t.type === PAY && !t.rev && new Date(t.t).toDateString() === k);
  return { sum: l.reduce((n, t) => n + t.amt, 0), n: new Set(l.map(t => t.cid)).size };
}

// الإغلاق مسموح آخر 5 أيام من الشهر أو بعده، فلا ينحسب الشهر مرتين
function canClose(S, now) { const m = mkOf(now); return m > S.month || (m === S.month && now.getDate() > dim(m) - 5); }
function close(S, now) {
  need(canClose(S, now), 'الشهر لم ينتهِ بعد');
  const T = totals(S);
  S.snaps.push({ mk: S.month, due: T.due, col: T.col, exp: T.exp, net: T.net, debt: T.rem });
  for (const c of S.cust) {
    const rem = bill(S, c).rem;
    c.prev = rem; c.paid = 0; c.fines = 0; c.used = 0; c.from = 1; c.over = rem > 0 ? c.over + 1 : 0;
  }
  log(S, now, 'ترحيل الشهر', S.month, T.rem, 'صافي الربح ' + T.net); S.month = nextMk(S.month);
}

const REMIND = 'مولدة [اسم المولدة]\nالسلام عليكم [اسم الزبون]\nاشتراك شهر [الشهر] ([النوع])\nالأمبير: [العدد]\nسعر الأمبير: [السعر] دينار\nمبلغ الشهر: [المبلغ] دينار\nالمتبقي السابق: [الدين] دينار\nالمجموع: [المجموع] دينار\nيرجى التسديد [الموعد]';
const RECEIPT = '✅ مولدة [اسم المولدة]\nوصل تسديد رقم [الرقم]\nالزبون: [الاسم]، جوزة [الجوزة]\nالتاريخ: [التاريخ]\nالاشتراك: [النوع]، [العدد] أمبير\nسعر الأمبير: [السعر] دينار\nالمدفوع: [المبلغ] دينار\nالمتبقي: [الباقي] دينار\nشكراً لكم';
function fresh(now) {
  return { v: 1, demo: false, month: mkOf(now), seq: 0, rcpt: 1000,
    set: { gen: '', owner: '', phone: '', addr: '', cap: 500, usd: false, rate: 1310, rateAt: 0, worker: 0, tplR: REMIND, tplP: RECEIPT, pin: '', rec: '', gov: 0, market: 0,
      stock: 0, stockAt: 0, burn: 0, hours: 0, oilAt: +now, oilDays: 15, power: 'ON', priceMk: '', backupAt: 0, view: 'g', pin2: '', gasOn: false, oilOn: false },
    plans: [], cust: [], tx: [], wal: [], workers: [], adv: [], partners: [], snaps: [], log: [] };
}
function demo(now) {
  const S = fresh(now); S.demo = true;
  Object.assign(S.set, { gen: 'مولدة النور الأهلية', owner: 'أبو علي العراقي', phone: '07701234567', addr: 'بغداد - الكرادة - محلة 903', gov: 400, market: 750, stock: 400, stockAt: +now, burn: 10, hours: 12 });
  const g = id(S), n = id(S);
  S.plans.push({ id: g, name: 'ذهبي', hours: '24 ساعة متواصلة', price: 15000, gold: true }, { id: n, name: 'عادي', hours: '12 ساعة يومياً', price: 10000, gold: false });
  S.workers.push({ id: id(S), name: 'علي حسن', role: 'جابي', phone: '', salary: 600000, start: '2024-03-01' }, { id: id(S), name: 'حيدر جاسم', role: 'مشغل مولدة', phone: '', salary: 750000, start: '2023-11-15' });
  S.set.worker = S.workers[0].id;
  S.partners.push({ id: id(S), name: 'أبو علي (المؤسس)', pct: 60 }, { id: id(S), name: 'أبو حيدر (شريك)', pct: 40 });
  const A = [['أبو مصطفى الكعبي', '101', g, 10, {}], ['حسين علي محمد', '102', n, 8, {}], ['سعد عبد الكريم', '103', g, 6, { prev: 25000 }], ['أم زينب البصري', '104', n, 5, { free: true, notes: 'عائلة متعففة - إعفاء من المدير' }],
    ['مهند كريم جابر', '105', g, 15, {}], ['ماجد فاضل عباس', '106', g, 4, { prev: 60000, over: 1 }], ['ضياء الدين طارق', '107', n, 10, {}], ['خالد نوري السامرائي', '108', n, 6, { used: 0, st: 'P', notes: 'سفر مؤقت خارج المحافظة' }]]
    .map(a => addCust(S, Object.assign({ name: a[0], br: a[1], plan: a[2], amps: a[3], addr: 'شارع 42' }, a[4]), now));
  pay(S, A[0].id, 150000, now); pay(S, A[1].id, 40000, now, 'دفعة أولى'); pay(S, A[4].id, 225000, now); pay(S, A[6].id, 100000, now - 864e5);
  spend(S, 'GAS', 300000, 'تجهيز گاز', now); spend(S, 'MAINT', 75000, 'تبديل فلاتر دهن', now);
  log(S, now, 'تشغيل أولي', '', 0, 'تم تجهيز أنواع الاشتراك والبيانات الأولية (قابلة للمسح من الإعدادات)');
  let m = S.month; const back = k => { const [y, x] = m.split('-').map(Number); return mkOf(new Date(y, x - 1 - k, 1)); };
  [[3, 720, 640, 410], [2, 750, 690, 395], [1, 780, 705, 430]].forEach(a => S.snaps.push({ mk: back(a[0]), due: a[1] * 1e3, col: a[2] * 1e3, exp: a[3] * 1e3, net: (a[2] - a[3]) * 1e3, debt: (a[1] - a[2]) * 1e3 }));
  return S;
}
// تنظيف نسخة احتياطية: كل حقل يرجع لنوعه، فلا يدخل شي غريب للصفحة
function clean(o, now) {
  need(o && o.v === 1 && Array.isArray(o.cust) && Array.isArray(o.plans) && /^\d{4}-(0[1-9]|1[0-2])$/.test(o.month), 'الملف ليس نسخة احتياطية من أمبير');
  const S = fresh(now), N = x => Number.isFinite(+x) ? +x : 0, T = x => x == null ? '' : String(x).slice(0, 2000);
  const like = (m, x) => { const r = {}; for (const k in m) r[k] = typeof m[k] === 'number' ? N(x[k]) : typeof m[k] === 'boolean' ? !!x[k] : T(x[k]); return r; };
  const list = (k, m, f) => { S[k] = (Array.isArray(o[k]) ? o[k] : []).filter(x => x && typeof x === 'object').map(x => { const r = like(m, x); if (f) f(r, x); return r; }); };
  S.demo = !!o.demo; S.month = o.month; S.rcpt = N(o.rcpt);
  S.set = like(S.set, Object.assign({}, S.set, o.set));
  list('plans', { id: 0, name: '', hours: '', price: 0, gold: false, fix: 0 });
  list('cust', { id: 0, uid: '', name: '', phone: '', addr: '', br: '', plan: 0, amps: 0, from: 1, used: 0, prev: 0, paid: 0, fines: 0, disc: 0, free: false, st: '', over: 0, notes: '', start: 0, last: 0 },
    (r, x) => { r.special = x.special == null ? null : N(x.special); if (!['A', 'P', 'E'].includes(r.st)) r.st = 'A'; });
  list('tx', { id: 0, cid: 0, name: '', no: 0, type: '', amt: 0, left: 0, over: 0, by: '', t: 0, mk: '', rev: false, revMk: '', note: '' });
  list('wal', { id: 0, type: '', amt: 0, why: '', by: '', t: 0, mk: '', rev: false, l: 0, tx: 0 });
  list('workers', { id: 0, name: '', role: '', phone: '', salary: 0, start: '', paidMk: '' });
  list('adv', { id: 0, wid: 0, amt: 0, open: 0, t: 0 }); list('partners', { id: 0, name: '', pct: 0 });
  list('snaps', { mk: '', due: 0, col: 0, exp: 0, net: 0, debt: 0 }); list('log', { t: 0, by: '', act: '', who: '', amt: 0, det: '' });
  S.seq = Math.max(N(o.seq), 0, ...['plans', 'cust', 'tx', 'wal', 'workers', 'adv', 'partners'].flatMap(k => S[k].map(x => x.id)));
  return S;
}
const api = { mkOf, dim, nextMk, r500, dayIn, bill, pay, undo, fine, status, addCust, editCust, delCust, spend, undoWal, stock, gasDays, openAdv, advance, salary, totals, today, canClose, close, fresh, demo, clean, log, id, worker };
if (typeof module !== 'undefined') module.exports = api; else root.H = api;
})(typeof self !== 'undefined' ? self : this);
