// بيانات الملاعب المعروضة في قسم "ملاعب مميزة"
export const fields = [
  {
    id: 1,
    name: "ملعب نجوم القاهرة",
    where: "مدينة نصر، القاهرة",
    gov: "القاهرة",
    area: "مدينة نصر",
    tag: "خماسي",
    rating: "4.8",
    reviews: 212,
    price: 250,
    img: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=800&q=75",
    chips: [
      { icon: "fa-regular fa-lightbulb", text: "إضاءة" },
      { icon: "fa-solid fa-square-parking", text: "موقف سيارات" },
      { icon: "fa-solid fa-shirt", text: "غرف تغيير" },
    ],
  },
  {
    id: 2,
    name: "ملعب الكورنيش",
    where: "سموحة، الإسكندرية",
    gov: "الإسكندرية",
    area: "سموحة",
    tag: "سباعي",
    rating: "4.6",
    reviews: 148,
    price: 300,
    img: "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=800&q=75",
    chips: [
      { icon: "fa-regular fa-lightbulb", text: "إضاءة" },
      { icon: "fa-solid fa-square-parking", text: "موقف سيارات" },
      { icon: "fa-solid fa-shirt", text: "غرف تغيير" },
    ],
  },
  {
    id: 3,
    name: "ملعب الأهرام",
    where: "الدقي، الجيزة",
    gov: "الجيزة",
    area: "الدقي",
    tag: "خماسي",
    rating: "4.9",
    reviews: 327,
    price: 350,
    img: "https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=800&q=75",
    chips: [
      { icon: "fa-regular fa-lightbulb", text: "إضاءة" },
      { icon: "fa-solid fa-square-parking", text: "موقف سيارات" },
      { icon: "fa-solid fa-shirt", text: "غرف تغيير" },
    ],
  },
  {
    id: 4,
    name: "ملعب الدلتا",
    where: "حي الجامعة، المنصورة",
    gov: "المنصورة",
    area: "حي الجامعة",
    tag: "سباعي",
    rating: "4.7",
    reviews: 96,
    price: 180,
    img: "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?auto=format&fit=crop&w=800&q=75",
    chips: [
      { icon: "fa-regular fa-lightbulb", text: "إضاءة" },
      { icon: "fa-solid fa-square-parking", text: "موقف سيارات" },
      { icon: "fa-solid fa-shirt", text: "غرف تغيير" },
    ],
  },
];

// مباريات مفتوحة قريبة من اللاعب
export const openMatches = [
  {
    id: 1,
    fieldName: "ملعب نجوم القاهرة",
    location: "مدينة نصر، القاهرة",
    date: "الجمعة 4 ديسمبر",
    time: "8:00 م",
    playersNeeded: 3,
    format: "5 ضد 5",
    pricePerPlayer: 50,
    level: "متوسط",
  },
  {
    id: 2,
    fieldName: "ملعب الكورنيش",
    location: "سموحة، الإسكندرية",
    date: "السبت 5 ديسمبر",
    time: "6:30 م",
    playersNeeded: 2,
    format: "7 ضد 7",
    pricePerPlayer: 60,
    level: "متقدم",
  },
  {
    id: 3,
    fieldName: "ملعب الأهرام",
    location: "الدقي، الجيزة",
    date: "الأحد 6 ديسمبر",
    time: "9:00 م",
    playersNeeded: 4,
    format: "5 ضد 5",
    pricePerPlayer: 70,
    level: "مبتدئ",
  },
];

// بيانات المدن في قسم "أشهر المدن"
export const cities = [
  { gov: "القاهرة", count: "64 ملعب", img: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=75" },
  { gov: "الإسكندرية", count: "41 ملعب", img: "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=800&q=75" },
  { gov: "الجيزة", count: "52 ملعب", img: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=75" },
  { gov: "المنصورة", count: "18 ملعب", img: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=75" },
  { gov: "طنطا", count: "12 ملعب", img: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=800&q=75" },
  { gov: "الزقازيق", count: "14 ملعب", img: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=75" },
];

// روابط التنقل في القائمة العلوية
export const navLinks = [
  { id: "home", label: "الرئيسية" },
  { id: "fields", label: "الملاعب" },
  { id: "how", label: "كيفية الحجز" },
  { id: "why", label: "من نحن" },
  { id: "contact", label: "تواصل معنا" },
];

// خطوات الحجز
export const steps = [
  {
    icon: "fa-solid fa-magnifying-glass-location",
    title: "اختر الملعب المناسب",
    text: "ابحث بالمحافظة والمنطقة، وقارن بين الأسعار والتقييمات والمرافق.",
  },
  {
    icon: "fa-regular fa-calendar-check",
    title: "حدد موعد الحجز",
    text: "اختر اليوم والساعة المتاحة التي تناسب فريقك.",
  },
  {
    icon: "fa-solid fa-trophy",
    title: "أكد حجزك واستمتع بالمباراة",
    text: "راجع التفاصيل وأكد الحجز، وبعدها كل ما عليك هو أن تلعب.",
  },
];

// أسباب اختيار ملعبك
export const reasons = [
  {
    icon: "fa-solid fa-magnifying-glass",
    title: "سهولة البحث عن الملاعب",
    text: "فلاتر واضحة بالمحافظة والمنطقة والتاريخ.",
  },
  {
    icon: "fa-solid fa-bolt",
    title: "حجز سريع وسهل",
    text: "احجز في دقائق من هاتفك دون مكالمات.",
  },
  {
    icon: "fa-solid fa-tags",
    title: "أسعار واضحة",
    text: "سعر الساعة معروض مقدماً بدون رسوم مخفية.",
  },
  {
    icon: "fa-solid fa-map-location-dot",
    title: "ملاعب متنوعة بالقرب منك",
    text: "خماسي وسباعي في مختلف المدن والأحياء.",
  },
  {
    icon: "fa-solid fa-mobile-screen",
    title: "تجربة استخدام مريحة",
    text: "واجهة بسيطة تعمل بسلاسة على كل الأجهزة.",
  },
];

// آراء اللاعبين
export const reviews = [
  {
    stars: 5,
    text: "حجزت ملعب لفريق الشغل في أقل من خمس دقايق، والسعر كان زي ما هو مكتوب بالظبط.",
    name: "أحمد سمير",
    city: "القاهرة",
    letter: "أ",
  },
  {
    stars: 5,
    text: "كنا بنلف ندور على ملعب فاضي كل أسبوع. دلوقتي بنشوف المواعيد المتاحة ونحجز من الموبايل.",
    name: "محمود عادل",
    city: "الإسكندرية",
    letter: "م",
  },
  {
    stars: 4,
    text: "الموقع سهل جداً والملاعب فعلاً زي الصور. أتمنى تزيد الملاعب في الشرقية أكتر.",
    name: "يوسف خالد",
    city: "الزقازيق",
    letter: "ي",
  },
];
