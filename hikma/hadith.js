// كتب الحديث وبحث الرواية، ومعها قارئ كتب طلبة العلم وملا صدرا. الملفات من .dev/hikma/hadith.py و ilm.py
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const nM = (n) => n === 1 ? "موضع واحد" : n === 2 ? "موضعان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " مواضع" : " موضعًا");
  // المفتاح، العنوان، المؤلف، الوفاة، القسم، الطبعة التي أُخذ منها الترقيم، ملاحظة
  const B = [
    ["bukhari", "صحيح البخاري", "محمد بن إسماعيل البخاري", "ت ٢٥٦ هـ", 0, "دار ابن كثير، ١٤٠٧ هـ"],
    ["muslim", "صحيح مسلم", "مسلم بن الحجاج", "ت ٢٦١ هـ", 0, "دار إحياء التراث العربي"],
    ["dawud", "سنن أبي داود", "أبو داود السجستاني", "ت ٢٧٥ هـ", 0, "دار الفكر"],
    ["tirmidhi", "سنن الترمذي", "محمد بن عيسى الترمذي", "ت ٢٧٩ هـ", 0, "دار إحياء التراث العربي"],
    ["nasai", "سنن النسائي", "أحمد بن شعيب النسائي", "ت ٣٠٣ هـ", 0, "مكتب المطبوعات الإسلامية، ١٤٠٦ هـ"],
    ["maja", "سنن ابن ماجه", "ابن ماجه القزويني", "ت ٢٧٣ هـ", 0, "دار الفكر"],
    ["kafi", "الكافي", "الشيخ الكليني", "ت ٣٢٩ هـ", 0, "دار الكتب الإسلامية، طهران"],
    ["faqih", "من لا يحضره الفقيه", "الشيخ الصدوق", "ت ٣٨١ هـ", 0, "الشيخ علي أكبر الغفاري، الثانية"],
    ["tahdhib", "تهذيب الأحكام", "الشيخ الطوسي", "ت ٤٦٠ هـ", 0, "دار الكتب الإسلامية"],
    ["istibsar", "الاستبصار", "الشيخ الطوسي", "ت ٤٦٠ هـ", 0, "دار الكتب الإسلامية"],
    ["bihar", "بحار الأنوار", "العلامة المجلسي", "ت ١١١١ هـ", 0, "مؤسسة الوفاء، ١٤٠٣ هـ", "المجلدات ١ إلى ١٠٧، عدا المجلد ١٠٣ فهو غير موجود في المصدر، والباقي فهارس."]];
  // التقسيم بالمذهب في كل الأقسام (طلب الشيخ ٢٠٢٧-٠١-٠١)، ثم بسنة الوفاة داخل كل مذهب. كتاب جديد لمؤلف جعفري يُضاف مفتاحه هنا
  const MZ = [[1, "المذهب الجعفري"], [0, "المذاهب الأخرى"]], JF = new Set("kafi faqih tahdhib istibsar bihar lumca sharaic makasib kifaya usul sahifa mazar iqbal kafcami yacqubi irshad luhuf ashura arbain muqarram muthir nassar abuhubb anwar tahdhibakh makarim jamic asfar mabda mashacir shawahid kasr sadratafsir".split(" "));
  // ١ جعفري، ٠ غيره، null للنحو والمنطق فلا مذهب لهما
  const mz = (k) => { const b = X.find((x) => x[0] === k); return b && (b[4] === 0 || b[4] === 3) ? null : +JF.has(k); };
  const yr = (d) => +d.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).match(/\d+/) || 0, byY = (L) => [...L].sort((a, b) => yr(a[3]) - yr(b[3]));
  // كتب ليست من الحديث: [المفتاح، العنوان، المؤلف، الوفاة، الرف، الطبعة، ملاحظة، القسم]. ما قبل S من الرفوف لطلبة العلم
  const XG = ["النحو", "متون الفقه", "أصول الفقه", "المنطق", "كتب ملا صدرا", "كتب الأدعية والزيارات", "السيرة والتاريخ", "الأخلاق", "النعي والمراثي"], FQ = "فقه وأصوله";
  const X = [
    ["lumca", "اللمعة الدمشقية", "الشهيد الأول", "ت ٧٨٦ هـ", 1, "", "", FQ],
    ["sharaic", "شرائع الإسلام", "المحقق الحلي", "ت ٦٧٦ هـ", 1, "", "", FQ],
    ["makasib", "المكاسب", "الشيخ مرتضى الأنصاري", "ت ١٢٨١ هـ", 1, "لجنة تحقيق تراث الشيخ الأعظم", "الكتاب كاملًا: المكاسب المحرمة، ثم البيع، ثم الخيارات.", FQ],
    ["kifaya", "كفاية الأصول", "الآخوند الخراساني", "ت ١٣٢٩ هـ", 2, "مؤسسة آل البيت", "", FQ],
    ["usul", "أصول الفقه", "الشيخ محمد رضا المظفر", "ت ١٣٨٣ هـ", 2, "مؤسسة النشر الإسلامي، قم", "", FQ],
    ["quduri", "مختصر القدوري", "أبو الحسين القدوري", "ت ٤٢٨ هـ", 1, "", "", FQ],
    ["hidaya", "الهداية شرح بداية المبتدي", "برهان الدين المرغيناني", "ت ٥٩٣ هـ", 1, "دار إحياء التراث العربي", "", FQ],
    ["risala", "الرسالة", "ابن أبي زيد القيرواني", "ت ٣٨٦ هـ", 1, "دار الفكر", "", FQ],
    ["khalil", "مختصر خليل", "خليل بن إسحاق الجندي", "ت ٧٦٧ هـ", 1, "دار الحديث، القاهرة", "", FQ],
    ["shujac", "الغاية والتقريب", "القاضي أبو شجاع", "ت ٥٩٣ هـ", 1, "عالم الكتب", "", FQ],
    ["minhaj", "منهاج الطالبين", "محيي الدين النووي", "ت ٦٧٦ هـ", 1, "دار الفكر", "", FQ],
    ["cumda", "عمدة الفقه", "ابن قدامة المقدسي", "ت ٦٢٠ هـ", 1, "المكتبة العصرية", "", FQ],
    ["zad", "زاد المستقنع", "شرف الدين الحجاوي", "ت ٩٦٨ هـ", 1, "دار الوطن، الرياض", "", FQ],
    ["waraqat", "الورقات", "إمام الحرمين الجويني", "ت ٤٧٨ هـ", 2, "", "", FQ],
    ["ajrum", "الآجرومية", "ابن آجُرّوم الصنهاجي", "ت ٧٢٣ هـ", 0, "دار الصميعي", "المتن الذي شرحته «التحفة السنية».", "لغة ونحو"],
    ["qatr", "شرح قطر الندى", "ابن هشام الأنصاري", "ت ٧٦١ هـ", 0, "محمد محيي الدين عبد الحميد", "حرف «ص» للمتن، وحرف «ش» للشرح، وكلاهما لابن هشام.", "لغة ونحو"],
    ["caqil", "شرح ابن عقيل على الألفية", "بهاء الدين ابن عقيل", "ت ٧٦٩ هـ", 0, "محمد محيي الدين عبد الحميد", "", "لغة ونحو"],
    ["alfiyya", "ألفية ابن مالك", "ابن مالك الأندلسي", "ت ٦٧٢ هـ", 0, "دار التعاون", "", "لغة ونحو"],
    ["wusul", "منهاج الوصول إلى علم الأصول", "القاضي البيضاوي", "ت ٦٨٥ هـ", 2, "", "", FQ],
    ["lumac", "اللمع في أصول الفقه", "أبو إسحاق الشيرازي", "ت ٤٧٦ هـ", 2, "", "", FQ],
    ["tajrid", "تجريد المنطق", "نصير الدين الطوسي", "ت ٦٧٢ هـ", 3, "", "", "منطق"],
    ["muzaffar", "المنطق", "الشيخ محمد رضا المظفر", "ت ١٣٨٣ هـ", 3, "مؤسسة النشر الإسلامي، قم", "سقطت من النسخة الرقمية رموز قليلة في بحثي النسب الأربع وعكس النقيض، فراجع فيهما النسخة المطبوعة.", "منطق"],
    ["qawacid", "القواعد الجلية في شرح الشمسية", "العلامة الحلي", "ت ٧٢٦ هـ", 3, "مؤسسة النشر الإسلامي، قم", "ما بعد «قال» من الرسالة الشمسية لنجم الدين الكاتبي (ت ٦٧٥ هـ)، وما بعد «أقول» شرح العلامة الحلي.", "منطق"],
    ["isaghuji", "إيساغوجي", "أثير الدين الأبهري", "ت ٦٦٣ هـ", 3, "ويكي مصدر", "", "منطق"],
    ["sullam", "السلم المنورق", "عبد الرحمن الأخضري", "ت ٩٨٣ هـ", 3, "ويكي مصدر", "", "منطق"],
    ["sahifa", "الصحيفة السجادية", "الإمام زين العابدين", "ت ٩٥ هـ", 5, "مؤسسة الإمام زيد بن علي الثقافية", "", "أدعية وزيارات"],
    ["mazar", "المزار الكبير", "محمد بن المشهدي", "ت ٦١٠ هـ", 5, "نشر القيوم", "", "أدعية وزيارات"],
    ["iqbal", "إقبال الأعمال", "السيد ابن طاووس", "ت ٦٦٤ هـ", 5, "مكتب الإعلام الإسلامي", "", "أدعية وزيارات"],
    ["adhkar", "الأذكار", "محيي الدين النووي", "ت ٦٧٦ هـ", 5, "", "", "أدعية وزيارات"],
    ["kafcami", "المصباح", "تقي الدين الكفعمي", "ت ٩٠٥ هـ", 5, "", "", "أدعية وزيارات"],
    ["sira", "السيرة النبوية", "عبد الملك بن هشام", "ت ٢١٣ هـ", 6, "مصطفى الحلبي، القاهرة", "هذّب فيها ابن هشام سيرة محمد بن إسحاق. وقيل: توفي ابن هشام سنة ٢١٨ هـ.", "سيرة وتاريخ"],
    ["shamail", "الشمائل المحمدية", "محمد بن عيسى الترمذي", "ت ٢٧٩ هـ", 6, "", "أوصاف النبي صلى الله عليه وآله وأخلاقه.", "سيرة وتاريخ"],
    ["yacqubi", "تاريخ اليعقوبي", "أحمد بن أبي يعقوب", "ت ٢٩٢ هـ", 6, "دار صادر، بيروت", "أول الكتاب مفقود من المخطوط، فيبدأ من خبر آدم وحواء.", "سيرة وتاريخ"],
    ["irshad", "الإرشاد", "الشيخ المفيد", "ت ٤١٣ هـ", 6, "مؤسسة آل البيت", "في سيرة الإمام علي والأئمة من ولده عليهم السلام.", "سيرة وتاريخ"],
    ["luhuf", "اللهوف على قتلى الطفوف", "السيد ابن طاووس", "ت ٦٦٤ هـ", 6, "", "في مقتل الإمام الحسين عليه السلام.", "سيرة وتاريخ"],
    ["ashura", "المقتل يوم عاشوراء", "من اللهوف وبحار الأنوار", "", 8, "", "مقتل الإمام الحسين عليه السلام مشهدًا بعد مشهد، من عصر تاسوعاء إلى وداع زينب جسد أخيها.", "نعي ومراثٍ"],
    ["arbain", "مقتل الأربعين", "من اللهوف وبحار الأنوار والمزار الكبير", "", 8, "", "مسير السبايا إلى الكوفة والشام، ثم رجوعهم إلى كربلاء والمدينة، وزيارة الأربعين.", "نعي ومراثٍ"],
    ["muqarram", "مقتل الحسين (المقرّم)", "السيد عبد الرزاق المقرّم", "ت ١٣٩١ هـ", 8, "مؤسسة الخرسان، بيروت", "المقتل كاملًا، من الخروج من المدينة إلى رجوع السبايا إليها، وفي أوله دراسة للنهضة، وفي آخره المراثي.", "نعي ومراثٍ"],
    ["khwarizmi", "مقتل الحسين (الخوارزمي)", "الموفق بن أحمد الخوارزمي", "ت ٥٦٨ هـ", 8, "", "مجلدان في خمسة عشر فصلًا: أوله في فضائل النبي وأهل بيته عليهم السلام، ويبدأ خبر المسير إلى كربلاء من الفصل الحادي عشر.", "نعي ومراثٍ"],
    ["muthir", "مثير الأحزان", "ابن نما الحلي", "ت ٦٤٥ هـ", 8, "", "في مقتل الإمام الحسين عليه السلام.", "نعي ومراثٍ"],
    ["nassar", "النصاريات", "الشيخ محمد بن نصار", "ت ١٢٩٢ هـ", 8, "", "نعي باللهجة الدارجة، وفي آخره قطع لشعراء آخرين. أسماء المشاهد في أول الكتاب وضعها الموقع.", "نعي ومراثٍ"],
    ["abuhubb", "مراثي الشيخ محسن أبو الحب", "الشيخ محسن أبو الحب", "ت ١٣٠٥ هـ", 8, "", "مختارات من ديوانه في رثاء أهل البيت عليهم السلام وأنصارهم.", "نعي ومراثٍ"],
    ["anwar", "الأنوار القدسية", "الشيخ محمد حسين الأصفهاني", "ت ١٣٦١ هـ", 8, "", "مختارات من ديوانه: مواضع الرثاء لكل إمام، ولزينب وشهداء كربلاء عليهم السلام.", "نعي ومراثٍ"],
    ["tahdhibakh", "تهذيب الأخلاق", "أبو علي مسكويه", "ت ٤٢١ هـ", 7, "", "", "أخلاق وتربية"],
    ["adab", "أدب الدنيا والدين", "أبو الحسن الماوردي", "ت ٤٥٠ هـ", 7, "", "", "أخلاق وتربية"],
    ["makarim", "مكارم الأخلاق", "الحسن بن الفضل الطبرسي", "ت ٥٤٨ هـ", 7, "", "", "أخلاق وتربية"],
    ["jamic", "جامع السعادات", "الشيخ محمد مهدي النراقي", "ت ١٢٠٩ هـ", 7, "", "", "أخلاق وتربية"],
    ["asfar", "الأسفار الأربعة", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "دار إحياء التراث العربي، تسعة مجلدات", "اسمه الكامل: الحكمة المتعالية في الأسفار العقلية الأربعة. حُذفت تعليقات الشراح، وقد يبقى منها شيء يسير داخل المتن في هذه النسخة الرقمية.", "فلسفة"],
    ["mabda", "المبدأ والمعاد", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "السيد جلال الدين الآشتياني", "", "فلسفة"],
    ["mashacir", "المشاعر", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "", "", "فلسفة"],
    ["shawahid", "الشواهد الربوبية", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "", "", "فلسفة"],
    ["kasr", "كسر أصنام الجاهلية", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "", "ردّ فيه المؤلف على من يدّعون التصوف وهم يجهلون الشريعة.", "فلسفة"],
    ["sadratafsir", "تفسير القرآن الكريم", "ملا صدرا الشيرازي", "ت ١٠٥٠ هـ", 4, "", "فسّر المؤلف سورًا وآيات مختارة، ولم يفسّر القرآن كله.", "تفسير"]];
  const S6 = 4, XD = "../ilm/", isX = (k) => X.some((b) => b[0] === k), dir = (k) => isX(k) ? XD : "";
  const libOf = (k) => { const b = X.find((x) => x[0] === k); return b ? (b[4] < S6 ? "talaba" : b[4] === S6 ? "sadra" : b[4] > 5 ? "sira" : "adiya") : ""; };
  const bk = (k) => B.find((b) => b[0] === k) || X.find((b) => b[0] === k);
  const vp = (v, p) => !p ? "" : (v ? `ج ${ar(v)} ` : "") + `ص ${ar(p)}`;
  const V = document.currentScript.src.split("?")[1] || "", box = {};
  const get = (p, bin) => box[p] || (box[p] = fetch("hadith/" + p + "?" + V).then((r) => { if (!r.ok) throw 0; return bin ? r.arrayBuffer() : r.json(); }).catch((e) => { delete box[p]; throw e; }));
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد المحاولة.</p>', WAIT = '<p class="wait">جارٍ التحميل…</p>';

  // الفهرس مع رقم أول فقرة في كل قسم
  const idx = async (k) => { const I = await get(dir(k) + k + ".json"); if (!I.from) { let n = 0; I.from = I.map((x) => { const a = n; n += x[6]; return a; }); } return I; };
  const name = (I, i) => { let j = i; while (j && !I[j][0]) j--; return I[j][1] + (j < i ? " (تابع)" : ""); };
  const kit = (I, i) => { while (i && I[i][0] !== 1) i--; return i; };

  $("#hdL").innerHTML = MZ.map(([g, n]) => `<h3>كتب ${n}</h3><div class="tg">${byY(B).filter((b) => mz(b[0]) === g).map((b) => `<a class="book" href="#hb-${b[0]}">${jild(B.indexOf(b), b[1], b[2], b[3])}</a>`).join("")}</div>`).join("");

  // نبذة المؤلف، وافق الشيخ على نصها
  const NB = {
    "محمد بن إسماعيل البخاري": "ولد في بخارى سنة ١٩٤ هـ، وتوفي قرب سمرقند سنة ٢٥٦ هـ. رحل في طلب الحديث، وجمع صحيحه في نحو ست عشرة سنة.",
    "محيي الدين النووي": "ولد في نوى بالشام سنة ٦٣١ هـ، وتوفي فيها سنة ٦٧٦ هـ. فقيه ومحدّث، له «منهاج الطالبين» و«رياض الصالحين» و«الأذكار»." };
  // فصل يوم عاشوراء في كتب المقتل، يبرز بين الفصول: [رقمه، الرابط المباشر إلى أول المقتل]
  const MQT = { khwarizmi: [21, "h-khwarizmi-21-16"], muqarram: [82, "hb-muqarram-82"], luhuf: [3, "h-luhuf-3"], muthir: [3, "h-muthir-3"] };
  // صفحة كتاب: أقسامه، ثم أبواب القسم
  async function book(k, c) {
    const b = bk(k), here = location.hash, L = $("#hbL");
    $("#hbT").textContent = b[1]; $("#hbS").textContent = b[2] + (b[3] ? "، " + b[3] : ""); $("#hbA").textContent = NB[b[2]] || ""; $("#hbA").hidden = c !== "" || !NB[b[2]]; const lb = libOf(k); $("#hbB").href = c === "" ? "#" + (lb || "hadith") : "#hb-" + k;
    $("#hbB").textContent = c === "" ? (lb === "talaba" ? "→ رجوع إلى مكتبة طلبة العلم" : lb === "adiya" ? "→ رجوع إلى الأدعية والزيارات" : lb === "sira" ? "→ رجوع إلى السيرة والأخلاق" : lb ? "→ رجوع إلى مكتبة ملا صدرا" : "→ رجوع إلى كتب الحديث") : `→ رجوع إلى ${b[1]}`; $("#hbF").hidden = c !== ""; $("#hbF").dataset.k = k;
    $("#hbN").textContent = !b[3] ? `${b[6]} عناوين المشاهد وضعها الموقع، والنص حرفي من الكتب المذكورة، ومصدر كل مشهد وصفحته في آخره. للنقل العلمي ارجع إلى الطبعة المحقّقة.` : `${b[5] === "ويكي مصدر" ? "النص من ويكي مصدر، بلا أرقام صفحات." : b[5] ? `الترقيم على طبعة ${b[5]}.` : "الترقيم على الطبعة التي أُخذ منها النص الرقمي."} ${b[6] || ""}${lb ? " المتن وحده بلا حواشي المحققين" + (b[5] === "ويكي مصدر" ? "." : b[2].includes("المظفر") || ["qawacid", "shawahid", "kasr", "muqarram", "khwarizmi"].includes(k) ? "، من مكتبة أهل البيت ablibrary.net." : "، من مدوّنة OpenITI.") + " العناوين المنتهية بنقاط مختصرة من أول الفصل. للنقل العلمي ارجع إلى الطبعة المحقّقة." : ""}`; L.innerHTML = WAIT;
    try {
      const I = await idx(k); if (location.hash !== here) return;
      const end = (i) => { let j = i + 1; while (j < I.length && I[j][0] !== 1) j++; return j; };
      const on = MUTAA.last(k); const mq = MQT[k]; if (c === "") { L.innerHTML = (mq ? `<a class="mqG" href="#${mq[1]}"><b>اقرأ المقتل يوم عاشوراء ←</b></a>` : "") + (on ? `<p class="on2">${MUTAA.goOn(on)}<small>${esc(on.s)}</small></p>` : "") + I.map((x, i) => { if (x[0] !== 1) return ""; const e = end(i), n = I.slice(i + 1, e).filter((y) => y[0]).length; return `<a${mq && mq[0] === i ? ' class="mqC"' : ""} href="${n ? `#hb-${k}-${i}` : `#h-${k}-${i}`}">${mq && mq[0] === i ? "<i>هنا المقتل</i>" : ""}<b>${esc(ar(x[1]))}</b>${b[3] ? `<small>${n ? (n === 1 ? "باب واحد" : n === 2 ? "بابان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " أبواب" : n % 100 > 10 ? " بابًا" : " باب")) : "نص واحد"}${k === "bihar" ? "" : (x[3] ? "، " + vp(x[2], x[3]) : "")}</small>` : ""}</a>`; }).join(""); return; }
      const x = I[c]; if (!x || x[0] !== 1) { L.innerHTML = '<p class="wait">هذا القسم غير موجود.</p>'; return; }
      $("#hbS").textContent = ar(x[1]);
      L.innerHTML = I.slice(+c, end(+c)).map((y, j) => { const i = +c + j; if (!y[0] || (!j && y[4] < 0)) return ""; return y[4] < 0 ? `<h3>${esc(ar(y[1]))}</h3>` : `<a href="#h-${k}-${i}"><b>${esc(j ? ar(y[1]) : "أول الكتاب")}</b><small>${vp(y[2], y[3])}</small></a>`; }).join("");
    } catch (e) { if (location.hash === here) L.innerHTML = ERR; }
  }

  // صفحة القراءة
  async function read(k, i, p) {
    const W = $("#hT"), here = location.hash, b = bk(k); W.innerHTML = WAIT; $("#hR").href = "#hb-" + k;
    try {
      const I = await idx(k), x = I[i]; if (location.hash !== here) return;
      if (!x || x[4] < 0) { W.innerHTML = '<p class="wait">هذا الباب غير موجود.</p>'; return; }
      const T = (await get(`${dir(k)}${k}/${x[4]}.json`))[x[5]]; if (location.hash !== here) return;
      const c = kit(I, i), near = (d) => { let j = i + d; while (I[j] && I[j][4] < 0) j += d; return I[j] ? `<a class="btn" href="#h-${k}-${j}">${d < 0 ? "→ السابق" : "التالي ←"}</a>` : "<span></span>"; };
      $("#hR").href = `#hb-${k}-${c}`; let n = -1; const pg = (t) => `<p class="pg">صفحة ${ar(t)}</p>`;
      W.innerHTML = `<h2>${esc(ar(name(I, i)))}</h2><h3>${b[1]}${c !== i ? "، " + esc(ar(I[c][1])) : ""}${x[3] ? "، " + vp(x[2], x[3]) : ""}</h3>${ALWAN.html(k + "-" + i, T, p, esc, pg) || T.map((t) => typeof t === "number" ? pg(t) : `<p${++n === p ? ' class="on"' : ""}>${esc(t)}</p>`).join("")}<div class="nx">${near(-1)}${near(1)}</div>`;
      document.title = `${name(I, i)} — ${b[1]} — مكتبة سراج الألباب`;
      W.classList.remove("nai"); MAJLIS.naiBar(); SAWT.page(W); const o = W.querySelector(".lis") && W.querySelector(".on") ? W.querySelector(".lis") : W.querySelector("h4:has(+ .on)") || W.querySelector(".on"); if (o) { const go = () => scrollBy(0, o.getBoundingClientRect().top - $("#bar").offsetHeight - 40); let hand = 0; go(); for (const v of ["pointerdown", "wheel", "keydown"]) addEventListener(v, () => { hand = 1; }, { once: true, passive: true }); document.fonts.ready.then(() => { if (o.isConnected && !hand) go(); }); }
    } catch (e) { if (location.hash === here) W.innerHTML = ERR; }
  }

  // 🛑 نفس toks و h32 في hadith.py حرفيًا
  const M = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "ء": "" };
  const flat = (s) => s.replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱةىؤئء]/g, (c) => M[c]);
  const tok = (s) => (flat(s).match(/[\u0621-\u064A]{2,}/g) || []).map((w) => w[0] === "و" && w.length > 4 ? w.slice(1) : w);
  const h32 = (w) => { let x = 2166136261; for (let i = 0; i < w.length; i++) x = Math.imul(x ^ w.charCodeAt(i), 16777619) >>> 0; return x; };
  async function post(w, d = "") {
    const buf = await get(`${d}x/${h32(w) & 1023}.bin`, 1), n = new DataView(buf).getUint32(0, true), k = d + "x" + (h32(w) & 1023), H = box[k] || (box[k] = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)))), e = Object.hasOwn(H, w) && H[w], out = [];
    if (!e) return out;
    const U = new Uint8Array(buf, 4 + n); let p = e[0], u = 0;
    for (let i = 0; i < e[1]; i++) { let x = 0, s = 0, c; do { c = U[p++]; x |= (c & 127) << s; s += 7; } while (c & 128); out.push(u += x); }
    return out;
  }
  async function unit(u, m) {
    const k = Object.keys(m.base).filter((x) => m.base[x] <= u).sort((a, b) => m.base[b] - m.base[a])[0], I = await idx(k), n = u - m.base[k];
    let a = 0, z = I.length - 1; while (a < z) { const c = (a + z + 1) >> 1; if (I.from[c] <= n) a = c; else z = c - 1; }
    while (!I[a][6]) a--;
    const T = (await get(`${dir(k)}${k}/${I[a][4]}.json`))[I[a][5]]; let pg = I[a][3], j = -1, t = "";
    for (const x of T) if (typeof x === "number") pg = x; else if (++j === n - I.from[a]) { t = x; break; }
    const c = kit(I, a);
    return { k, t, href: `#h-${k}-${a}-${j}`, src: [bk(k)[1], c === a ? "" : ar(I[c][1]), ar(name(I, a)), vp(I[a][2], pg)].filter(Boolean).join("، ") };
  }
  const st = { q: "", k: "", n: 0 };
  // اقتطاع النص الطويل حول أول كلمة، وتلوين الكلمات بنصها الأصلي
  function show1(t, S) {
    const W = t.split(" "), hit = W.map((w) => tok(w).some((x) => S.has(x))); let a = 0, z = W.length;
    if (z > 130) { let best = 0, s = 0; for (let i = 0; i < z; i++) { s += hit[i] - (i >= 60 ? hit[i - 60] : 0); if (s > best) { best = s; a = Math.max(0, i - 80); } } z = Math.min(z, a + 110); }
    return (a ? "… " : "") + W.slice(a, z).map((w, i) => hit[a + i] ? `<mark>${esc(w)}</mark>` : esc(w)).join(" ") + (z < W.length ? " …" : "");
  }
  async function find(q, A, extra, lib) {
    const L0 = lib ? X.filter((b) => libOf(b[0]) === lib) : B, d = lib ? XD : "";
    const me = ++st.n; if (q !== st.q) { st.q = q; if (!st.keep) st.k = ""; } st.keep = 0;
    const W = [...new Set(tok(q))]; if (!W.length) { A.innerHTML = ""; return; }
    A.innerHTML = '<p class="wait">جارٍ البحث في ' + (lib ? "الكتب" : "كتب الحديث") + '…</p>';
    try {
      const m = await get(d + "m.json"), K = W.filter((w) => !m.stop.includes(w));
      if (me !== st.n) return;
      if (!K.length) { A.innerHTML = '<p class="wait">هذه الكلمات ترد في أكثر ' + (lib ? "الصفحات. أضف كلمة أوضح" : "الروايات. أضف كلمة تميّز الرواية") + '.</p>'; return; }
      const P = await Promise.all(K.map((w) => post(w, d))), C = new Map(); if (me !== st.n) return;
      const own = (u) => { let r = ""; for (const k in m.base) if (m.base[k] <= u && (!r || m.base[k] > m.base[r])) r = k; return r; }, ok = new Set(L0.map((b) => b[0]));
      P.forEach((l) => l.forEach((u) => (!lib || ok.has(own(u))) && C.set(u, (C.get(u) || 0) + 1)));
      let need = K.length, U = [...C].filter((x) => x[1] === need), near = false;
      if (!U.length && K.length > 2) { need--; near = true; U = [...C].filter((x) => x[1] === need); }
      U = U.map((x) => x[0]).sort((a, b) => a - b);
      const by = {}; U.forEach((u) => (by[own(u)] = by[own(u)] || []).push(u));
      if (st.k && !by[st.k]) st.k = "";
      // دور على الكتب، حتى تظهر الرواية بمصادرها المختلفة أولًا
      const L = [], G = st.k ? [by[st.k]] : L0.map((b) => by[b[0]]).filter(Boolean); for (let i = 0; L.length < (st.k ? by[st.k] : U).length; i++) G.forEach((g) => { if (g[i] !== undefined) L.push(g[i]); });
      const S = new Set(K), ph = " " + tok(q).join(" ") + " ", row = (r) => `<div class="rw"><a href="${r.href}"><span>${show1(ar(r.t), S)}</span><small>${esc(r.src)}</small></a><button class="btn" data-cp="${esc(r.t + "\n[" + r.src + "]")}">انسخ مع المصدر</button></div>`;
      let at = 0; const load = async (n) => { const R = await Promise.all(L.slice(at, at += n).map((u) => unit(u, m))); if (tok(q).length > 1) R.forEach((r) => (r.x = (" " + tok(r.t).join(" ") + " ").includes(ph) ? 1 : 0)); return R.sort((a, b) => (b.x || 0) - (a.x || 0)).map(row).join(""); };
      const h = U.length ? await load(24) : "", ex = extra ? await extra() : ""; if (me !== st.n) return;
      A.innerHTML = (U.length ? `<h3>${near ? "لم ترد كل الكلمات معًا، وهذه أقرب المواضع" : "وردت في " + nM(U.length)}</h3>${[...MZ, [null, ""]].map(([g, n]) => { const l = L0.filter((b) => by[b[0]] && mz(b[0]) === g); return l.length ? `${n ? `<p class="mzh">${n}</p>` : ""}<div class="ch">${l.map((b) => `<button data-b="${b[0]}" aria-pressed="${st.k === b[0]}">${b[1]} <i>${ar(by[b[0]].length)}</i></button>`).join("")}</div>` : ""; }).join("")}<div id="rwL">${h}</div>${L.length > at ? '<button class="btn gold" id="rwM">اعرض المزيد</button>' : ""}` : ex ? "" : `<p class="wait">${lib ? "لم ترد هذه الكلمات في هذه الكتب. جرّب كلمة واحدة أو كلمتين." : "لم نجد رواية بهذه الكلمات. جرّب كلمتين أو ثلاثًا من نصها."}</p>`) + (st.k ? "" : ex);
      const more = $("#rwM"); if (more) more.onclick = async () => { more.disabled = true; try { const t = await load(24); if (me === st.n) $("#rwL").insertAdjacentHTML("beforeend", t); } catch (e) {} more.disabled = false; if (at >= L.length) more.remove(); };
      A.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.b) { st.k = st.k === b.dataset.b ? "" : b.dataset.b; find(q, A, extra, lib); } if (b.dataset.cp) navigator.clipboard.writeText(b.dataset.cp).then(() => { b.textContent = "✓ نُسخت"; }, () => { b.textContent = "تعذّر النسخ"; }); };
    } catch (e) { if (me === st.n) A.innerHTML = ERR; }
  }
  window.HADITH = { MZ, mz, B, X: byY(X), XG, libOf, post, unit, tok, show1, get, book, read, find, has: (k) => !!bk(k), name: (k) => bk(k)[1], only(k) { st.k = k; st.keep = 1; }, stop() { st.n++; } };
})();
