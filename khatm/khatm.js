/* ختم «الشيخ علاء» — يظهر زغير بأسفل الصفحة الرئيسية للتطبيق.
   يختار النسخة البيضاء على الخلفية الغامقة، والكحلية على الفاتحة.
   الاستعمال: <script src="/khatm/khatm.js" data-home defer></script> + <div data-khatm></div> بآخر الواجهة الرئيسية
   (بلا data-home يطلع بآخر الصفحة — للمواقع ذات الصفحة الوحدة). ممنوع بلعبة شركة المقاولات */
(function () {
  if (window.__alaaKhatm) return; window.__alaaKhatm = 1;
  var me = document.currentScript, base = me ? me.src.replace(/[^\/]*$/, '') : '/khatm/';
  // (2026-12-21، الشيخ: «الختم بمكان واحد بس، الصفحة الرئيسية») التطبيق اللي يحط data-home على هذا السطر:
  // الختم يطلع بس داخل عنصر [data-khatm] بواجهته الرئيسية، وبباقي الصفحات ما يطلع.
  var HOME = !!(me && me.hasAttribute('data-home'));
  function rgb(el) {
    while (el) {
      var c = getComputedStyle(el).backgroundColor, m = c && c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return m.map(Number);
      el = el.parentElement;
    }
    return [255, 255, 255];
  }
  function isDark() {
    var b = document.body, s = getComputedStyle(b), c;
    // إذا الخلفية صورة أو تدرّج نشوف أول لون بيها
    var g = (s.backgroundImage || '').match(/rgba?\([^)]+\)|#[0-9a-f]{3,6}\b/i);
    if (rgb(b).join() === '255,255,255' && g) {
      var t = document.createElement('i'); t.style.color = g[0]; document.body.appendChild(t);
      c = getComputedStyle(t).color.match(/[\d.]+/g).map(Number); t.remove();
    } else c = rgb(b);
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) < 140;
  }
  function make() {
    var d = document.createElement('div');
    d.id = 'alaaKhatm';
    d.setAttribute('aria-label', 'الشيخ علاء');
    d.style.cssText = 'text-align:center;padding:6px 0 calc(12px + env(safe-area-inset-bottom,0px));clear:both;pointer-events:none;position:relative;z-index:1';
    var i = new Image();
    i.alt = 'الشيخ علاء';
    i.src = base + (isDark() ? 'white.png' : 'dark.png');
    i.style.cssText = 'height:42px;width:auto;opacity:.95;display:inline-block';
    i.onerror = function () { d.remove(); };
    d.appendChild(i);
    return d;
  }
  // إذا التطبيق بيه شريط ثابت جوّه الشاشة، نخلي الختم فوقه حتى ما ينغطّى
  function lift(k) {
    var h = 0, H = innerHeight;
    [].forEach.call(document.body.querySelectorAll('nav,footer,div,ul'), function (e) {
      if (e === k || k.contains(e)) return;
      var s = getComputedStyle(e);
      if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return;
      var r = e.getBoundingClientRect();
      if (r.height > 0 && r.height < H * 0.3 && r.bottom >= H - 2 && r.width > innerWidth * 0.6) h = Math.max(h, r.height);
    });
    k.style.marginBottom = h ? h + 'px' : '';
  }
  function put() {
    var b = document.body; if (!b) return;
    var host = document.querySelector('[data-khatm]') || (HOME ? null : b); // تطبيق يگدر يحدد مكانه بـ data-khatm
    var k = document.getElementById('alaaKhatm');
    if (!host) { if (k) k.remove(); return; }
    if (!(k && k.parentNode === host)) { if (k) k.remove(); k = make(); host.appendChild(k); }
    lift(k);
  }
  function go() {
    put();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(put, 300); })
      .observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', function () { clearTimeout(t); t = setTimeout(put, 300); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
