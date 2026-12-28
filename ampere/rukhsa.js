'use strict';
// التفعيل والقفل ولوحة المالك. الرمز موقّع بمفتاح المالك، والصفحة ما بيها إلا المفتاح العام
const PUB = 'BNzbrPNR4iuHdzpAXDyJD9nJWcQMiYIkYCl19pHbgePoVB5KMtrcfz0occik4v7U5IsiQ7cvEir53Uxp_Mf68yQ';
const OWN = 'tzmtHsQM_G4n_R-8IgeISw.5C6pj8u-E1LKjNjL.fyM2E4jozK4v88jMsO91c5YfBX7Nmu6e7t5RyfEIICOWiAMfZt6qv4PLjIAr6t-GUi02wvjMaVtxx-klbUgQEYHgIW-dZMhPmkfY2_cAw0kaA7ueptXbuE6wlqM50LdQCM5G5OHkmZ_jKW-XnQHc78DfiEWqvkO0XSu194tMdPdp9KyXxiv0CPAWQqDFv9UtNrqfbldIPjWNKg';
const DAY = 864e5, enc = t => new TextEncoder().encode(t), AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => AB[x & 31]).join('');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
const four = s => s.match(/.{4}/g).join('-');
const RO_MSG = 'الحساب في وضع القراءة فقط — بياناتك وديونك محفوظة بالكامل لحين التفعيل أو فك التقييد.';
const TRIAL_END = 'انتهت الفترة التجريبية (يومان). يرجى تفعيل التطبيق برمز رسمي.';
const R = {
  P: null, lic: null, key: null,   // P: ما يخص الجهاز، lic: الرمز بعد التحقق، key: مفتاح التوقيع أثناء فتح اللوحة فقط
  blank(now) {
    return { v: 1, dev: '', tok: '', trial: 0, lock: '', wall: +now, tam: 0, tries: {}, read: [], hide: [], gem: '',
      ads: [{ id: 1, t: 'تحديث سعر البنك المركزي العراقي', m: 'يمكنك مزامنة سعر صرف الدولار الرسمي من لوحة المدير وتحويل صافي الربح والمصاريف بنقرة واحدة.', k: 'TEXT', u: '', at: +now, end: +now + 30 * DAY }],
      sup: [{ id: 1, n: 'الدعم الفني الرئيسي', p: '07700001122' }, { id: 2, n: 'إدارة التفعيل والاشتراكات', p: '07800003344' }],
      adm: null, gens: [], fraud: [], defA: 1000, defC: 300 };
  },
  async wrap(secret, bytes, salt, iv) {   // قفل بايتات بكلمة سر
    const s = salt || crypto.getRandomValues(new Uint8Array(16)), v = iv || crypto.getRandomValues(new Uint8Array(12));
    const m = await crypto.subtle.importKey('raw', enc(secret), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: s, iterations: 600000, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return salt ? crypto.subtle.decrypt({ name: 'AES-GCM', iv: v }, k, bytes) : [b64(s), b64(v), b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: v }, k, bytes))].join('.');
  },
  async unwrap(secret, pack) { const [s, v, d] = pack.split('.').map(unb); try { return await R.wrap(secret, d, s, v); } catch (e) { return null; } },
  async use(raw) { R.key = await crypto.subtle.importKey('pkcs8', raw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']); },
  async sign(o) { const p = enc(JSON.stringify(o)); return 'AMP-' + b64(p) + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, R.key, p)); },
  async read(tok) {
    try {
      const [p, s] = tok.replace(/^AMP-/, '').split('.').map(unb), k = await crypto.subtle.importKey('raw', unb(PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, s, p)) return null;
      return JSON.parse(new TextDecoder().decode(p));
    } catch (e) { return null; }
  },
  // حالة الحساب الآن
  state(now) {
    const P = R.P, l = R.lic, s = { on: false, ro: false, why: '', trial: false, ed: '', exp: 0, amps: 0, cust: 0, ai: false };
    if (l) {
      const g = P.gens.find(x => x.id === l.g);
      Object.assign(s, { ed: l.e, exp: l.x, amps: l.a, cust: l.c, ai: !!l.i });
      if (g && !g.on) s.why = 'تم تقييد إدارة الحساب من إدارة التطبيق — بياناتك وديونك محفوظة بالكامل (للقراءة فقط) ويمكنك حفظ نسخة احتياطية منها على السحابة.';
      else if (l.e === 'L' && now > l.x) s.why = 'انتهى اشتراك النسخة المرتبطة — التطبيق في وضع القراءة فقط. بياناتك محفوظة بالكامل لحين التجديد.';
    } else if (P.trial) {
      Object.assign(s, { trial: true, exp: P.trial + 2 * DAY, amps: P.defA, cust: 20 });
      if (now > s.exp) s.why = TRIAL_END;
    } else return s;
    if (P.lock) s.why = P.lock;
    s.ro = !!s.why; s.on = !s.ro; return s;
  },
  // تغيير تاريخ الهاتف للخلف: مهلة ساعة ثم قفل. يرجع الدقائق المتبقية
  clock(now) {
    const P = R.P; if (P.lock || !(P.trial || R.lic)) return 0;
    if (+now >= P.wall - 6e5) { P.wall = Math.max(P.wall, +now); P.tam = 0; return 0; }
    if (!P.tam || now < P.tam) { P.tam = +now; R.fraud('تم رصد تغيير تاريخ الهاتف للخلف'); }
    const left = Math.ceil((P.tam + 36e5 - now) / 6e4); if (left > 0) return left;
    P.lock = 'انتهت مهلة تصحيح التاريخ — يرجى إدخال رمز تفعيل جديد'; P.tam = 0; R.fraud('تلاعب بتاريخ الهاتف وانتهاء مهلة الساعة'); return 0;
  },
  fraud(why, who) { R.P.fraud.unshift({ id: Date.now() + Math.random(), t: Date.now(), why, who: who || '', dev: R.P.dev }); R.P.fraud.length = Math.min(R.P.fraud.length, 100); },
  // خمس محاولات ثم انتظار يتضاعف
  wait(k, now) { const t = R.P.tries[k]; return t && t.until > now ? Math.ceil((t.until - now) / 1000) : 0; },
  miss(k, now) { const t = R.P.tries[k] = R.P.tries[k] || { n: 0, r: 0, until: 0 }; if (++t.n >= 5) { t.n = 0; t.until = +now + 3e4 * 2 ** Math.min(t.r++, 6); return 0; } return 5 - t.n; },
  ok(k) { delete R.P.tries[k]; },
  async activate(text, now) {
    const P = R.P, m = String(text).trim().replace(/\s+/g, '').match(/(?:#t=|^)(AMP-[A-Za-z0-9_-]{40,}\.[A-Za-z0-9_-]{80,})$/), short = String(text).trim().toUpperCase();
    let tok = m && m[1];
    if (!tok) {
      if (!/^AMP-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(short)) throw Error('صيغة رمز التفعيل غير صحيحة. الصق الرمز كاملاً كما أرسلته لك الإدارة');
      const g = P.gens.find(x => x.id === short); if (!g) { R.fraud('محاولة تفعيل برمز غير مسجّل: ' + short); throw Error('رمز التفعيل غير مسجّل في النظام. تواصل مع الإدارة للحصول على رمز معتمد.'); }
      tok = g.tok;
    }
    const l = await R.read(tok); if (!l) { R.fraud('محاولة تفعيل برمز غير مسجّل'); throw Error('رمز التفعيل غير مسجّل في النظام. تواصل مع الإدارة للحصول على رمز معتمد.'); }
    const g = P.gens.find(x => x.id === l.g); if (g && !g.on) throw Error('هذا الحساب موقوف من الإدارة');
    if (l.d !== P.dev) { R.fraud('محاولة استخدام رمز مفعّل على جهاز آخر (' + l.d + ')', l.n); throw Error('هذا الرمز مرتبط بجهاز آخر. اطلب من الإدارة فصل الهاتف القديم.'); }
    if (l.e === 'L' && now > l.x) throw Error('انتهت صلاحية هذا الرمز. تواصل مع الإدارة لتجديد الاشتراك.');
    if (R.lic && l.t < R.lic.t) throw Error('هذا رمز قديم، وعندك رمز أحدث منه');
    if (P.lock && tok === P.tok) throw Error('هذا الرمز مستعمل سابقاً. اطلب رمزاً جديداً من الإدارة.');
    P.tok = tok; R.lic = l; P.lock = ''; P.tam = 0; P.wall = +now; return l;
  },
  async issue(g, now) { g.tok = await R.sign({ g: g.id, n: g.n, p: g.p, e: g.e, x: g.x, a: g.a, c: g.c, i: g.ai ? 1 : 0, d: g.d, t: +now }); if (R.lic && R.lic.g === g.id && g.d === R.P.dev) { R.P.tok = g.tok; R.lic = await R.read(g.tok); } },
  async unlockCode(req) { const k = await crypto.subtle.importKey('raw', enc('ampere-web-unlock-1'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return 'UNL-' + four(hex(await crypto.subtle.sign('HMAC', k, enc(req))).slice(0, 8)); },
  async boot(saved, now) {
    const P = R.P = Object.assign(R.blank(now), saved || {}); let m = {}; try { m = JSON.parse(localStorage.getItem('ampere-j') || '{}'); } catch (e) {}
    P.dev = P.dev || (/^[0-9A-F]{12}$/.test(m.d) ? m.d : hex(crypto.getRandomValues(new Uint8Array(6)))); if (!P.trial && m.t > 0) P.trial = +m.t;
    R.mirror(); R.lic = P.tok ? await R.read(P.tok) : null; if (R.lic && R.lic.d !== P.dev) R.lic = null;
  },
  mirror() { try { localStorage.setItem('ampere-j', JSON.stringify({ d: R.P.dev, t: R.P.trial })); } catch (e) {} },
};
