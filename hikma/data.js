// ===========================================================
//  ملف البيانات — عدّل هنا فقط لتغيير محتوى الموقع
//  (لا تحتاج للمس أي ملف آخر)
// ===========================================================

const SITE = {
  siteName: "بيت الحكمة", // اسم الموقع: يظهر في الشريط العلوي وعنوان المتصفح
  name: "الشيخ علاء المطوري",
  title: "أستاذ وباحث في العلوم العقلية",
  intro:
    "أدرّس المنطق والفلسفة منذ قرابة عشرين عامًا، وأكتب الكتب والقصص، وأصنع بالمونتاج خدعًا بصرية. هنا تجد أعمالي كلها في مكان واحد.",
  // صورتك الشخصية (اختياري): ضع ملف الصورة في مجلد images واكتب اسمه، أو اتركه فارغًا
  photo: "",
  about:
    "أحببتُ العلوم العقلية منذ بداياتي، فتخصصتُ في المنطق والفلسفة، واخترتُ التدريس طريقًا لنشرها بين طلابها. وأمضيتُ في هذه المهنة قرابة عشرين عامًا.\n\nأما الكتابة فرفيقتي منذ الطفولة، ومنها خرجت كتبي وقصصي. ودفعني حبي لتعديل الصور والفيديوهات وترميمها، وولعي بالخدع البصرية خاصة، إلى دخول عالم المونتاج.",

  skills: [
    { icon: "🧠", name: "تدريس المنطق والفلسفة", desc: "قرابة عشرين عامًا في تدريس العلوم العقلية وتبسيطها للطلاب." },
    { icon: "✍️", name: "تأليف الكتب", desc: "كتب تجمع بين الفكر والأسلوب السهل." },
    { icon: "📖", name: "كتابة القصص", desc: "أكتب القصص منذ الطفولة، بأسلوب سردي مشوّق." },
    { icon: "🎬", name: "المونتاج والخدع البصرية", desc: "مونتاج الفيديو، وتصميم الخدع البصرية والمؤثرات." },
    { icon: "🖼️", name: "ترميم الصور والفيديو", desc: "تعديل الصور والمقاطع القديمة وترميمها وإعادة الحياة إليها." },
  ],

  // أدوات المونتاج والبرامج (تظهر كشارات صغيرة)
  tools: ["Adobe Premiere Pro", "CapCut", "Adobe After Effects"],

  // ---------------- الكتب ----------------
  // cover: اسم ملف صورة الغلاف داخل مجلد images (اختياري — بدونه يُرسم غلاف تلقائي)
  // link: رابط الشراء أو التحميل (اختياري)
  books: [
    {
      title: "في كلّ شيء توحيد — الجزء الأول",
      year: "",
      category: "توحيد وعقيدة",
      pages: 200,
      cover: "book1.jpg",
      color: "#1f3a68",
      desc: "تأملات في دلالة الأشياء على الواحد، في سبعة عشر فصلًا.",
      link: "https://drive.google.com/file/d/1zKcMIDKaWue_8qKkyXgC_1wwowgYRxbI/view",
    },
    {
      title: "تفسير آيات التوحيد والعقيدة — المجلّد الأول: سورة التوحيد",
      year: "",
      category: "تفسير",
      pages: 130,
      cover: "book3.jpg",
      color: "#0d1530",
      desc: "تفسير سورة التوحيد في سبعة عشر درسًا.",
      link: "https://drive.google.com/file/d/1AxMS4deiy0LQFDyEy8lt2bdw5UmXi7vF/view",
    },
    {
      title: "تفسير آيات التوحيد والعقيدة — المجلّد الثاني: آية الكرسي",
      year: "",
      category: "تفسير",
      pages: 121,
      cover: "tafsir2.jpg",
      color: "#0d1530",
      desc: "شرح آية الكرسي في أربعة عشر درسًا.",
      link: "https://drive.google.com/file/d/1RmX3ouaHi9Njz6OqVtFxMs6_VG8_L9x6/view",
    },
    {
      title: "تفسير آيات التوحيد والعقيدة — المجلّد الثالث: سورة الحمد",
      year: "",
      category: "تفسير",
      pages: 234,
      cover: "tafsir3.jpg",
      color: "#0d1530",
      desc: "تفسير سورة الحمد في ستة وعشرين درسًا.",
      link: "https://drive.google.com/file/d/10P1ro5AQssB8XuVxxQfgwEFFpUVN1T0K/view",
    },
    {
      title: "دروس في العقيدة",
      year: "",
      category: "توحيد وعقيدة",
      pages: 298,
      cover: "book6.jpg",
      color: "#0b4a35",
      desc: "مباحث مبسّطة في أصول الدين: التوحيد والعدل والنبوّة والإمامة والمعاد.",
      link: "https://drive.google.com/file/d/1S3zeB0lpuKTl1F7aPjlOWVdICcRrQOy1/view",
    },
    {
      title: "دروس في تفسير القرآن — الجزء الأول",
      year: "",
      category: "تفسير",
      pages: 285,
      cover: "tafsir_p1.jpg",
      color: "#6b3d0a",
      desc: "شرحٌ لكتاب «التفسير المبين» للشيخ محمد جواد مغنية، في خمسة وعشرين درسًا.",
      link: "https://drive.google.com/file/d/1AkZoja3rQtX5co8oLfuWjRVdJ7-q2rvJ/view",
    },
    {
      title: "دروس في تفسير القرآن — الجزء الثاني",
      year: "",
      category: "تفسير",
      pages: 185,
      cover: "tafsir_p2.jpg",
      color: "#6b3d0a",
      desc: "تتمة الشرح من سورة البقرة ٨٧ إلى ١٩٥، في خمسة عشر درسًا.",
      link: "https://drive.google.com/file/d/1knsWlTKQx85kzB_cvthZELB8QV_ztBx-/view",
    },
    {
      title: "دروس في تفسير القرآن — الجزء الثالث",
      year: "",
      category: "تفسير",
      pages: 260,
      cover: "tafsir_p3.jpg",
      color: "#6b3d0a",
      desc: "تتمة الشرح من سورة البقرة ١٩٦ إلى آل عمران ٩١، في خمسة وعشرين درسًا.",
      link: "https://drive.google.com/file/d/1nEKjpiDRhIUZEfoRCCKsFTHj8Cx-UWIH/view",
    },
    {
      title: "دروس في تفسير القرآن — الجزء الرابع",
      year: "",
      category: "تفسير",
      pages: 172,
      cover: "tafsir_p4.jpg",
      color: "#6b3d0a",
      desc: "تتمة الشرح من سورة آل عمران ٩٢ إلى ١٩٣، في خمسة عشر درسًا.",
      link: "https://drive.google.com/file/d/1F2-SYHIgWmA-Tp9_p_6-wRtfxjcVyb1u/view",
    },
    {
      title: "دروس في علم النفس — المجلّد الأول",
      year: "",
      category: "علم النفس",
      pages: 152,
      cover: "psych1.jpg",
      color: "#4a2a7a",
      desc: "معرفة النفس، وبناء الشخصيّة، وتحليل الشخصيّات، في سبعة فصول.",
      link: "https://drive.google.com/file/d/12CES5Q5AJnYSEq6ZEglQINmj-YVd4uFY/view",
    },
    {
      title: "دروس في علم النفس — المجلّد الثاني",
      year: "",
      category: "علم النفس",
      pages: 115,
      cover: "psych2.jpg",
      color: "#4a2a7a",
      desc: "الطباع وإصلاح النفس وإظهار قواها، في فصلين.",
      link: "https://drive.google.com/file/d/1-79hlclL5povkmtgnOj8NWM8fipOBt-s/view",
    },
    {
      title: "أصول ديني الخمسة",
      year: "",
      category: "للصغار",
      pages: 43,
      cover: "book7.jpg",
      color: "#b8650b",
      desc: "رحلة ملوّنة للأطفال مع الصور والآيات والأسئلة.",
      link: "https://drive.google.com/file/d/1GJRIBwqXjFv9JjJ4SeRwHDlApZm-1HuN/view",
    },
    {
      title: "أنا أعرف ديني",
      year: "",
      category: "للصغار",
      pages: 24,
      cover: "book8.jpg",
      color: "#8a6a1c",
      desc: "أصول الدين الخمسة للصغار بأسلوب بسيط.",
      link: "https://drive.google.com/file/d/1rTvqifSmAVZfcmGSxoJobywwk0KaEpd2/view",
    },
  ],

  // ---------------- القصص ----------------
  // text: نص القصة كاملًا (افصل الفقرات بسطر فارغ)
  stories: [
    {
      title: "قصة الطيّب",
      date: "",
      tag: "رواية في خمس عشرة حلقة",
      excerpt: "بيتٌ واحد وقلوبٌ شتّى، وسرٌّ دُفن تحت سقفه ثلاثين عامًا.. حكاية عن الطيبة وأثرها في الناس.",
      cover: "stories/cover.jpg",
      // html: نص القصة منسّقًا بالحلقات والصور (يُعرض كما هو)
      html: "<div class=\"rich\" style=\"text-align:center\">\n<p class=\"by\">رواية اجتماعية إنسانية — تأليف: علاء المطوري</p>\n<p><img loading=\"lazy\" src=\"stories/cover.jpg\" alt=\"غلاف قصة الطيّب\" style=\"max-width:340px;width:100%;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.18)\"></p>\n<p>«الخير لا يضيع، قد يتأخر لكنه لا يضيع»</p>\n<p class=\"dl\"><a class=\"btn primary\" href=\"/usool-deeni/mawqi/story/qissat-altayyib.pdf\" target=\"_blank\" rel=\"noopener\" style=\"display:inline-block;margin:4px;padding:10px 22px;background:#1f5d3a;color:#fff;border-radius:999px;text-decoration:none\">اقرأ القصة أو حمّلها (PDF) ↗</a>\n</p>\n<p style=\"font-size:14px;opacity:.7\">تمهيد وخمس عشرة حلقة، مصوَّرة — ١٠٦ صفحة</p>\n</div>",
    },
  ],

  // ---------------- أعمال المونتاج ----------------
  // youtube: رابط الفيديو على يوتيوب (يُعرض داخل الموقع)
  // أو video: اسم ملف فيديو داخل مجلد videos
  videos: [
  ],

  // ---------------- التواصل ----------------
  // اترك أي رابط فارغًا ليختفي
  contact: {
    email: "",
    whatsapp: "9647729000455", // بدون + أو أصفار في البداية
    instagram: "",
    youtube: "https://www.youtube.com/@jannati-kids",
    x: "",
    tiktok: "https://www.tiktok.com/@almtory20",
    tiktokStories: "https://www.tiktok.com/@almutoori_stories",
  },
};
