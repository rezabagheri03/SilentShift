/**
 * Dev-only demo data for the redesigned admin panel.
 * Idempotent: every run first deletes rows it owns (article slug `demo-%`,
 * message/subscriber emails at `@example.test`) and re-inserts them.
 * Real seeded content (7 articles, podcasts, categories, tags) is never touched.
 *
 * Run: npm run demo:seed
 */
import { randomUUID } from "node:crypto";
import { db } from "../lib/db";

type Status = "published" | "draft" | "scheduled";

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

const DEMO_MESSAGES: { name: string; email: string; subject: string; message: string; created: string; read: number }[] = [
  {
    name: "سارا رهنما",
    email: "sara.rahnama@example.test",
    subject: "درخواست جلسه مشاوره",
    message: "سلام، برای شروع همراهی و رزرو جلسه رایگان سی‌دقیقه‌ای از چه مسیری اقدام کنم؟",
    created: "2026-12-13T09:15:00.000Z",
    read: 0,
  },
  {
    name: "امیر کاظمی",
    email: "amir.kazemi@example.test",
    subject: "همکاری در ساخت پادکست",
    message: "تیمی برای تدوین صدا داریم و علاقه‌مند به همکاری روی فصل بعدی پادکست هستیم.",
    created: "2026-12-12T18:40:00.000Z",
    read: 0,
  },
  {
    name: "نگار سلطانی",
    email: "negar.soltani@example.test",
    subject: "پیشنهاد موضوع اپیزود",
    message: "درباره مرزگذاری با خانواده در دوره مهاجرت اپیزودی در نظر دارید؟",
    created: "2026-12-10T12:05:00.000Z",
    read: 1,
  },
  {
    name: "حمیدرضا افشار",
    email: "hamid.afshar@example.test",
    subject: "مشکل در دانلود فایل صوتی",
    message: "لینک دانلود نسخه دهم از اپل پادکست خطا می‌دهد. بررسی می‌کنید؟",
    created: "2026-12-08T08:30:00.000Z",
    read: 1,
  },
  {
    name: "لیلا مرادی",
    email: "leila.moradi@example.test",
    subject: "سؤال درباره خبرنامه",
    message: "اگر ایمیل تأیید خبرنامه را دریافت نکردم، چه کنم؟",
    created: "2026-12-05T16:55:00.000Z",
    read: 1,
  },
  {
    name: "رضا نوری",
    email: "reza.nouri@example.test",
    subject: "تاریخ برگزاری وبینار",
    message: "وبینار بعدی چه زمانی برگزار می‌شود و ثبت‌نام از کجاست؟",
    created: "2026-12-02T10:10:00.000Z",
    read: 1,
  },
  {
    name: "مهسا قاسمی",
    email: "mahsa.ghasemi@example.test",
    subject: "بازخورد مثبت",
    message: "متن «لنگرگاه‌های نامرئی» را دو بار خواندم. خیلی به کارم آمد، ممنون.",
    created: "2026-11-28T19:25:00.000Z",
    read: 1,
  },
  {
    name: "بابک شریفی",
    email: "babak.sharifi@example.test",
    subject: "همکاری سازمانی",
    message: "شرکت ما به یک کارگاه کوتاه درباره تمرکز در محیط کار نیاز دارد.",
    created: "2026-11-22T13:35:00.000Z",
    read: 1,
  },
  {
    name: "پریسا کیانی",
    email: "parisa.kiani@example.test",
    subject: "سؤال درباره کوچینگ",
    message: "جلسات کوچینگ به‌صورت آنلاین برگزار می‌شود یا حضوری هم امکان دارد؟",
    created: "2026-11-15T09:00:00.000Z",
    read: 1,
  },
  {
    name: "کاوه احمدی",
    email: "kaveh.ahmadi@example.test",
    subject: "درخواست مصاحبه",
    message: "برای یک رسانه مستقل درباره «تغییر بی‌صدا» گفت‌وگو می‌خواهیم.",
    created: "2026-11-09T15:45:00.000Z",
    read: 1,
  },
  {
    name: "فرزانه رستمی",
    email: "farzaneh.rostami@example.test",
    subject: "نسخه پیاده‌شده متن",
    message: "امکان انتشار متن اپیزود پنجم در سایت‌تان وجود دارد؟",
    created: "2026-11-02T11:15:00.000Z",
    read: 1,
  },
  {
    name: "یاسر توکلی",
    email: "yaser.tavakoli@example.test",
    subject: "پیشنهاد همکاری",
    message: "طراح گرافیک هستم و چند نمونه کاور پادکست برایتان فرستادم.",
    created: "2026-10-26T17:10:00.000Z",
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
  const insertMessage = db.prepare(
    "INSERT INTO contact_messages (name, email, subject, message, created_at, is_read) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertSubscriber = db.prepare(
    "INSERT OR IGNORE INTO newsletter_subscribers (email, subscribed_at, confirmed, confirmation_token, confirmed_at, unsubscribe_token) VALUES (?, ?, 1, ?, ?, ?)"
  );

  db.transaction(() => {
    // Only our rows. FK cascade clears article_tags.
    db.prepare("DELETE FROM articles WHERE slug LIKE 'demo-%'").run();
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

    for (const m of DEMO_MESSAGES) {
      insertMessage.run(m.name, m.email, m.subject, m.message, m.created, m.read);
    }

    DEMO_SUBSCRIBERS.forEach((email, i) => {
      const subscribed = new Date(Date.UTC(2026, 9, 2 + i * 9, 10, 0, 0)).toISOString();
      insertSubscriber.run(email, subscribed, randomUUID(), subscribed, randomUUID());
    });
  })();

  const counts = db
    .prepare("SELECT status, COUNT(*) AS n FROM articles GROUP BY status")
    .all() as { status: string; n: number }[];
  const messages = db
    .prepare("SELECT COUNT(*) AS n, SUM(is_read = 0) AS unread FROM contact_messages")
    .get() as { n: number; unread: number };
  const subscribers = (db.prepare("SELECT COUNT(*) AS n FROM newsletter_subscribers").get() as { n: number }).n;

  const byStatus: Record<string, number> = { published: 0, draft: 0, scheduled: 0 };
  for (const c of counts) byStatus[c.status] = c.n;

  console.log("demo-seed ok");
  console.log(`  articles:    ${DEMO_ARTICLES.length} demo (published ${byStatus.published}, draft ${byStatus.draft}, scheduled ${byStatus.scheduled})`);
  console.log(`  all articles: ${Object.values(byStatus).reduce((a, b) => a + b, 0)}`);
  console.log(`  messages:    ${messages.n} total, ${messages.unread ?? 0} unread (demo ${DEMO_MESSAGES.length})`);
  console.log(`  subscribers: ${subscribers} (demo ${DEMO_SUBSCRIBERS.length})`);
}

try {
  run();
} catch (e) {
  console.error(e);
  process.exit(1);
}
