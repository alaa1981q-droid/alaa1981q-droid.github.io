// كل محتوى الموقع هنا. كتاب جديد = عنصر في books، وجزء جديد = سطر في parts.
// parts: [العنوان، التفاصيل، معرّف درايف أو رابط الملف]
const M = "/usool-deeni/mawqi/";
const SITE = {
  // استقبال كتب الزوار: فارغ = الصفحة ظاهرة والإرسال مقفول («يُفتح قريبًا»)
  gh: "https://github.com/alaa1981q-droid/alaa1981q-droid.github.io/releases/download/",
  upload: "https://script.google.com/macros/s/AKfycbxVoySb9NdSsiYE0UP10iTceZGUmIVd3gS5_5YVTYd9-msroNoqbCjwsp8ocOLh1sIR/exec",
  cats: ["عقيدة", "تفسير", "منطق وفلسفة", "علم النفس", "قصص", "للصغار"],
  books: [
    { id: "tawhid", title: "في كلّ شيء توحيد", by: "تأليف الشيخ علاء المطوري", cat: "عقيدة", cover: "images/book1.jpg",
      desc: "تأملات في دلالة الأشياء على الواحد.",
      parts: [["الجزء الأول", "17 فصلًا، 200 صفحة", "1zKcMIDKaWue_8qKkyXgC_1wwowgYRxbI"]] },
    { id: "aqida", title: "دروس في العقيدة", by: "تأليف الشيخ علاء المطوري", cat: "عقيدة", cover: "images/book6.jpg",
      desc: "مباحث مبسّطة في أصول الدين: التوحيد والعدل والنبوّة والإمامة والمعاد.",
      parts: [["الكتاب كاملًا", "298 صفحة", "1S3zeB0lpuKTl1F7aPjlOWVdICcRrQOy1"]] },
    { id: "ayat", title: "تفسير آيات التوحيد والعقيدة", by: "تأليف الشيخ علاء المطوري", cat: "تفسير", cover: "images/book3.jpg",
      desc: "قراءة الآيات القرآنية بعين التوحيد، في مجلّدات.",
      parts: [
        ["المجلّد الأول: سورة التوحيد", "17 درسًا، 130 صفحة", "1AxMS4deiy0LQFDyEy8lt2bdw5UmXi7vF"],
        ["المجلّد الثاني: آية الكرسي", "14 درسًا، 121 صفحة", "1RmX3ouaHi9Njz6OqVtFxMs6_VG8_L9x6"],
        ["المجلّد الثالث: سورة الحمد", "26 درسًا، 234 صفحة", "10P1ro5AQssB8XuVxxQfgwEFFpUVN1T0K"],
        ["المجلّد الرابع: آيات من سورة الحديد", "18 درسًا، 124 صفحة", "1nX7GYJ9Xr0HBPhEJJFa3YcnG1sQYYZDg"],
        ["المجلّد الخامس: آيات من سورة الحشر", "22 درسًا، 138 صفحة", "1O4ypBhXWfyF8HHoc6rrp6JrBPoUr3Mt1"]] },
    { id: "tafsir", title: "دروس في تفسير القرآن", by: "إعداد الشيخ علاء المطوري", cat: "تفسير", cover: "images/tafsir_p1.jpg",
      desc: "شرحٌ لكتاب «التفسير المبين» للشيخ محمد جواد مغنية.",
      parts: [
        ["الجزء الأول", "25 درسًا", "1AkZoja3rQtX5co8oLfuWjRVdJ7-q2rvJ"],
        ["الجزء الثاني", "15 درسًا، 185 صفحة", "1knsWlTKQx85kzB_cvthZELB8QV_ztBx-"],
        ["الجزء الثالث", "25 درسًا، 260 صفحة", "1nEKjpiDRhIUZEfoRCCKsFTHj8Cx-UWIH"],
        ["الجزء الرابع", "15 درسًا، 172 صفحة", "1F2-SYHIgWmA-Tp9_p_6-wRtfxjcVyb1u"]] },
    { id: "mantiq", title: "شرح المنطق", by: "إعداد الشيخ علاء المطوري", cat: "منطق وفلسفة", cover: "images/mantiq.jpg",
      desc: "شرح كتاب «المنطق» للشيخ محمد رضا المظفر.",
      parts: [
        ["المجلّد الأول", "الدروس 1–25، 244 صفحة", M + "books/sharh-mantiq-juz1.pdf"],
        ["المجلّد الثاني", "الدروس 26–49، 215 صفحة", M + "books/sharh-mantiq-juz2.pdf"],
        ["المجلّد الثالث", "الدروس 50–89، 357 صفحة", M + "books/sharh-mantiq-juz3.pdf"],
        ["المجلّد الرابع", "الدروس 90–149، 239 صفحة", M + "books/sharh-mantiq-juz4.pdf"]] },
    { id: "nafs", title: "دروس في علم النفس", by: "تأليف الشيخ علاء المطوري", cat: "علم النفس", cover: "images/psych1.jpg",
      desc: "معرفة النفس، وبناء الشخصيّة، وتحليل الشخصيّات.",
      parts: [
        ["المجلّد الأول", "7 فصول، 152 صفحة", "12CES5Q5AJnYSEq6ZEglQINmj-YVd4uFY"],
        ["المجلّد الثاني: الطباع", "فصلان، 115 صفحة", "1-79hlclL5povkmtgnOj8NWM8fipOBt-s"]] },
    { id: "tayyib", title: "قصة الطيّب", by: "تأليف علاء المطوري", cat: "قصص", cover: "stories/tayyib.jpg",
      desc: "بيتٌ واحد وقلوبٌ شتّى، وسرٌّ دُفن تحت سقفه ثلاثين عامًا.",
      parts: [["القصة كاملة", "15 حلقة مصوّرة، 106 صفحات", M + "story/qissat-altayyib.pdf"]] },
    { id: "haq", title: "أنا على حق", by: "تأليف علاء المطوري", cat: "قصص", cover: "stories/ana-ala-haq.jpg",
      desc: "كلٌّ يرى نفسه على حق… لكن أيّ طريق هو الصواب؟",
      parts: [["القصة كاملة", "30 حلقة مصوّرة، 329 صفحة", "1PCXkkchP_EK8jfGchOj3CSM5JnVq_q3q"]] },
    { id: "usool", title: "أصول ديني الخمسة", by: "تأليف الشيخ علاء المطوري", cat: "للصغار", cover: "images/book7.jpg",
      desc: "رحلة ملوّنة للأطفال مع الصور والآيات والأسئلة.",
      parts: [["الكتاب كاملًا", "كتاب مصوّر", "1GJRIBwqXjFv9JjJ4SeRwHDlApZm-1HuN"]] },
    { id: "aarif", title: "أنا أعرف ديني", by: "تأليف الشيخ علاء المطوري", cat: "للصغار", cover: "images/book8.jpg",
      desc: "أصول الدين الخمسة للصغار بأسلوب بسيط.",
      parts: [["الكتاب كاملًا", "كتاب مصوّر", "1rTvqifSmAVZfcmGSxoJobywwk0KaEpd2"]] },
  ],
  // كتب المؤلفين الآخرين بعد موافقة الإدارة، بنفس شكل books
  others: [],
  about: [
    "أحببتُ العلوم العقلية منذ بداياتي، فتخصصتُ في المنطق والفلسفة، واخترتُ التدريس طريقًا لنشرها بين طلابها. وأمضيتُ في هذه المهنة قرابة عشرين عامًا.",
    "أما الكتابة فرفيقتي منذ الطفولة، ومنها خرجت كتبي وقصصي. ودفعني حبي لتعديل الصور والفيديوهات وترميمها، وولعي بالخدع البصرية خاصة، إلى دخول عالم المونتاج.",
  ],
  links: [ // رقم الهاتف لا يوضع هنا (الشيخ 2026-12-25)
    ["يوتيوب", "https://www.youtube.com/@jannati-kids"],
    ["تيك توك: مدونة المطوري", "https://www.tiktok.com/@almtory20"],
    ["تيك توك: قصص وروايات", "https://www.tiktok.com/@almutoori_stories"],
  ],
};
