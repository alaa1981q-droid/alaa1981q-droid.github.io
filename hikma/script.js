(function () {
  const S = window.SITE || SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  // ---------- المظهر (فاتح / داكن) ----------
  try {
    const saved = localStorage.getItem("theme");
    if (saved) document.documentElement.dataset.theme = saved;
  } catch (e) {}
  $("themeBtn").onclick = () => {
    const dark =
      document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  };

  // ---------- العنوان والمقدمة ----------
  document.title = S.siteName ? S.siteName + " — " + S.name : S.name + " — " + S.title;
  $("brand").textContent = S.siteName || S.name;
  $("heroName").textContent = S.name;
  $("heroTitle").textContent = S.title;
  $("heroIntro").textContent = S.intro;
  $("aboutText").textContent = S.about;

  const stats = [
    [S.books.length, "كتاب"],
    [S.stories.length, "قصة"],
    [S.videos.length, "عمل مونتاج"],
  ].filter(([n]) => n > 0);

  // قسم المونتاج يختفي تلقائيًا ما دامت قائمة الفيديوهات فارغة
  if (!S.videos.length) {
    $("editing").hidden = true;
    document.querySelectorAll('a[href="#editing"]').forEach((a) => (a.hidden = true));
  }
  $("stats").innerHTML = stats.map(([n, l]) => `<div><b>${ar(n)}</b><span>${l}</span></div>`).join("");

  // أغلفة صغيرة في الواجهة
  $("heroArt").innerHTML = S.books
    .slice(0, 3)
    .map((b) => `<div class="mini cover">${coverInner(b)}</div>`)
    .join("");

  // ---------- المهارات ----------
  $("skills").innerHTML = S.skills
    .map((k) => `<div class="skill reveal"><div class="ic">${esc(k.icon)}</div><h3>${esc(k.name)}</h3><p>${esc(k.desc)}</p></div>`)
    .join("");
  $("tools").innerHTML = (S.tools || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");

  // ---------- الكتب ----------
  function coverInner(b) {
    if (b.cover) return `<img src="images/${esc(b.cover)}" alt="غلاف ${esc(b.title)}" loading="lazy">`;
    return `<div class="gen" style="background-color:${esc(b.color || "#7a2e1f")}">
        <div><div class="ttl">${esc(b.title)}</div><div class="rule"></div></div>
        <div class="au">${esc(S.name)}</div></div>`;
  }
  const cats = ["الكل", ...new Set(S.books.map((b) => b.category).filter(Boolean))];
  let currentCat = "الكل";
  function renderFilters() {
    $("bookFilters").innerHTML =
      cats.length > 2
        ? cats.map((c) => `<button class="${c === currentCat ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")
        : "";
  }
  function renderBooks() {
    const list = S.books.map((b, i) => [b, i]).filter(([b]) => currentCat === "الكل" || b.category === currentCat);
    $("shelf").innerHTML = list
      .map(
        ([b, i]) => `<button class="book reveal in" data-book="${i}">
          <div class="cover">${coverInner(b)}</div>
          <div class="book-meta"><h3>${esc(b.title)}</h3><span>${esc(b.category || "")}${b.year ? " · " + ar(b.year) : ""}</span></div>
        </button>`
      )
      .join("");
  }
  $("bookFilters").onclick = (e) => {
    const c = e.target.dataset.cat;
    if (!c) return;
    currentCat = c;
    renderFilters();
    renderBooks();
  };
  $("shelf").onclick = (e) => {
    const el = e.target.closest("[data-book]");
    if (!el) return;
    const b = S.books[+el.dataset.book];
    openModal(`<div class="m-book">
      <div class="cover">${coverInner(b)}</div>
      <div>
        <h2>${esc(b.title)}</h2>
        <div class="m-facts">
          ${b.category ? `<span>📚 ${esc(b.category)}</span>` : ""}
          ${b.year ? `<span>📅 ${ar(b.year)}</span>` : ""}
          ${b.pages ? `<span>📄 ${ar(b.pages)} صفحة</span>` : ""}
        </div>
        <p>${esc(b.desc)}</p>
        ${b.link ? `<a class="btn primary" href="${esc(b.link)}" target="_blank" rel="noopener">احصل على الكتاب ←</a>` : ""}
      </div></div>`);
  };
  renderFilters();
  renderBooks();

  // ---------- القصص ----------
  $("storyList").innerHTML = S.stories
    .map(
      (s, i) => `<article class="story reveal${s.cover ? " has-cover" : ""}">
        ${s.cover ? `<img class="story-cover" src="${esc(s.cover)}" alt="" loading="lazy">` : ""}
        <span class="tag">${esc(s.tag || "")}${s.date ? " · " + ar(s.date) : ""}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.excerpt)}</p>
        <button class="btn" data-story="${i}">اقرأ القصة</button>
      </article>`
    )
    .join("");
  $("storyList").onclick = (e) => {
    const el = e.target.closest("[data-story]");
    if (!el) return;
    const s = S.stories[+el.dataset.story];
    if (s.html) {
      openModal(`<div class="m-story"><span class="tag">${esc(s.tag || "")}</span><h2>${esc(s.title)}</h2><div class="body">${s.html}</div></div>`);
      return;
    }
    const paras = String(s.text || "").split(/\n\s*\n/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
    openModal(`<div class="m-story"><span class="tag">${esc(s.tag || "")}</span><h2>${esc(s.title)}</h2><div class="body">${paras}</div></div>`);
  };

  // ---------- المونتاج ----------
  function ytId(url) {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  $("reel").innerHTML = S.videos
    .map((v, i) => {
      const id = ytId(v.youtube);
      let screen;
      if (id) screen = `<div class="screen" data-yt="${id}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><span class="play"></span></div>`;
      else if (v.video) screen = `<div class="screen${v.vertical ? " tall" : ""}"><video src="videos/${esc(v.video)}" controls preload="metadata"></video></div>`;
      else screen = `<div class="screen"><div class="ph">ضع رابط يوتيوب لهذا العمل في ملف data.js</div></div>`;
      return `<div class="clip reveal">${screen}<span class="type">${esc(v.type || "")}</span><h3>${esc(v.title)}</h3><p>${esc(v.desc || "")}</p></div>`;
    })
    .join("");
  $("reel").onclick = (e) => {
    const sc = e.target.closest("[data-yt]");
    if (!sc) return;
    sc.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${sc.dataset.yt}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    sc.removeAttribute("data-yt");
  };

  // ---------- التواصل ----------
  const c = S.contact || {};
  const socials = [
    c.email && [`mailto:${c.email}`, "✉️ البريد"],
    c.whatsapp && [`https://wa.me/${c.whatsapp}`, "💬 واتساب"],
    c.instagram && [c.instagram, "📷 إنستغرام"],
    c.youtube && [c.youtube, "▶️ يوتيوب"],
    c.x && [c.x, "𝕏 إكس"],
    c.tiktok && [c.tiktok, "🎵 تيك توك: مدونة المطوري"],
    c.tiktokStories && [c.tiktokStories, "📖 تيك توك: قصص وروايات المطوري"],
  ].filter(Boolean);
  $("socials").innerHTML = socials.length
    ? socials.map(([h, l]) => `<a class="btn" href="${esc(h)}" target="_blank" rel="noopener">${l}</a>`).join("")
    : `<p class="empty-note">أضف روابط التواصل في ملف data.js لتظهر هنا.</p>`;
  $("foot").textContent = `© ${ar(new Date().getFullYear())} ${S.name} — جميع الحقوق محفوظة`;

  // ---------- النافذة ----------
  const modal = $("modal");
  function openModal(html) {
    $("modalBody").innerHTML = html;
    modal.showModal();
    modal.scrollTop = 0;
  }
  $("closeModal").onclick = () => modal.close();
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // ---------- ظهور تدريجي ----------
  const io = new IntersectionObserver(
    (ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
})();
