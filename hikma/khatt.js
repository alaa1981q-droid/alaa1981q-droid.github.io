// حجم خط الجهاز: من كبّر الخط من إعدادات هاتفه أو لوحه تكبر الكتابة داخل التطبيق ولا تكبر البطاقات فتخرج الأسماء منها.
// هنا نقيس التكبير، ونعيد خط الشريط العلوي والواجهة إلى قياسه. صفحات القراءة تبقى مكبّرة كما يريد صاحب الجهاز.
(async function () {
  const F = '600 100px "IBM Plex Sans Arabic"', T = "سراج الألباب", W = 460.9;
  try { if (!(await document.fonts.load(F, T)).length) return; } catch (e) { return; }
  const s = document.createElement("span");
  s.textContent = T; s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;top:0;left:0;font:${F}`;
  document.body.append(s);
  const r = s.getBoundingClientRect().width / W; s.remove();
  document.documentElement.dataset.khatt = r.toFixed(2);
  if (!(r > 1.04 && r < 4)) return;
  const IN = ":where(#bar,#bar *,#hero,#hero *)", SZ = /(?:clamp|min|max|calc)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|[\d.]+px/;
  const parts = (t) => { let d = 0, p = [""]; for (const c of t) { if (c === "(") d++; if (c === ")") d--; if (c === "," && !d) p.push(""); else p[p.length - 1] += c; } return p; };
  const walk = (L) => [...L].map((x) => {
    if (x.cssRules && x.media) { const i = walk(x.cssRules); return i && `@media ${x.media.mediaText}{${i}}`; }
    if (!x.selectorText) return "";
    const v = x.style.fontSize || x.style.getPropertyValue("font"), m = SZ.exec(v);
    if (!m) return "";
    const q = parts(x.selectorText).map((t) => t.trim()).map((t) => t.includes("::") ? t.replace("::", IN + "::") : t + IN).join(",");
    return `${q}{font-size:calc(${m[0]} / ${r.toFixed(3)})${x.style.getPropertyPriority("font-size") ? "!important" : ""}}`;
  }).join("");
  const c = document.createElement("style");
  for (const h of document.styleSheets) if (h.href && h.href.includes("/styles.css")) c.textContent += walk(h.cssRules);
  // الشريط والواجهة يرثان خط الصفحة
  c.textContent += `#bar,#hero{font-size:calc(17px / ${r.toFixed(3)})}@media(min-width:1000px){#menu a{line-height:calc(30px / ${r.toFixed(3)})}}`;
  document.head.append(c);
})();
