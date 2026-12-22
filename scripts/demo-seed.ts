/**
 * Dev-only demo data for the redesigned admin panel.
 * Idempotent: every run first deletes rows it owns (article/podcast slug `demo-%`,
 * message/subscriber emails at `@example.test`) and re-inserts them.
 * Real seeded content (7 articles, 7 podcasts, categories, tags) is never touched.
 *
 * Run: npm run demo:seed
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { db } from "../lib/db";

type Status = "published" | "draft" | "scheduled";

type DemoPodcast = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  episode_number: number;
  duration_seconds: number;
  cover: string;
  audio: string | null;
  category: string;
  producer: string;
  plays: number;
  status: Status;
  date: string; // ISO published_at
};

const DEMO_PODCASTS: DemoPodcast[] = [
  // published (7) — episode numbers fill the gaps around the 7 real episodes (4..10)
  {
    slug: "demo-maqam-e-makk",
    title: "مقام مکث؛ بازگشت به لحظه‌ای پیش از پاسخ",
    subtitle: "چطور یک مکث کوتاه کیفیت تصمیم‌های روزانه را عوض می‌کند؟",
    description: "گفت‌وگویی درباره فاصله میان محرک و واکنش، و تمرین‌هایی ساده برای ساختن لحظه‌ای آرام پیش از پاسخ دادن.",
    episode_number: 1,
    duration_seconds: 2187,
    cover: "/design/podcast-cover.webp",
    audio: "/audio-sample/sample.wav",
    category: "mindfulness",
    producer: "برزو ذاکری",
    plays: 612,
    status: "published",
    date: "2026-08-05T09:00:00.000Z",
  },
  {
    slug: "demo-adat-haye-koochak",
    title: "عادت‌های کوچک؛ نیروی بی‌صدای تکرار",
    subtitle: "چرا تغییرهای پایدار معمولاً آن‌قدر کوچک‌اند که دیده نمی‌شوند؟",
    description: "از طراحی عادت‌های یک‌دقیقه‌ای تا چرایی شکست نقشه‌های بلندپروازانه؛ مسیری آرام برای ساختن رفتارهایی که می‌مانند.",
    episode_number: 2,
    duration_seconds: 2897,
    cover: "/design/ripple.webp",
    audio: "/audio-sample/sample.wav",
    category: "self-development",
    producer: "برزو ذاکری",
    plays: 548,
    status: "published",
    date: "2026-08-19T09:00:00.000Z",
  },
  {
    slug: "demo-salamat-zehn",
    title: "سلامت ذهن؛ وقتی استراحت هم بخشی از کار است",
    subtitle: "بازیابی انرژی به‌جای پر کردن هر ساعت با کار مفید",
    description: "درباره خستگی پنهان، گناهِ استراحت و راه‌هایی برای قراردادن فاصله‌های واقعی در برنامه هفتگی.",
    episode_number: 3,
    duration_seconds: 2432,
    cover: "/design/feature-fog.webp",
    audio: "/audio-sample/sample.wav",
    category: "mindfulness",
    producer: "مریم رضایی",
    plays: 503,
    status: "published",
    date: "2026-09-02T09:00:00.000Z",
  },
  {
    slug: "demo-modiriat-zaman",
    title: "مدیریت زمان بدون تقویم شلوغ",
    subtitle: "طراحی هفته‌ای حول سه تعهد اصلی به‌جای فهرست بی‌پایان",
    description: "چگونه با حذف کردن و محدودکردن تعهدها، زمانی واقعی برای کار عمیق و زندگی شخصی باقی بگذاریم.",
    episode_number: 11,
    duration_seconds: 2614,
    cover: "/design/gold-folds.webp",
    audio: "/audio-sample/sample.wav",
    category: "business",
    producer: "برزو ذاکری",
    plays: 469,
    status: "published",
    date: "2026-10-14T09:00:00.000Z",
  },
  {
    slug: "demo-tamarkoz-amigh",
    title: "تمرکز عمیق در جهانی پر از اعلان",
    subtitle: "بازپس‌گیری توجه در روزی که هر دقیقه دو بار قطع می‌شود",
    description: "ابزارها و مرزهایی ساده برای محافظت از بازه‌های تمرکز، بدون آنکه زندگی را به یک سیستم سختگیرانه تبدیل کنیم.",
    episode_number: 12,
    duration_seconds: 3105,
    cover: "/design/article-grid.webp",
    audio: "/audio-sample/sample.wav",
    category: "self-development",
    producer: "برزو ذاکری",
    plays: 431,
    status: "published",
    date: "2026-11-04T09:00:00.000Z",
  },
  {
    slug: "demo-marze-haye-narm",
    title: "مرزهای نرم؛ نه گفتن بدون احساس گناه",
    subtitle: "چطور از خودمان و روابطمان محافظت کنیم بدون آنکه سرد به نظر برسیم؟",
    description: "نمونه‌جمله‌هایی برای تعیین مرز در محیط کار و خانواده، و تمرینی برای پذیرفتن ناراحتی کوتاه دیگران.",
    episode_number: 13,
    duration_seconds: 2278,
    cover: "/design/coast.webp",
    audio: "/audio-sample/sample.wav",
    category: "business",
    producer: "مریم رضایی",
    plays: 388,
    status: "published",
    date: "2026-11-25T09:00:00.000Z",
  },
  {
    slug: "demo-tavazon-paydar",
    title: "تعادل پایدار؛ از انگیزه تا ساختار",
    subtitle: "چرا تعادل کار و زندگی با شعار ساخته نمی‌شود؟",
    description: "بررسی فرایندها، مرزهای زمانی و عادت‌های تیمی که تعادل را ممکن می‌سازند، نه صرفاً تصمیمات فردی.",
    episode_number: 14,
    duration_seconds: 2540,
    cover: "/design/dunes.webp",
    audio: "/audio-sample/sample.wav",
    category: "business",
    producer: "برزو ذاکری",
    plays: 342,
    status: "published",
    date: "2026-12-16T09:00:00.000Z",
  },

  // drafts (6)
  {
    slug: "demo-sokout-e-sabz",
    title: "سکوت سبز؛ طراحی فاصله در جلسه‌های کاری",
    subtitle: "چند ثانیه سکوت پیش از تصمیم‌گیری گروهی",
    description: "پیش‌نویس اپیزودی درباره تأثیر مکث و سکوت آگاهانه در کیفیت گفت‌وگوهای کاری.",
    episode_number: 15,
    duration_seconds: 2340,
    cover: "/design/fog-path.webp",
    audio: null,
    category: "business",
    producer: "برزو ذاکری",
    plays: 0,
    status: "draft",
    date: "2026-12-18T12:00:00.000Z",
  },
  {
    slug: "demo-barname-e-zemestan",
    title: "برنامه زمستان؛ کاهش تعهدها در فصل کندی",
    subtitle: "وقتی انرژی کمتر است، برنامه باید کوچک‌تر شود",
    description: "یادداشت‌های اولیه برای اپیزودی درباره تطبیق برنامه با ریتم فصل‌ها و کاهش فشار در ماه‌های کوتاه.",
    episode_number: 16,
    duration_seconds: 1980,
    cover: "/design/dunes-alt.webp",
    audio: null,
    category: "self-development",
    producer: "مریم رضایی",
    plays: 0,
    status: "draft",
    date: "2026-12-17T11:30:00.000Z",
  },
  {
    slug: "demo-gosh-dadan",
    title: "شنیدن پیش از پاسخ؛ گفت‌وگویی بدون دفاع",
    subtitle: "مهارتی که در آموزش‌های کاری کمتر تمرین می‌شود",
    description: "پیش‌نویس گفت‌وگو درباره شنیدن فعال و تشخیص تفاوت میان شنیدن و موافقت.",
    episode_number: 17,
    duration_seconds: 2790,
    cover: "/design/web-thread.webp",
    audio: null,
    category: "mindfulness",
    producer: "برزو ذاکری",
    plays: 0,
    status: "draft",
    date: "2026-12-15T14:10:00.000Z",
  },
  {
    slug: "demo-kar-e-nime-tamam",
    title: "کار نیمه‌تمام و بار ذهنی",
    subtitle: "چرا پرونده‌های باز بی‌صدا انرژی می‌گیرند؟",
    description: "روش‌هایی برای بستن یا آگاهانه به تعویق انداختن کارهایی که در پس‌زمینه ذهن باقی مانده‌اند.",
    episode_number: 18,
    duration_seconds: 2215,
    cover: "/design/gold-line.webp",
    audio: null,
    category: "self-development",
    producer: "برزو ذاکری",
    plays: 0,
    status: "draft",
    date: "2026-12-12T10:00:00.000Z",
  },
  {
    slug: "demo-bazgasht-e-aram",
    title: "بازگشت آرام به خود پس از روز پُرفشار",
    subtitle: "آیین‌های کوتاه برای پایان روز بدون درهم‌ریختگی",
    description: "پیش‌نویس اپیزودی درباره بازیابی در پایان روز و جداکردن نقش‌های کاری از زندگی شخصی.",
    episode_number: 19,
    duration_seconds: 2060,
    cover: "/design/ripple-stone.webp",
    audio: null,
    category: "mindfulness",
    producer: "مریم رضایی",
    plays: 0,
    status: "draft",
    date: "2026-12-10T16:45:00.000Z",
  },
  {
    slug: "demo-entekhab-ba-kamtar",
    title: "انتخاب با کم‌تر؛ هنر حذف کردن",
    subtitle: "هر «بله» تازه به معنای یک «نه» به چیز دیگری است",
    description: "چگونه با کم‌تر کردن گزینه‌ها، کیفیت انتخاب‌های مهم را بالا ببریم.",
    episode_number: 20,
    duration_seconds: 2488,
    cover: "/design/article-stage.webp",
    audio: null,
    category: "business",
    producer: "برزو ذاکری",
    plays: 0,
    status: "draft",
    date: "2026-12-08T09:20:00.000Z",
  },

  // scheduled (4) — future published_at
  {
    slug: "demo-barname-baraye-bad-tarin-ruz",
    title: "برنامه‌ای برای بدترین روز",
    subtitle: "نسخه حداقلی هفته را از قبل طراحی کنید",
    description: "چطور یک برنامه ساده و کم‌حجم برای روزهای سخت بسازیم تا فشار، تصمیم‌گیری را فلج نکند.",
    episode_number: 21,
    duration_seconds: 2360,
    cover: "/design/hero.webp",
    audio: null,
    category: "business",
    producer: "برزو ذاکری",
    plays: 0,
    status: "scheduled",
    date: "2026-12-29T08:00:00.000Z",
  },
  {
    slug: "demo-adat-bazkhani",
    title: "عادت بازخوانی؛ مرور ماهانه یادداشت‌ها",
    subtitle: "یادداشت‌هایی که بازخوانی نمی‌شوند، فقط آرشیو هستند",
    description: "ساختار ساده‌ای برای مرور ماهانه یادداشت‌ها و دیدن الگوهایی که در شلوغی روزانه پنهان می‌مانند.",
    episode_number: 22,
    duration_seconds: 2140,
    cover: "/design/ripple-stone-alt.webp",
    audio: null,
    category: "self-development",
    producer: "مریم رضایی",
    plays: 0,
    status: "scheduled",
    date: "2027-01-05T08:00:00.000Z",
  },
  {
    slug: "demo-shabake-hemayat",
    title: "شبکه حمایت؛ ساختن تعلق در جغرافیای تازه",
    subtitle: "پس از مهاجرت، خانه با چند رابطه صادقانه ساخته می‌شود",
    description: "گفت‌وگویی درباره ساختن حس تعلق و آشنایی‌های ماندگار در شهری تازه، بدون عجله برای جا افتادن.",
    episode_number: 23,
    duration_seconds: 2920,
    cover: "/design/contact-hero.webp",
    audio: null,
    category: "self-development",
    producer: "برزو ذاکری",
    plays: 0,
    status: "scheduled",
    date: "2027-01-12T08:00:00.000Z",
  },
  {
    slug: "demo-sal-e-nou-ba-kamtar",
    title: "سال نو با کم‌تر؛ بازتنظیم تعهدها",
    subtitle: "به‌جای فهرست اهداف تازه، یک بازنگری صادقانه",
    description: "چطور پیش از افزودن تعهدهای جدید، ببینیم کدام کارها واقعاً ارزش نگه داشتن دارند.",
    episode_number: 24,
    duration_seconds: 2675,
    cover: "/design/profile.webp",
    audio: null,
    category: "mindfulness",
    producer: "برزو ذاکری",
    plays: 0,
    status: "scheduled",
    date: "2027-01-19T08:00:00.000Z",
  },
];

type DemoArticle = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  category: string; // category slug
  tags: string[]; // tag slugs
  cover: string;
  read: number;
  status: Status;
  date: string; // ISO published_at
  views: number;
};

const AUTHORS = ["برزو ذاکری", "مریم رضایی", "علی محمدی"] as const;

const body = (title: string, excerpt: string, takeaway: string) => `## چرا این موضوع مهم است؟

${excerpt}

این متن نمایشی است و برای بررسی چیدمان پنل مدیریت نوشته شده. با این حال ساختار آن شبیه یک روایت واقعی است: از یک مشاهده ساده شروع می‌شود و به یک تمرین کوچک می‌رسد.

## یک تجربه نزدیک

بسیاری از ما پیش از آنکه تصمیم بگیریم، مدت‌ها در حال سنجیدن گزینه‌ها می‌مانیم. «${title}» از همین نقطه شروع می‌شود؛ از فاصله‌ای که میان دیدن و انجام دادن می‌سازیم.

> ${takeaway}

## تمرین این هفته

- یک بازه پانزده‌دقیقه‌ای بدون اعلان در تقویم بگذارید.
- پیش از پاسخ دادن، یک نفس کامل بکشید.
- در پایان روز یک جمله درباره چیزی که یاد گرفتید بنویسید.

## جمع‌بندی

تغییر پایدار معمولاً نمایشی نیست؛ در تکرارهای کوچک و آرام شکل می‌گیرد.`;

const DEMO_ARTICLES: DemoArticle[] = [
  {
    slug: "demo-tamarkoz-dar-doran-digital",
    title: "تمرکز در دوران دیجیتال؛ بازپس‌گیری توجه",
    excerpt: "توجه محدودترین سرمایه امروز ماست؛ چطور آن را از اعلان‌ها پس بگیریم؟",
    author: AUTHORS[1],
    category: "self-development",
    tags: ["self-development", "mindfulness"],
    cover: "/design/article-grid.webp",
    read: 7,
    status: "published",
    date: "2026-08-04T09:10:00.000Z",
    views: 412,
  },
  {
    slug: "demo-modiriat-zaman-haftegi",
    title: "مدیریت زمان هفتگی؛ طراحی هفته‌ای که جا دارد",
    excerpt: "به‌جای فهرست بی‌پایان کارها، هفته را حول سه تعهد اصلی بچینید.",
    author: AUTHORS[2],
    category: "business",
    tags: ["business", "purpose"],
    cover: "/design/gold-folds.webp",
    read: 6,
    status: "published",
    date: "2026-08-17T11:30:00.000Z",
    views: 355,
  },
  {
    slug: "demo-adat-sazi-koochak",
    title: "عادت‌سازی کوچک؛ چرا قدم‌های بی‌صدا می‌مانند",
    excerpt: "عادت‌های ماندگار معمولاً آن‌قدر کوچک‌اند که به چشم نمی‌آیند.",
    author: AUTHORS[1],
    category: "self-development",
    tags: ["self-development", "purpose"],
    cover: "/design/ripple.webp",
    read: 5,
    status: "published",
    date: "2026-08-29T07:45:00.000Z",
    views: 298,
  },
  {
    slug: "demo-salamat-zehn-khali",
    title: "سلامت ذهن؛ چرا خالی‌بودن هم تمرین است",
    excerpt: "ذهن بدون فاصله، فقط واکنش است؛ ساختن فاصله یک مهارت است.",
    author: AUTHORS[2],
    category: "mindfulness",
    tags: ["mindfulness", "acceptance"],
    cover: "/design/feature-fog.webp",
    read: 8,
    status: "published",
    date: "2026-09-06T13:05:00.000Z",
    views: 341,
  },
  {
    slug: "demo-marze-kar-va-khane",
    title: "مرز کار و خانه در دورکاری",
    excerpt: "وقتی دفتر کار در خانه است، پایان روز باید ساخته شود نه منتظر ماند.",
    author: AUTHORS[0],
    category: "business",
    tags: ["business"],
    cover: "/design/fog-path.webp",
    read: 6,
    status: "published",
    date: "2026-09-19T06:20:00.000Z",
    views: 267,
  },
  {
    slug: "demo-jalase-kootah-tar",
    title: "جلسه‌های کوتاه‌تر، تصمیم‌های روشن‌تر",
    excerpt: "بیشتر جلسه‌ها به زمان بیشتری نیاز ندارند؛ به یک تصمیم در پایان نیاز دارند.",
    author: AUTHORS[2],
    category: "business",
    tags: ["decision-making", "business"],
    cover: "/design/gold-line.webp",
    read: 4,
    status: "published",
    date: "2026-09-30T10:00:00.000Z",
    views: 231,
  },
  {
    slug: "demo-khoshbini-vaghegar",
    title: "خوش‌بینی واقع‌گرا؛ شکاف میان امید و انکار",
    excerpt: "دیدن واقعیت و امیدوار ماندن، دو انتخاب ناسازگار نیستند.",
    author: AUTHORS[1],
    category: "mindfulness",
    tags: ["acceptance", "mindfulness"],
    cover: "/design/ripple-stone.webp",
    read: 7,
    status: "published",
    date: "2026-10-11T15:40:00.000Z",
    views: 189,
  },
  {
    slug: "demo-neveshtan-va-tamarkoz",
    title: "نوشتن روزانه و تأثیرش بر تمرکز",
    excerpt: "نوشتن افکار پراکنده، فضای ذهنی را برای کار عمیق آزاد می‌کند.",
    author: AUTHORS[0],
    category: "self-development",
    tags: ["self-development"],
    cover: "/design/dunes.webp",
    read: 5,
    status: "published",
    date: "2026-10-24T08:15:00.000Z",
    views: 176,
  },
  {
    slug: "demo-entekhab-ba-kamtar",
    title: "انتخاب با کم‌تر؛ قدرت حذف کردن",
    excerpt: "هر «بله» تازه، به معنای یک «نه» به چیز دیگری است.",
    author: AUTHORS[2],
    category: "business",
    tags: ["decision-making", "acceptance"],
    cover: "/design/coast.webp",
    read: 6,
    status: "published",
    date: "2026-11-05T12:25:00.000Z",
    views: 152,
  },
  {
    slug: "demo-shenidan-dar-kar",
    title: "شنیدن در محیط کار؛ مهارتی که آموزش داده نمی‌شود",
    excerpt: "شنیده‌شدن همیشه به معنی پذیرفتن نیست، اما بدون آن گفت‌وگو شکل نمی‌گیرد.",
    author: AUTHORS[1],
    category: "business",
    tags: ["relationships", "business"],
    cover: "/design/web-thread.webp",
    read: 5,
    status: "published",
    date: "2026-11-18T09:50:00.000Z",
    views: 143,
  },
  {
    slug: "demo-khab-va-tavazon",
    title: "خواب و تعادل ذهنی؛ حلقه‌ای که از یک ساعت شروع می‌شود",
    excerpt: "بدن و ذهن یک سیستم‌اند؛ اصلاح یک ساعت خواب، اول هفته را عوض می‌کند.",
    author: AUTHORS[0],
    category: "mindfulness",
    tags: ["mindfulness", "self-development"],
    cover: "/design/article-stage.webp",
    read: 6,
    status: "published",
    date: "2026-12-02T20:10:00.000Z",
    views: 118,
  },

  // drafts
  {
    slug: "demo-project-haye-nime-tamam",
    title: "پروژه‌های نیمه‌تمام و بار ذهنی",
    excerpt: "کارهای نیمه‌کاره بی‌صدا انرژی می‌گیرند؛ راه‌های بستن پرونده‌های باز.",
    author: AUTHORS[2],
    category: "self-development",
    tags: ["self-development", "decision-making"],
    cover: "/design/dunes-alt.webp",
    read: 5,
    status: "draft",
    date: "2026-12-10T10:00:00.000Z",
    views: 0,
  },
  {
    slug: "demo-tars-az-shoroue",
    title: "ترس از شروع؛ نسخه‌ای کوچک‌تر از برنامه",
    excerpt: "گاهی کوچک‌کردن پروژه، سریع‌ترین راه عبور از تعلل است.",
    author: AUTHORS[1],
    category: "self-development",
    tags: ["self-development", "purpose"],
    cover: "/design/ripple-stone-alt.webp",
    read: 4,
    status: "draft",
    date: "2026-12-09T14:20:00.000Z",
    views: 0,
  },
  {
    slug: "demo-tiz-kari-va-kar-omigh",
    title: "تیزکاری در برابر کار عمیق",
    excerpt: "چرا انجام سریع ده کار کوچک، جای یک کار مهم را نمی‌گیرد؟",
    author: AUTHORS[0],
    category: "business",
    tags: ["business", "purpose"],
    cover: "/design/gold-folds.webp",
    read: 7,
    status: "draft",
    date: "2026-12-08T09:00:00.000Z",
    views: 0,
  },
  {
    slug: "demo-shabakeye-hemayat-mohajer",
    title: "هم‌دلان تازه؛ ساختن شبکه حمایت پس از مهاجرت",
    excerpt: "تعلق بعد از مهاجرت با چند رابطه صادقانه ساخته می‌شود، نه با فهرست بلند آشناها.",
    author: AUTHORS[1],
    category: "self-development",
    tags: ["migration", "relationships"],
    cover: "/design/ripple.webp",
    read: 6,
    status: "draft",
    date: "2026-12-07T17:30:00.000Z",
    views: 0,
  },
  {
    slug: "demo-gozaresh-ruzane",
    title: "گزارش روزانه؛ آیین کوتاه بازنگری",
    excerpt: "سه سؤال ساده در پایان روز، دقت انتخاب‌های فردا را بالا می‌برد.",
    author: AUTHORS[2],
    category: "mindfulness",
    tags: ["mindfulness", "acceptance"],
    cover: "/design/feature-fog.webp",
    read: 4,
    status: "draft",
    date: "2026-12-06T21:05:00.000Z",
    views: 0,
  },
  {
    slug: "demo-paziresh-khata",
    title: "پذیرش خطا بدون فروپاشی اعتماد",
    excerpt: "اعتراف به اشتباه، اعتماد را نمی‌شکند؛ تکرار پنهان‌کاری می‌شکند.",
    author: AUTHORS[0],
    category: "mindfulness",
    tags: ["acceptance", "relationships"],
    cover: "/design/coast.webp",
    read: 5,
    status: "draft",
    date: "2026-12-05T11:45:00.000Z",
    views: 0,
  },

  // scheduled
  {
    slug: "demo-barname-baraye-bad-tarin-ruz",
    title: "برنامه‌ای برای بدترین روز",
    excerpt: "نسخه حداقلی هفته را از قبل طراحی کنید تا روزهای سخت فروپاشی نیاورد.",
    author: AUTHORS[2],
    category: "business",
    tags: ["business", "decision-making"],
    cover: "/design/fog-path.webp",
    read: 6,
    status: "scheduled",
    date: "2026-12-21T08:00:00.000Z",
    views: 0,
  },
  {
    slug: "demo-sokout-dar-jalase",
    title: "سکوت در جلسه؛ ابزاری برای تصمیم‌گیری",
    excerpt: "چند ثانیه سکوت پیش از رأی‌گیری، کیفیت تصمیم گروهی را تغییر می‌دهد.",
    author: AUTHORS[1],
    category: "business",
    tags: ["decision-making", "mindfulness"],
    cover: "/design/gold-line.webp",
    read: 5,
    status: "scheduled",
    date: "2026-12-28T10:30:00.000Z",
    views: 0,
  },
  {
    slug: "demo-tavazon-az-shear-ta-sakhtar",
    title: "تعادل؛ از شعار تا ساختار سازمانی",
    excerpt: "تعادل کار و زندگی با پیام انگیزشی ساخته نمی‌شود؛ با فرایند ساخته می‌شود.",
    author: AUTHORS[0],
    category: "self-development",
    tags: ["self-development", "business"],
    cover: "/design/article-grid.webp",
    read: 8,
    status: "scheduled",
    date: "2027-01-11T07:20:00.000Z",
    views: 0,
  },
  {
    slug: "demo-adat-bazkhani",
    title: "عادت بازخوانی؛ مرور ماهانه یادداشت‌ها",
    excerpt: "یادداشت‌هایی که بازخوانی نمی‌شوند، فقط آرشیو هستند.",
    author: AUTHORS[2],
    category: "self-development",
    tags: ["self-development", "purpose"],
    cover: "/design/dunes.webp",
    read: 4,
    status: "scheduled",
    date: "2027-01-25T12:00:00.000Z",
    views: 0,
  },
];

// 3 unread (today/yesterday), 8 recent read, 10 older read = 21 total
const DEMO_MESSAGES: { name: string; email: string; subject: string; message: string; created: string; read: number }[] = [
  // unread
  {
    name: "سارا احمدی",
    email: "sara.ahmadi@example.test",
    subject: "درخواست جلسه مشاوره",
    message: "سلام، برای شروع همراهی و رزرو جلسه رایگان سی‌دقیقه‌ای از چه مسیری اقدام کنم؟",
    created: "2026-12-22T09:15:00.000Z",
    read: 0,
  },
  {
    name: "علی مرادی",
    email: "ali.moradi@example.test",
    subject: "همکاری در ساخت پادکست",
    message: "تیمی برای تدوین صدا داریم و علاقه‌مند به همکاری روی فصل بعدی پادکست هستیم.",
    created: "2026-12-21T18:40:00.000Z",
    read: 0,
  },
  {
    name: "سارا نیکخواه",
    email: "sara.nikkhah@example.test",
    subject: "پیشنهاد موضوع اپیزود",
    message: "درباره مرزگذاری با خانواده در دوره مهاجرت اپیزودی در نظر دارید؟",
    created: "2026-12-21T11:05:00.000Z",
    read: 0,
  },
  // recent read (8)
  {
    name: "مهدی رستمی",
    email: "mehdi.rostami@example.test",
    subject: "مشکل در دانلود فایل صوتی",
    message: "لینک دانلود اپیزود تمرکز عمیق از اپل پادکست خطا می‌دهد. بررسی می‌کنید؟",
    created: "2026-12-20T16:30:00.000Z",
    read: 1,
  },
  {
    name: "نگار سلطانی",
    email: "negar.soltani@example.test",
    subject: "سؤال درباره خبرنامه",
    message: "اگر ایمیل تأیید خبرنامه را دریافت نکردم، چه کاری انجام دهم؟",
    created: "2026-12-19T10:20:00.000Z",
    read: 1,
  },
  {
    name: "حمیدرضا افشار",
    email: "hamid.afshar@example.test",
    subject: "تاریخ برگزاری وبینار",
    message: "وبینار بعدی چه زمانی برگزار می‌شود و ثبت‌نام از کجاست؟",
    created: "2026-12-17T14:55:00.000Z",
    read: 1,
  },
  {
    name: "لیلا مرادی",
    email: "leila.moradi@example.test",
    subject: "بازخورد مثبت",
    message: "متن «لنگرگاه‌های نامرئی» را دو بار خواندم. خیلی به کارم آمد، ممنون.",
    created: "2026-12-15T19:25:00.000Z",
    read: 1,
  },
  {
    name: "بابک شریفی",
    email: "babak.sharifi@example.test",
    subject: "همکاری سازمانی",
    message: "شرکت ما به یک کارگاه کوتاه درباره تمرکز در محیط کار نیاز دارد.",
    created: "2026-12-13T13:35:00.000Z",
    read: 1,
  },
  {
    name: "پریسا کیانی",
    email: "parisa.kiani@example.test",
    subject: "سؤال درباره کوچینگ",
    message: "جلسات کوچینگ به‌صورت آنلاین برگزار می‌شود یا حضوری هم امکان دارد؟",
    created: "2026-12-11T09:00:00.000Z",
    read: 1,
  },
  {
    name: "رضا نوری",
    email: "reza.nouri@example.test",
    subject: "دریافت فایل صوتی جلسه",
    message: "آیا ضبط جلسه‌های گروهی برای شرکت‌کنندگان ارسال می‌شود؟",
    created: "2026-12-09T15:45:00.000Z",
    read: 1,
  },
  {
    name: "مهسا قاسمی",
    email: "mahsa.ghasemi@example.test",
    subject: "پیشنهاد همکاری در ترجمه",
    message: "علاقه‌مندم بخشی از مطالب را برای انتشار در یک نشریه تازه ترجمه کنم.",
    created: "2026-12-07T11:15:00.000Z",
    read: 1,
  },
  // older read (10)
  {
    name: "کاوه احمدی",
    email: "kaveh.ahmadi@example.test",
    subject: "درخواست مصاحبه",
    message: "برای یک رسانه مستقل درباره «تغییر بی‌صدا» گفت‌وگو می‌خواهیم.",
    created: "2026-11-24T15:45:00.000Z",
    read: 1,
  },
  {
    name: "فرزانه رستمی",
    email: "farzaneh.rostami@example.test",
    subject: "نسخه پیاده‌شده متن",
    message: "امکان انتشار متن اپیزود پنجم در سایت‌تان وجود دارد؟",
    created: "2026-11-18T11:15:00.000Z",
    read: 1,
  },
  {
    name: "یاسر توکلی",
    email: "yaser.tavakoli@example.test",
    subject: "پیشنهاد همکاری",
    message: "طراح گرافیک هستم و چند نمونه کاور پادکست برایتان فرستادم.",
    created: "2026-11-12T17:10:00.000Z",
    read: 1,
  },
  {
    name: "سارا رهنما",
    email: "sara.rahnama@example.test",
    subject: "سؤال درباره عضویت",
    message: "برای عضویت در گروه بحث ماهانه باید از کدام لینک اقدام کنم؟",
    created: "2026-11-04T09:40:00.000Z",
    read: 1,
  },
  {
    name: "امیر کاظمی",
    email: "amir.kazemi@example.test",
    subject: "کارگاه تیمی",
    message: "برای تیم ده‌نفره ما یک نشست دو ساعته درباره مرزگذاری مناسب است.",
    created: "2026-10-28T12:20:00.000Z",
    read: 1,
  },
  {
    name: "الهام برزگر",
    email: "elham.barzegar@example.test",
    subject: "بازخورد اپیزود مهاجرت",
    message: "اپیزود سایه‌های مهاجرت دقیقاً همانی بود که امروز به آن نیاز داشتم.",
    created: "2026-10-19T18:05:00.000Z",
    read: 1,
  },
  {
    name: "محسن اکبری",
    email: "mohsen.akbari@example.test",
    subject: "سؤال درباره آرشیو مطالب",
    message: "آیا آرشیو کامل روایت‌ها در یک صفحه جداگانه قابل دسترسی است؟",
    created: "2026-10-08T10:30:00.000Z",
    read: 1,
  },
  {
    name: "زینب کاظمی",
    email: "zeinab.kazemi@example.test",
    subject: "تقدیر از خبرنامه",
    message: "خبرنامه هفتگی‌تان یکی از معدود ایمیل‌هایی است که با آرامش می‌خوانم.",
    created: "2026-09-29T14:15:00.000Z",
    read: 1,
  },
  {
    name: "افشین بهادری",
    email: "afshin.bahadori@example.test",
    subject: "درخواست همکاری تحریریه",
    message: "مقاله‌ای درباره سلامت ذهن در محیط‌های کاری دورکاری نوشته‌ام، علاقه به ارسال دارم.",
    created: "2026-09-17T08:50:00.000Z",
    read: 1,
  },
  {
    name: "مرجان سیاسی",
    email: "marjan.siyasi@example.test",
    subject: "پرسش درباره جلسات فردی",
    message: "آیا جلسات فردی به‌صورت دوره‌ای هم برگزار می‌شود یا فقط یک‌باره؟",
    created: "2026-09-03T16:25:00.000Z",
    read: 1,
  },
];

const DEMO_SUBSCRIBERS = [
  "nazanin.h@example.test",
  "soheil.r@example.test",
  "azadeh.m@example.test",
  "behnam.k@example.test",
  "shadi.t@example.test",
  "omid.f@example.test",
];

function fail(message: string): never {
  console.error(`demo-seed: ${message}`);
  process.exit(1);
}

function demoAdminUsername(): string | null {
  if (process.env.ADMIN_USERNAME) return process.env.ADMIN_USERNAME;
  try {
    const env = readFileSync(".env", "utf8");
    const match = env.match(/^\s*ADMIN_USERNAME\s*=\s*"?([^"\r\n]+)"?\s*$/m);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function run() {
  const categoryIds = new Map(
    (db.prepare("SELECT slug, id FROM categories").all() as { slug: string; id: number }[]).map((c) => [c.slug, c.id])
  );
  const tagIds = new Map(
    (db.prepare("SELECT slug, id FROM tags").all() as { slug: string; id: number }[]).map((t) => [t.slug, t.id])
  );
  if (categoryIds.size === 0) fail("no categories found — run `npm run seed` first");

  const insertArticle = db.prepare(`
    INSERT INTO articles (slug, title, excerpt, body, cover_url, author, category_id,
      view_count, published_at, created_at, updated_at, read_time_minutes, status)
    VALUES (@slug, @title, @excerpt, @body, @cover_url, @author, @category_id,
      @view_count, @published_at, @published_at, @published_at, @read_time_minutes, @status)
  `);
  const insertArticleTag = db.prepare("INSERT OR IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)");
  const insertPodcast = db.prepare(`
    INSERT INTO podcasts (slug, title, subtitle, description, summary, cover_url, audio_url,
      duration_seconds, episode_number, producer, category_id, play_count,
      published_at, created_at, updated_at, status)
    VALUES (@slug, @title, @subtitle, @description, @summary, @cover_url, @audio_url,
      @duration_seconds, @episode_number, @producer, @category_id, @play_count,
      @published_at, @published_at, @published_at, @status)
  `);
  const insertMessage = db.prepare(
    "INSERT INTO contact_messages (name, email, subject, message, created_at, is_read) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertSubscriber = db.prepare(
    "INSERT OR IGNORE INTO newsletter_subscribers (email, subscribed_at, confirmed, confirmation_token, confirmed_at, unsubscribe_token) VALUES (?, ?, 1, ?, ?, ?)"
  );

  db.transaction(() => {
    // Only our rows. FK cascade clears article_tags / podcast_tags.
    db.prepare("DELETE FROM articles WHERE slug LIKE 'demo-%'").run();
    db.prepare("DELETE FROM podcasts WHERE slug LIKE 'demo-%'").run();
    db.prepare("DELETE FROM contact_messages WHERE email LIKE '%@example.test'").run();
    db.prepare("DELETE FROM newsletter_subscribers WHERE email LIKE '%@example.test'").run();

    for (const a of DEMO_ARTICLES) {
      const id = Number(
        insertArticle.run({
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          body: body(a.title, a.excerpt, "مسیر پایدار از حذف کردن شروع می‌شود، نه از افزودن."),
          cover_url: a.cover,
          author: a.author,
          category_id: categoryIds.get(a.category) ?? null,
          view_count: a.views,
          published_at: a.date,
          read_time_minutes: a.read,
          status: a.status,
        }).lastInsertRowid
      );
      for (const t of a.tags) {
        const tagId = tagIds.get(t);
        if (tagId) insertArticleTag.run(id, tagId);
      }
    }

    for (const p of DEMO_PODCASTS) {
      insertPodcast.run({
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        description: p.description,
        summary: `## در این اپیزود\n\n${p.description}`,
        cover_url: p.cover,
        audio_url: p.audio,
        duration_seconds: p.duration_seconds,
        episode_number: p.episode_number,
        producer: p.producer,
        category_id: categoryIds.get(p.category) ?? null,
        play_count: p.plays,
        published_at: p.date,
        status: p.status,
      });
    }

    for (const m of DEMO_MESSAGES) {
      insertMessage.run(m.name, m.email, m.subject, m.message, m.created, m.read);
    }

    DEMO_SUBSCRIBERS.forEach((email, i) => {
      const subscribed = new Date(Date.UTC(2026, 9, 2 + i * 9, 10, 0, 0)).toISOString();
      insertSubscriber.run(email, subscribed, randomUUID(), subscribed, randomUUID());
    });

    // Profile only — username and password_hash are never touched.
    const username = demoAdminUsername();
    const admin = username
      ? (db.prepare("SELECT id FROM admins WHERE username = ?").get(username) as { id: number } | undefined)
      : undefined;
    const adminId = admin?.id ?? (db.prepare("SELECT id FROM admins ORDER BY id LIMIT 1").get() as { id: number } | undefined)?.id;
    if (!adminId) fail("no admin row found — run `npm run seed` first");
    db.prepare(
      `UPDATE admins SET first_name = ?, last_name = ?, email = ?, avatar_url = ?,
        notify_panel = 1, notify_newsletter = 0 WHERE id = ?`
    ).run("برزو", "ذاکری", "barzoo.zakeri@silentshift.ir", "/design/profile.webp", adminId);
  })();

  const articleCounts = db
    .prepare("SELECT status, COUNT(*) AS n FROM articles GROUP BY status")
    .all() as { status: string; n: number }[];
  const podcastCounts = db
    .prepare("SELECT status, COUNT(*) AS n FROM podcasts GROUP BY status")
    .all() as { status: string; n: number }[];
  const messages = db
    .prepare("SELECT COUNT(*) AS n, SUM(is_read = 0) AS unread FROM contact_messages")
    .get() as { n: number; unread: number };
  const subscribers = (db.prepare("SELECT COUNT(*) AS n FROM newsletter_subscribers").get() as { n: number }).n;
  const adminProfile = db
    .prepare("SELECT first_name, last_name, email, notify_panel, notify_newsletter FROM admins ORDER BY id LIMIT 1")
    .get() as { first_name: string; last_name: string; email: string; notify_panel: number; notify_newsletter: number };

  const tally = (rows: { status: string; n: number }[]) => {
    const byStatus: Record<string, number> = { published: 0, draft: 0, scheduled: 0 };
    for (const c of rows) byStatus[c.status] = c.n;
    return `published ${byStatus.published}, draft ${byStatus.draft}, scheduled ${byStatus.scheduled}`;
  };

  console.log("demo-seed ok");
  console.log(`  articles:    ${articleCounts.reduce((a, c) => a + c.n, 0)} total (${tally(articleCounts)})`);
  console.log(`  podcasts:    ${podcastCounts.reduce((a, c) => a + c.n, 0)} total (${tally(podcastCounts)})`);
  console.log(`  messages:    ${messages.n} total, ${messages.unread ?? 0} unread`);
  console.log(`  subscribers: ${subscribers}`);
  console.log(`  admin:       ${adminProfile.first_name} ${adminProfile.last_name} <${adminProfile.email}> panel=${adminProfile.notify_panel} newsletter=${adminProfile.notify_newsletter}`);
}

try {
  run();
} catch (e) {
  console.error(e);
  process.exit(1);
}
