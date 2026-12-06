const express = require('express');
const mongoose = require('mongoose');
const Restaurant = require('../models/restaurant.model');
const Edible = require('../models/edible.model');
const Review = require('../models/review.model');

const router = express.Router();
const SITE_URL = 'https://www.zoodmiz.ir';
const BRAND = 'زودمیز';
const DEFAULT_IMAGE = `${SITE_URL}/photos/hero-restaurant.jpeg`;

const organization = {
  '@type': 'Organization',
  name: BRAND,
  url: SITE_URL,
  logo: `${SITE_URL}/photos/zoodmiz.svg`,
  email: 'info@zoodmiz.ir',
  telephone: '+98814253060',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'همدان',
    addressCountry: 'IR',
  },
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: BRAND,
  url: SITE_URL,
  inLanguage: 'fa-IR',
  publisher: { '@id': `${SITE_URL}/#organization` },
};

const servicePages = {
  '/digital-menu': {
    title: 'منوی دیجیتال رستوران و منوی QR | زودمیز',
    description: 'منوی آنلاین رستوران را با دسته‌بندی، تصویر و قیمت مدیریت کنید و لینک منوی هر میز را با QR در اختیار مهمان بگذارید.',
    h1: 'منوی دیجیتال رستوران؛ منوی به‌روز روی میز مهمان',
    intro: 'با منوی دیجیتال زودمیز، رستوران می‌تواند دسته‌بندی غذاها، توضیحات، تصویر و قیمت ثبت‌شده را در پنل مدیریت کند. مهمان از طریق لینک منو یا QR میز به اطلاعات همان رستوران دسترسی پیدا می‌کند؛ برای دیدن منو نیازی به نصب اپلیکیشن نیست.',
    sections: [
      ['منوی آنلاین چه مشکلی را حل می‌کند؟', 'وقتی قیمت یا موجودی تغییر می‌کند، منوی کاغذی به‌روزرسانی پرهزینه و کندی دارد. منوی آنلاین به مدیر اجازه می‌دهد اطلاعات ثبت‌شده را در پنل اصلاح کند و نسخه دیجیتال را در اختیار مشتری قرار دهد. دقت نمایش همچنان به به‌روزرسانی به‌موقع رستوران وابسته است.'],
      ['QR اختصاصی هر میز', 'هر میز می‌تواند لینک منوی مربوط به همان میز را داشته باشد. مهمان QR را با دوربین تلفن همراه اسکن می‌کند، منو را می‌بیند و در صورت تمایل سفارش ثبت می‌کند. رستوران می‌تواند QR را چاپ کند و روی میز بگذارد.'],
      ['چه اطلاعاتی در منو قرار دهید؟', 'برای کمک به انتخاب مشتری، نام روشن غذا، توضیح کوتاه، دسته‌بندی، قیمت و تصویر مرتبط را ثبت کنید. اگر غذایی موقتاً موجود نیست، اطلاعات آن را در پنل به‌روز کنید. از درج ادعای حساسیت‌زایی یا ترکیباتی که تأیید نشده‌اند خودداری کنید.'],
      ['شروع کار با منوی دیجیتال', 'حساب رستوران را ایجاد کنید، مشخصات کسب‌وکار را تکمیل کنید، غذاها و میزها را وارد کنید و لینک QR را روی میز قرار دهید. برای آشنایی با سایر قابلیت‌ها به صفحه امکانات زودمیز بروید.'],
    ],
    faqs: [
      ['آیا مشتری برای دیدن منو باید اپلیکیشن نصب کند؟', 'خیر؛ منو در مرورگر تلفن همراه باز می‌شود و QR میز می‌تواند کاربر را مستقیم به منوی همان میز هدایت کند.'],
      ['آیا منو خودکار موجودی و قیمت را از صندوق می‌گیرد؟', 'در نسخه فعلی، اطلاعات ثبت‌شده در پنل مبناست؛ اتصال به صندوق فروشگاهی در این صفحه وعده داده نمی‌شود.'],
    ],
  },
  '/online-food-ordering': {
    title: 'ثبت سفارش آنلاین در رستوران با QR میز | زودمیز',
    description: 'مهمان منوی دیجیتال میز را باز می‌کند و سفارش را برای رستوران می‌فرستد؛ سفارش‌های ثبت‌شده از داشبورد پیگیری می‌شوند.',
    h1: 'ثبت سفارش غذا از منوی دیجیتال میز',
    intro: 'زودمیز به رستوران کمک می‌کند سفارش داخل سالن را از مسیر دیجیتال دریافت کند: مهمان QR روی میز را اسکن می‌کند، غذاها را انتخاب می‌کند و سفارش را ثبت می‌کند؛ رستوران سفارش را در پنل می‌بیند و وضعیتش را مدیریت می‌کند.',
    sections: [
      ['سفارش آنلاین در زودمیز یعنی چه؟', 'منظور از سفارش آنلاین در این محصول، ثبت سفارش مهمان از منوی دیجیتال رستوران و ارسال آن به پنل رستوران است. این قابلیت به‌خودی‌خود به معنی پیک، ارسال به نشانی منزل، پرداخت اینترنتی یا اتصال به سامانه‌های تحویل غذا نیست.'],
      ['جریان سفارش برای مهمان', 'مهمان منوی مرتبط با میز را باز می‌کند، آیتم‌ها را به سبد اضافه می‌کند و اطلاعات لازم برای ثبت سفارش را وارد می‌کند. برای ثبت سفارش ممکن است ورود یا احراز شماره تلفن لازم باشد. سفارش نهایی باید مطابق وضعیت نمایش‌داده‌شده در برنامه پیگیری شود.'],
      ['مدیریت سفارش در رستوران', 'سفارش‌های رسیده در داشبورد رستوران قابل مشاهده‌اند و کارکنان می‌توانند وضعیت آن‌ها را در جریان کار به‌روزرسانی کنند. رستوران باید یک مسئول پاسخ‌گو در هر شیفت تعیین کند و در صورت تغییر موجودی غذا، منو را اصلاح کند.'],
      ['راه‌اندازی سفارش QR', 'ابتدا منو و میزها را تکمیل کنید، سپس لینک یا QR هر میز را در محل مناسب قرار دهید. پیش از استفاده عمومی، یک سفارش آزمایشی ثبت و دریافت آن در داشبورد را بررسی کنید.'],
    ],
    faqs: [
      ['آیا زودمیز سفارش را به آدرس مشتری ارسال می‌کند؟', 'این صفحه درباره سفارش از منوی دیجیتال میز و دریافت آن توسط رستوران است؛ ارسال بیرون‌بر یا پیک در اینجا به‌عنوان قابلیت موجود معرفی نمی‌شود.'],
      ['سفارش‌های ثبت‌شده را کجا ببینم؟', 'سفارش‌ها در پنل مدیریت رستوران نمایش داده می‌شوند و کارکنان می‌توانند وضعیت آن‌ها را پیگیری کنند.'],
    ],
  },
  '/table-reservation': {
    title: 'رزرو آنلاین میز رستوران و مدیریت درخواست‌ها | زودمیز',
    description: 'مهمان برای زمان و تعداد نفرات درخواست رزرو ثبت می‌کند؛ رستوران درخواست‌ها و ظرفیت میزها را از پنل پیگیری می‌کند.',
    h1: 'رزرو آنلاین میز رستوران با زودمیز',
    intro: 'زودمیز جریان ثبت درخواست رزرو میز را به فهرست رستوران‌ها و مدیریت میزها متصل می‌کند. مهمان رستوران را انتخاب می‌کند، زمان و تعداد نفرات را وارد می‌کند و رستوران درخواست را در پنل بررسی می‌کند.',
    sections: [
      ['رزرو میز چگونه انجام می‌شود؟', 'در صفحه رستوران، مهمان از میان میزها و زمان‌های قابل انتخاب درخواست می‌فرستد. سامانه پیش از ثبت، ظرفیت میز و تداخل زمانی را بررسی می‌کند. درخواست ثبت‌شده ممکن است در انتظار تأیید رستوران باشد؛ ارسال درخواست را نباید بدون مشاهده وضعیت، رزرو قطعی تلقی کرد.'],
      ['مدیریت رزرو در سمت رستوران', 'رستوران میزها و ظرفیت هر میز را در پنل تعریف می‌کند و درخواست‌های رزرو را بررسی می‌کند. به‌روزرسانی وضعیت میز و تعیین مسئول پاسخ‌گو در شیفت کمک می‌کند از ناهماهنگی بین ظرفیت واقعی و اطلاعات سامانه کاسته شود.'],
      ['اطلاعات لازم برای تصمیم بهتر', 'مهمان باید بتواند نام و نشانی رستوران، اطلاعات منوی ثبت‌شده، زمان انتخابی و وضعیت درخواست را بررسی کند. اطلاعات تماس یا ساعت کاری را تنها در صورتی منتشر کنید که رستوران آن‌ها را تأیید کرده باشد.'],
      ['ظرفیت و تأیید نهایی', 'سامانه کنترل ظرفیت و تداخل زمانی دارد، اما کیفیت عملیات به داده درست و رفتار هم‌زمان کاربران نیز وابسته است. رستوران باید درخواست‌های ورودی را به‌موقع بررسی کند و در صورت تغییر شرایط، با مهمان هماهنگ شود.'],
    ],
    faqs: [
      ['آیا ثبت درخواست به معنی تأیید نهایی رزرو است؟', 'وضعیت درخواست را در سامانه بررسی کنید؛ رستوران درخواست‌های ثبت‌شده را مدیریت می‌کند و تأیید نهایی باید روشن باشد.'],
      ['چند روز جلوتر می‌توان درخواست فرستاد؟', 'در رابط فعلی، بازه انتخاب زمان تا چهارده روز آینده در نظر گرفته شده است؛ زمان‌های گذشته یا فاقد ظرفیت قابل انتخاب نیستند.'],
    ],
  },
  '/features': {
    title: 'امکانات زودمیز برای مهمان و رستوران | منو، QR و رزرو',
    description: 'با امکانات موجود زودمیز آشنا شوید: جست‌وجوی رستوران، منوی دیجیتال، سفارش QR میز، مدیریت رزرو و گزارش‌های داشبورد.',
    h1: 'امکانات سامانه زودمیز',
    intro: 'زودمیز دو جریان را کنار هم قرار می‌دهد: مهمان رستوران‌ها را جست‌وجو می‌کند، منو و مسیر را می‌بیند و درخواست رزرو می‌فرستد؛ رستوران منو، میز، سفارش و رزرو را از پنل مدیریت می‌کند.',
    sections: [
      ['برای مهمان', 'جست‌وجوی رستوران‌ها و بررسی اطلاعات ثبت‌شده؛ دیدن منوی دیجیتال؛ ثبت درخواست رزرو؛ سفارش از طریق QR میز؛ و مشاهده برآورد مسیر در صورت فعال بودن سرویس نقشه و دسترسی به موقعیت.'],
      ['برای رستوران', 'ثبت و مدیریت غذاها و دسته‌بندی‌های منو؛ تعریف میز و ظرفیت؛ قراردادن لینک QR میز؛ مشاهده و به‌روزرسانی سفارش‌ها و رزروها؛ و مرور گزارش‌های موجود در داشبورد.'],
      ['وابستگی‌های مهم', 'زمان مسیر به سرویس نقشه و موقعیت وابسته است و تضمینی نیست. ظرفیت و منو به صحت داده‌هایی وابسته‌اند که رستوران وارد و به‌روز می‌کند. قابلیت‌هایی مثل پرداخت آنلاین، مدیریت چندشعبه‌ای یا ارسال پیک در این صفحه جزو قابلیت‌های تأییدشده معرفی نمی‌شوند.'],
    ],
    faqs: [],
  },
  '/pricing': {
    title: 'شرایط همکاری و تعرفه زودمیز برای رستوران‌ها',
    description: 'برای اطلاع از شرایط جاری استفاده از پنل مدیریت رستوران زودمیز، راه‌اندازی منوی دیجیتال و همکاری با تیم تماس بگیرید.',
    h1: 'شرایط همکاری با زودمیز',
    intro: 'هزینه و شرایط راه‌اندازی می‌تواند به نیاز رستوران و دامنه استفاده بستگی داشته باشد. برای جلوگیری از نمایش تعرفه یا طرح پرداختی که در سامانه فعال نیست، شرایط فعلی را مستقیماً از تیم زودمیز بپرسید.',
    sections: [
      ['چه مواردی را پیش از شروع مشخص کنیم؟', 'تعداد میزها، اندازه منو، نحوه آماده‌سازی QR، افرادی که پنل را مدیریت می‌کنند، شیوه رسیدگی به سفارش و رزرو، و نیاز به آموزش یا ورود اولیه اطلاعات را مطرح کنید.'],
      ['امکانات پنل', 'پنل برای مدیریت اطلاعات منو، میزها، سفارش‌های ثبت‌شده و رزروها طراحی شده است. دسترسی دقیق هر قابلیت را هنگام گفت‌وگو با تیم و پیش از توافق بررسی کنید.'],
      ['درخواست اطلاعات همکاری', 'برای دریافت جزئیات به‌روز، نام رستوران، شهر و راه ارتباطی خود را از طریق ایمیل یا تلفن رسمی اعلام کنید. هیچ مبلغ یا تخفیف تأییدنشده‌ای در این صفحه درج نشده است.'],
    ],
    faqs: [],
  },
  '/about': {
    title: 'درباره زودمیز | سامانه دیجیتال رستوران',
    description: 'با زودمیز آشنا شوید؛ سامانه‌ای برای پیوند تجربه مهمان در جست‌وجو و رزرو با مدیریت منو، میز و سفارش رستوران.',
    h1: 'درباره زودمیز',
    intro: 'زودمیز برای ساده‌ترکردن ارتباط میان مهمان و رستوران ساخته شده است: مهمان اطلاعات رستوران، منو و رزرو را بررسی می‌کند و رستوران ابزارهایی برای مدیریت منو، میزها و سفارش‌های دیجیتال در اختیار دارد.',
    sections: [
      ['چرا زودمیز ساخته شد؟', 'پیداکردن گزینه مناسب برای غذا معمولاً نیازمند جابه‌جایی بین نقشه، شبکه اجتماعی، منو و تماس تلفنی است. زودمیز تلاش می‌کند بخش بیشتری از اطلاعات لازم را در یک مسیر قابل استفاده گرد آورد.'],
      ['نگاه ما به اطلاعات درست', 'اطلاعات رستوران باید توسط خود کسب‌وکار تأیید و به‌روز شود. مسیر جاده‌ای یک تخمین است، رزرو تا زمان مشاهده وضعیت نهایی قابل پیگیری است و محتوای منو جایگزین پرسش درباره حساسیت غذایی یا جزئیات تأییدنشده نیست.'],
      ['همکاری با رستوران‌ها', 'برای اصلاح اطلاعات، راه‌اندازی پنل یا همکاری در محدوده فعالیت خود با تیم تماس بگیرید. بازخورد مهمان و رستوران برای اولویت‌بندی بهبودهای بعدی استفاده می‌شود.'],
    ],
    faqs: [],
  },
  '/contact': {
    title: 'تماس با زودمیز | پشتیبانی و همکاری رستوران‌ها',
    description: 'برای راه‌اندازی پنل، همکاری رستوران، پرسش‌های فنی یا اصلاح اطلاعات زودمیز از راه‌های تماس رسمی استفاده کنید.',
    h1: 'تماس با زودمیز',
    intro: 'برای پرسش درباره راه‌اندازی، شرایط همکاری رستوران، پشتیبانی یا اصلاح اطلاعات، از راه‌های ارتباطی زیر استفاده کنید.',
    sections: [
      ['ایمیل', 'برای درخواست‌های پشتیبانی و همکاری به info@zoodmiz.ir پیام بدهید. در پیام، نام رستوران، شهر و شرح کوتاه درخواست را بنویسید و از ارسال اطلاعات حساس مشتریان خودداری کنید.'],
      ['تلفن', 'تلفن: ۰۸۱-۴۲۵۳۰۶۰ · همراه: ۰۹۱۸۷۱۱۴۲۸۲'],
      ['نشانی', 'همدان، دانشگاه بوعلی سینا، مرکز نوآوری و شتابدهی کندو، طبقه دوم. پیش از مراجعه حضوری، هماهنگی تلفنی انجام دهید.'],
    ],
    faqs: [],
  },
};

const articles = [
  {
    slug: 'restaurant-digital-menu-guide',
    title: 'راهنمای منوی دیجیتال رستوران؛ از آماده‌سازی تا انتشار',
    description: 'برای ساخت منوی دیجیتال رستوران، دسته‌بندی و قیمت‌ها را آماده کنید، عکس و توضیح دقیق بنویسید و تغییرات را منظم به‌روز نگه دارید.',
    keyword: 'منوی دیجیتال رستوران',
    sections: [
      ['منوی دیجیتال چه زمانی مفید است؟', 'وقتی منو مرتب تغییر می‌کند یا مهمان پیش از سفارش می‌خواهد غذاها و قیمت‌های ثبت‌شده را ببیند، نسخه دیجیتال می‌تواند دسترسی به اطلاعات را آسان‌تر کند. مزیت واقعی زمانی ایجاد می‌شود که محتوا کامل و تازه باشد؛ انتقال یک منوی ناقص از کاغذ به صفحه، تجربه را بهتر نمی‌کند.'],
      ['اطلاعات منو را پیش از ساخت آماده کنید', 'فهرست غذاها را به دسته‌های روشن تقسیم کنید. برای هر مورد نام قابل فهم، توضیح کوتاه، قیمت تأییدشده و تصویر مرتبط داشته باشید. اگر اطلاعاتی مانند مواد تشکیل‌دهنده یا آلرژن‌ها را درج می‌کنید، صحت آن را با آشپزخانه بررسی کنید.'],
      ['طراحی برای تلفن همراه', 'بیشتر مهمانان منو را روی صفحه کوچک می‌خوانند. عنوان و قیمت باید به‌سادگی پیدا شود، متن توضیح طولانی نباشد و تصویر باعث کندی بارگذاری نشود. کیفیت خوانایی را با تلفن‌های مختلف و اینترنت معمولی آزمایش کنید.'],
      ['نگهداری و به‌روزرسانی', 'یک مسئول برای تغییر قیمت و وضعیت موجودی مشخص کنید. پیش از ساعت شلوغ، آیتم‌های ناموجود و تغییرات روز را بررسی کنید. تاریخ و مالک آخرین بازبینی داخلی می‌تواند از باقی‌ماندن اطلاعات نادرست جلوگیری کند.'],
      ['انتشار با QR میز', 'پس از تکمیل منو، لینک هر میز را با دوربین چند تلفن آزمایش کنید و مطمئن شوید به منوی درست می‌رسد. QR را در محل قابل دسترس بگذارید و راه جایگزین مانند لینک کوتاه یا منوی چاپی را برای مواقع اختلال حفظ کنید.'],
    ],
    links: [['منوی دیجیتال زودمیز', '/digital-menu'], ['امکانات سامانه', '/features'], ['شرایط همکاری', '/pricing']],
  },
  {
    slug: 'how-to-create-qr-menu',
    title: 'چگونه منوی QR Code برای رستوران بسازیم؟',
    description: 'مراحل آماده‌سازی منوی QR رستوران را مرور کنید: محتوای منو، لینک میز، چاپ QR، آزمایش روی موبایل و برنامه به‌روزرسانی.',
    keyword: 'منوی QR Code رستوران',
    sections: [
      ['QR Code چه کاری انجام می‌دهد؟', 'کد QR یک راه سریع برای بازکردن لینک منو با دوربین تلفن همراه است. خود کد محتوا یا سفارش را تضمین نمی‌کند؛ کیفیت تجربه به صفحه مقصد، سرعت بارگذاری و به‌روز بودن اطلاعات بستگی دارد.'],
      ['مرحله اول: منو و لینک مقصد', 'پیش از چاپ، دسته‌بندی، نام غذا، قیمت و توضیحات را بازبینی کنید. لینک مقصد باید روی تلفن همراه باز شود و به منوی همان رستوران یا میز هدایت کند. اگر لینک میز اختصاصی است، آن را با شناسه همان میز آزمایش کنید.'],
      ['مرحله دوم: چاپ و جای‌گذاری', 'کد را با اندازه و کنتراست کافی چاپ کنید، حاشیه امن اطراف آن را حفظ کنید و روی سطحی بگذارید که نور یا انعکاس مانع اسکن نشود. کنار کد یک راهنمای کوتاه برای اسکن بنویسید.'],
      ['مرحله سوم: آزمون و نگهداری', 'با چند دوربین و دستگاه متفاوت اسکن کنید. لینک را بعد از چاپ دوباره بررسی کنید و برای اصلاح منو مسئول تعیین کنید. در زمان قطعی اینترنت یا شارژ نداشتن تلفن مهمان، منوی جایگزین را در دسترس نگه دارید.'],
      ['اتصال QR به سفارش میز', 'در زودمیز لینک QR میز می‌تواند مهمان را به منوی همان میز برساند و امکان ثبت سفارش را فراهم کند. قبل از استفاده روزمره، یک سفارش آزمایشی ارسال و دریافت آن را در پنل رستوران تأیید کنید.'],
    ],
    links: [['سفارش QR میز', '/online-food-ordering'], ['منوی دیجیتال', '/digital-menu'], ['پنل رستوران', '/features']],
  },
  {
    slug: 'restaurant-sales-practical-guide',
    title: 'روش‌های عملی بهبود فروش رستوران با داده و منوی دقیق',
    description: 'راهکارهای قابل سنجش برای بهبود فروش رستوران: کاهش اصطکاک سفارش، به‌روزرسانی منو، آموزش کارکنان و بررسی داده واقعی.',
    keyword: 'افزایش فروش رستوران',
    sections: [
      ['ابتدا خط مبنا را اندازه بگیرید', 'تعداد سفارش، میانگین مبلغ سفارش، آیتم‌های پرفروش و زمان‌های شلوغ را برای یک دوره مشخص ثبت کنید. بدون خط مبنا معلوم نیست تغییر منو یا تبلیغ واقعاً نتیجه داشته است یا نه.'],
      ['منو را برای انتخاب آسان‌تر مرتب کنید', 'دسته‌بندی کوتاه و نام‌های قابل فهم، پیدا کردن گزینه مناسب را آسان می‌کند. توضیح غذا را واقعی و مختصر بنویسید و قیمت را در جای روشن نمایش دهید. برجسته‌کردن یک آیتم زمانی مفید است که موجود، آماده‌سازی‌پذیر و باکیفیت باشد.'],
      ['زمان انتظار و فرایند سفارش را بررسی کنید', 'درخواست‌های تکراری، سفارش‌های ناقص و تأخیر در پاسخ‌گویی را ثبت کنید. ابزار دیجیتال می‌تواند برخی مراحل ثبت سفارش را ساده کند، اما جایگزین هماهنگی سالن و آشپزخانه نیست.'],
      ['آزمون کوچک انجام دهید', 'یک تغییر مشخص مانند بازنویسی توضیح یک دسته یا قراردادن QR در محل مناسب را برای دوره محدود امتحان کنید. نتیجه را با دوره مشابه و تعداد سفارش مقایسه کنید؛ هم‌زمان چند تغییر ندهید تا علت نتیجه روشن بماند.'],
      ['استفاده از داشبورد', 'گزارش سفارش و فروش می‌تواند سرنخ‌هایی برای تصمیم‌گیری بدهد. داده را با شناخت کارکنان و هزینه مواد اولیه کنار هم ببینید؛ فروش بیشتر بدون کنترل هزینه لزوماً به معنی سود بیشتر نیست.'],
    ],
    links: [['گزارش‌های زودمیز', '/features'], ['سفارش QR', '/online-food-ordering'], ['شرایط استفاده', '/pricing']],
  },
  {
    slug: 'restaurant-table-reservation-management',
    title: 'مدیریت رزرو میز رستوران؛ ظرفیت، تأیید و پیگیری',
    description: 'فرایند مدیریت رزرو میز رستوران را با تعریف ظرفیت، زمان پاسخ‌گویی، ثبت وضعیت و هماهنگی کارکنان منظم‌تر کنید.',
    keyword: 'مدیریت رزرو میز رستوران',
    sections: [
      ['ظرفیت واقعی را تعریف کنید', 'تعداد صندلی هر میز، زمان آماده‌سازی دوباره و محدودیت ترکیب میزها را مشخص کنید. ظرفیت قابل رزرو با تعداد کل صندلی یکی نیست؛ میزهای در حال سرویس یا خارج از دسترس را در تصمیم لحاظ کنید.'],
      ['وضعیت درخواست را روشن نگه دارید', 'درخواست تازه، تأییدشده و لغوشده نباید با هم اشتباه شوند. مهمان باید بداند آیا رزرو نهایی شده است و رستوران نیز باید در هر شیفت فردی برای بررسی درخواست‌های جدید داشته باشد.'],
      ['از تداخل و خطای انسانی بکاهید', 'درخواست‌ها را در یک محل ثبت کنید و تغییر زمان یا لغو را بلافاصله اعمال کنید. قبل از تأیید، زمان، تعداد نفرات و ظرفیت را بازبینی کنید. کنترل نرم‌افزاری تداخل مفید است، اما جایگزین رویه روشن و پیگیری کارکنان نیست.'],
      ['شاخص‌های عملیاتی را مرور کنید', 'نرخ تأیید، لغو، عدم حضور و زمان پاسخ را در بازه‌های زمانی ثابت بررسی کنید. اگر اطلاعات مشتری برای پیگیری نگهداری می‌شود، دسترسی را محدود و فقط داده لازم را ذخیره کنید.'],
      ['رزرو دیجیتال در زودمیز', 'زودمیز درخواست رزرو را با میزها و ظرفیت ثبت‌شده مرتبط می‌کند. پیش از اتکا در ساعات شلوغ، جریان درخواست هم‌زمان و فرایند تأیید کارکنان را با رزرو آزمایشی بررسی کنید.'],
    ],
    links: [['رزرو میز زودمیز', '/table-reservation'], ['امکانات مدیریت', '/features'], ['تماس با تیم', '/contact']],
  },
  {
    slug: 'reduce-restaurant-management-costs',
    title: 'چطور هزینه‌های مدیریت رستوران را کنترل کنیم؟',
    description: 'برای کنترل هزینه مدیریت رستوران، هزینه‌های تکراری و دوباره‌کاری را ثبت کنید و تغییرهای دیجیتال را با آزمون محدود بسنجید.',
    keyword: 'کاهش هزینه مدیریت رستوران',
    sections: [
      ['هزینه را پیش از خرید ابزار بشناسید', 'زمان کارکنان برای اصلاح منو، پاسخ به تماس‌ها، بازنویسی سفارش و هماهنگی رزرو را برآورد کنید. هزینه چاپ مجدد منو و خطاهای عملیاتی را جداگانه ثبت کنید تا مشخص شود کدام مشکل ارزش حل‌کردن دارد.'],
      ['فرایندها را ساده کنید', 'مسئول هر کار و مسیر تحویل سفارش را روشن کنید. یک ابزار جدید اگر اطلاعات را در چند محل تکرار کند، ممکن است هزینه بیشتری بسازد. پیش از استقرار، مشخص کنید کدام ثبت یا تماس دستی حذف می‌شود و کدام همچنان ضروری است.'],
      ['منوی دیجیتال و سفارش QR', 'منوی قابل به‌روزرسانی می‌تواند نیاز به چاپ مجدد را در برخی تغییرات کاهش دهد و سفارش QR بخشی از ثبت را دیجیتال کند. نتیجه به عادت مشتری، کیفیت اینترنت و نحوه هماهنگی آشپزخانه وابسته است؛ صرف نصب ابزار صرفه‌جویی را تضمین نمی‌کند.'],
      ['با یک محدوده کوچک شروع کنید', 'ابتدا چند میز یا یک شیفت را انتخاب کنید. زمان خدمت، خطا، هزینه چاپ و بازخورد مهمان را با روش قبلی مقایسه کنید. اگر کارکنان مجبور به دوباره‌کاری شدند، فرایند را پیش از گسترش اصلاح کنید.'],
      ['بازگشت سرمایه را واقع‌بینانه بسنجید', 'هزینه اشتراک، زمان آموزش، پشتیبانی، تجهیزات چاپ و زمان کارکنان را در محاسبه بگذارید. کاهش هزینه باید با داده خود رستوران سنجیده شود، نه با وعده عمومی فروشنده.'],
    ],
    links: [['مدیریت منوی دیجیتال', '/digital-menu'], ['سفارش QR میز', '/online-food-ordering'], ['تماس', '/contact']],
  },
];

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));

const absoluteUrl = (value) => {
  if (!value) return DEFAULT_IMAGE;
  try {
    if (value.startsWith('/') && !value.startsWith('//')) {
      const url = new URL(value, SITE_URL);
      return url.origin === SITE_URL ? url.href : DEFAULT_IMAGE;
    }
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : DEFAULT_IMAGE;
  } catch {
    return DEFAULT_IMAGE;
  }
};

const jsonForScript = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const schemaGraph = (extra = []) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { ...organization, '@id': `${SITE_URL}/#organization` },
    website,
    ...extra,
  ],
});

const breadcrumbSchema = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

const renderFaq = (faqs) => {
  if (!faqs?.length) return '';
  return `<section aria-labelledby="faq-title"><h2 id="faq-title">پرسش‌های متداول</h2>${faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</section>`;
};

const renderSections = (sections = []) =>
  sections.map(([title, text]) => `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p></section>`).join('');

const renderLinks = (links = []) =>
  links.length
    ? `<nav class="related" aria-label="صفحات مرتبط"><h2>مطالب و خدمات مرتبط</h2><ul>${links.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join('')}</ul></nav>`
    : '';

const pageStyles = `
  :root{color-scheme:light;--ink:#172b3a;--primary:#176b75;--muted:#586875;--line:#dce5e8;--paper:#fff;--wash:#f3f7f7}
  *{box-sizing:border-box}body{margin:0;background:var(--wash);color:var(--ink);font-family:Tahoma,Arial,sans-serif;line-height:1.9}
  a{color:var(--primary);text-underline-offset:3px}a:hover{text-decoration-thickness:2px}
  .skip{position:absolute;inset-inline-start:-9999px}.skip:focus{inset-inline-start:1rem;top:1rem;background:#fff;padding:.5rem;z-index:5}
  header{background:#fff;border-bottom:1px solid var(--line)}.bar,main,footer{width:min(100% - 2rem,1000px);margin-inline:auto}
  .bar{min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
  .brand{font-weight:bold;font-size:1.25rem;text-decoration:none}.nav{display:flex;gap:.8rem;flex-wrap:wrap;font-size:.9rem}
  main{padding-block:2rem 3rem}.crumb{font-size:.85rem;color:var(--muted);margin-bottom:1rem}
  article,.hero,.card,details{background:var(--paper);border:1px solid var(--line);border-radius:1rem}
  article{padding:clamp(1rem,4vw,2.25rem)}.hero{padding:clamp(1.25rem,5vw,3rem);margin-bottom:1rem}
  h1{font-size:clamp(1.8rem,5vw,2.65rem);line-height:1.5;margin:.2rem 0 1rem}
  h2{font-size:1.3rem;line-height:1.6;margin:1.5rem 0 .4rem}h3{font-size:1.05rem}
  p,li{color:#334653}.lead{font-size:1.08rem;color:#344a57}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:1rem}
  .card{padding:1rem;text-decoration:none;color:inherit}.card h2{margin-top:0}.cta{display:inline-flex;align-items:center;justify-content:center;margin:.5rem .3rem .1rem 0;padding:.65rem 1rem;border-radius:.7rem;background:var(--primary);color:#fff;text-decoration:none;font-weight:bold}
  .cta.secondary{background:#fff;border:1px solid var(--primary);color:var(--primary)}.meta{color:var(--muted);font-size:.9rem}
  details{padding:.75rem 1rem;margin:.6rem 0}summary{cursor:pointer;font-weight:bold}footer{border-top:1px solid var(--line);padding:1.5rem 0 2rem;color:var(--muted);font-size:.9rem}
  .menu-list{padding:0;list-style:none}.menu-list li{padding:.8rem 0;border-bottom:1px solid var(--line)}.menu-list h3{margin:0}
  @media(max-width:600px){.bar{padding-block:.6rem}.nav{gap:.5rem;font-size:.82rem}main{padding-top:1rem}}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important}}
`;

const renderPage = ({
  title,
  description,
  canonical,
  body,
  image = DEFAULT_IMAGE,
  schemas = [],
  robots = 'index,follow,max-image-preview:large',
  type = 'website',
}) => {
  const graph = schemaGraph(schemas);
  const safeCanonical = `${SITE_URL}${canonical}`;
  const safeImage = absoluteUrl(image);
  return `<!doctype html>
<html lang="fa-IR" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#176b75"><meta name="robots" content="${escapeHtml(robots)}">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(safeCanonical)}"><link rel="alternate" hreflang="fa-IR" href="${escapeHtml(safeCanonical)}"><link rel="alternate" hreflang="x-default" href="${escapeHtml(safeCanonical)}">
<link rel="icon" type="image/svg+xml" href="/photos/zoodmiz.svg">
<meta property="og:type" content="${escapeHtml(type)}"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(safeCanonical)}"><meta property="og:image" content="${escapeHtml(safeImage)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(safeImage)}">
<style>${pageStyles}</style><script type="application/ld+json">${jsonForScript(graph)}</script>
</head>
<body><a class="skip" href="#main">رفتن به محتوای اصلی</a>
<header><div class="bar"><a class="brand" href="/" aria-label="صفحه اصلی زودمیز">زودمیز</a><nav class="nav" aria-label="ناوبری اصلی">
<a href="/restaurants">رستوران‌ها</a><a href="/features">امکانات</a><a href="/digital-menu">منوی دیجیتال</a><a href="/table-reservation">رزرو میز</a><a href="/blog">وبلاگ</a><a href="/contact">تماس</a>
</nav></div></header>
<main id="main">${body}</main>
<footer><p>زودمیز؛ سامانه‌ای برای منوی دیجیتال، سفارش از روی میز و درخواست رزرو رستوران.</p><p><a href="/about">درباره ما</a> · <a href="/pricing">شرایط همکاری</a> · <a href="mailto:info@zoodmiz.ir">info@zoodmiz.ir</a></p></footer>
</body></html>`;
};

const renderCrumb = (items) =>
  `<nav class="crumb" aria-label="مسیر صفحه">${items.map((item, index) => `${index ? ' ← ' : ''}${item.url ? `<a href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>` : escapeHtml(item.name)}`).join('')}</nav>`;

const staticUrls = () => [
  '/', '/features', '/digital-menu', '/online-food-ordering',
  '/table-reservation', '/pricing', '/about', '/contact', '/blog',
  ...articles.map((article) => `/blog/${article.slug}`),
];

const slugify = (value) => {
  const transliteration = {
    'ا': 'a', 'آ': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j',
    'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
    'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z',
    'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k', 'گ': 'g', 'ل': 'l',
    'م': 'm', 'ن': 'n', 'و': 'v', 'ه': 'h', 'ی': 'y', 'ء': '',
  };
  const output = [...String(value).toLowerCase()].map((char) => {
    if (transliteration[char] !== undefined) return transliteration[char];
    if (/[a-z0-9]/.test(char)) return char;
    return ' ';
  }).join('');
  return output.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'restaurant';
};

const restaurantPath = (restaurant) =>
  `/r/${restaurant._id}/${slugify(restaurant.name)}`;

const isIndexableRestaurant = (restaurant, menuCount) =>
  Boolean(
    restaurant.name?.trim() &&
    menuCount >= 3 &&
    (restaurant.description?.trim().length >= 40 ||
      restaurant.address?.city?.trim() ||
      restaurant.address?.street?.trim())
  );

const getPublicRestaurants = async () =>
  Restaurant.find({ isActive: { $ne: false } })
    .select('name description address phone image location')
    .sort({ name: 1 })
    .lean();

const renderHome = async () => {
  const restaurants = await getPublicRestaurants();
  const cards = restaurants.slice(0, 6).map((restaurant) => {
    const path = restaurantPath(restaurant);
    const city = restaurant.address?.city ? `<p class="meta">${escapeHtml(restaurant.address.city)}</p>` : '';
    return `<a class="card" href="${escapeHtml(path)}"><h2>${escapeHtml(restaurant.name)}</h2>${restaurant.description ? `<p>${escapeHtml(restaurant.description)}</p>` : ''}${city}<span>مشاهده اطلاعات و منو ←</span></a>`;
  }).join('');
  const body = `${renderCrumb([{ name: 'خانه' }])}
<section class="hero"><p class="meta">زودمیز برای مهمان و رستوران</p><h1>رستوران مناسب را پیدا کنید؛ منو، مسیر و رزرو را یک‌جا ببینید</h1>
<p class="lead">رستوران‌های اطراف را جست‌وجو کنید، منوی ثبت‌شده را بررسی کنید و برای زمان دلخواه درخواست رزرو بفرستید. رستوران‌ها هم منو، میزها و سفارش‌های QR را از پنل مدیریت می‌کنند.</p>
<a class="cta" href="/restaurants">پیدا کردن رستوران</a><a class="cta secondary" href="/digital-menu">آشنایی با منوی دیجیتال</a></section>
<article><h2>برای مهمان: انتخاب آگاهانه‌تر</h2><p>با دسترسی به موقعیت مکانی می‌توانید رستوران‌های نزدیک را بررسی کنید. اگر سرویس مسیر فعال باشد، زمان تقریبی رانندگی هم نمایش داده می‌شود؛ این زمان تضمینی نیست و به سرویس نقشه، پوشش مسیر و موقعیت شما وابسته است. پیش از حرکت، اطلاعات رستوران و وضعیت درخواست رزرو را بررسی کنید.</p>
<h2>برای رستوران: منو و سفارش در یک پنل</h2><p>اطلاعات غذا و میز را ثبت کنید، QR هر میز را در اختیار مهمان بگذارید و سفارش‌ها و درخواست‌های رزرو را از داشبورد پیگیری کنید. تازگی قیمت، موجودی و ظرفیت به به‌روزرسانی رستوران وابسته است.</p>
<div class="grid"><a class="card" href="/digital-menu"><h2>منوی دیجیتال رستوران</h2><p>مدیریت دسته‌بندی، تصویر و قیمت‌های ثبت‌شده و دسترسی مهمان از طریق QR.</p></a><a class="card" href="/online-food-ordering"><h2>ثبت سفارش با QR میز</h2><p>ارسال سفارش داخل رستوران به پنل؛ این قابلیت به معنی پیک یا پرداخت آنلاین نیست.</p></a><a class="card" href="/table-reservation"><h2>درخواست رزرو میز</h2><p>انتخاب زمان و ظرفیت و پیگیری درخواست رزرو.</p></a></div>
<h2>رستوران‌های ثبت‌شده</h2>${cards ? `<div class="grid">${cards}</div>` : '<p>فهرست رستوران‌ها در حال تکمیل است.</p>'}
<h2>پرسش‌های متداول</h2><details><summary>آیا زمان رسیدن با ترافیک زنده تضمین می‌شود؟</summary><p>خیر. زمان مسیر یک برآورد وابسته به سرویس نقشه و موقعیت است و تضمین زمان رسیدن نیست.</p></details>
<details><summary>آیا زودمیز سفارش را به نشانی منزل می‌فرستد؟</summary><p>سفارش QR برای ثبت سفارش از منوی میز و دریافت آن توسط رستوران است؛ ارسال پیک در این صفحه به‌عنوان قابلیت موجود معرفی نمی‌شود.</p></details>
<details><summary>آیا درخواست رزرو بلافاصله قطعی است؟</summary><p>وضعیت درخواست را در سامانه ببینید و تا مشخص‌شدن تأیید نهایی، آن را رزرو قطعی تلقی نکنید.</p></details>
<p><a class="cta" href="/features">دیدن همه امکانات</a><a class="cta secondary" href="/contact">تماس با زودمیز</a></p></article>`;
  const schemas = [
    { '@type': 'WebPage', name: 'زودمیز | جست‌وجوی رستوران، منو و رزرو', url: `${SITE_URL}/`, inLanguage: 'fa-IR' },
    breadcrumbSchema([{ name: 'خانه', url: `${SITE_URL}/` }]),
    {
      '@type': 'FAQPage',
      mainEntity: [
        ['آیا زمان رسیدن با ترافیک زنده تضمین می‌شود؟', 'خیر. زمان مسیر یک برآورد وابسته به سرویس نقشه و موقعیت است و تضمین زمان رسیدن نیست.'],
        ['آیا زودمیز سفارش را به نشانی منزل می‌فرستد؟', 'سفارش QR برای ثبت سفارش از منوی میز و دریافت آن توسط رستوران است؛ ارسال پیک در این صفحه به‌عنوان قابلیت موجود معرفی نمی‌شود.'],
        ['آیا درخواست رزرو بلافاصله قطعی است؟', 'وضعیت درخواست را در سامانه ببینید و تا مشخص‌شدن تأیید نهایی، آن را رزرو قطعی تلقی نکنید.'],
      ].map(([question, answer]) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ];
  return renderPage({
    title: 'زودمیز | جست‌وجوی رستوران، منوی دیجیتال و رزرو میز',
    description: 'رستوران‌های اطراف را پیدا کنید، منو را ببینید و درخواست رزرو میز بفرستید. زودمیز ابزار مدیریت منو، QR و سفارش را هم برای رستوران فراهم می‌کند.',
    canonical: '/',
    body,
    schemas,
  });
};

const renderServicePage = (pathname) => {
  const page = servicePages[pathname];
  if (!page) return null;
  const breadcrumb = [{ name: 'خانه', url: `${SITE_URL}/` }, { name: page.h1 }];
  const body = `${renderCrumb(breadcrumb)}<article><h1>${escapeHtml(page.h1)}</h1><p class="lead">${escapeHtml(page.intro)}</p>${renderSections(page.sections)}${renderFaq(page.faqs)}${renderLinks([
    ['امکانات زودمیز', '/features'],
    ['رستوران‌ها', '/restaurants'],
    ['تماس با تیم', '/contact'],
  ])}<p><a class="cta" href="/dashboard/register">ساخت حساب رستوران</a><a class="cta secondary" href="/restaurants">دیدن رستوران‌ها</a></p></article>`;
  const extra = [
    { '@type': 'WebPage', name: page.title, url: `${SITE_URL}${pathname}`, description: page.description, inLanguage: 'fa-IR' },
    breadcrumbSchema(breadcrumb.map((item) => ({
      ...item, url: item.url || `${SITE_URL}${pathname}`,
    }))),
  ];
  if (page.faqs?.length) {
    extra.push({
      '@type': 'FAQPage',
      mainEntity: page.faqs.map(([question, answer]) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }
  return renderPage({ title: page.title, description: page.description, canonical: pathname, body, schemas: extra });
};

const renderArticle = (article) => {
  const canonical = `/blog/${article.slug}`;
  const breadcrumb = [
    { name: 'خانه', url: `${SITE_URL}/` },
    { name: 'وبلاگ', url: `${SITE_URL}/blog` },
    { name: article.title },
  ];
  const body = `${renderCrumb(breadcrumb)}<article><p class="meta">راهنمای کاربردی زودمیز · موضوع: ${escapeHtml(article.keyword)}</p><h1>${escapeHtml(article.title)}</h1>
${renderSections(article.sections)}${renderLinks(article.links)}<p class="meta">این مطلب راهنمای عمومی است؛ شرایط هر رستوران را با داده و عملیات واقعی همان کسب‌وکار بسنجید.</p></article>`;
  return renderPage({
    title: `${article.title} | وبلاگ زودمیز`,
    description: article.description,
    canonical,
    body,
    type: 'article',
    schemas: [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.description,
        mainEntityOfPage: `${SITE_URL}${canonical}`,
        url: `${SITE_URL}${canonical}`,
        image: DEFAULT_IMAGE,
        author: { '@type': 'Organization', name: BRAND, '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'fa-IR',
      },
      breadcrumbSchema(breadcrumb.map((item) => ({ ...item, url: item.url || `${SITE_URL}${canonical}` }))),
    ],
  });
};

const renderBlogIndex = () => {
  const cards = articles.map((article) => `<article class="card"><h2><a href="/blog/${article.slug}">${escapeHtml(article.title)}</a></h2><p>${escapeHtml(article.description)}</p><p class="meta">کلمه کلیدی محوری: ${escapeHtml(article.keyword)}</p><a href="/blog/${article.slug}">مطالعه راهنما ←</a></article>`).join('');
  const breadcrumb = [{ name: 'خانه', url: `${SITE_URL}/` }, { name: 'وبلاگ' }];
  const body = `${renderCrumb(breadcrumb)}<article><h1>راهنماهای کاربردی رستوران</h1><p class="lead">مقاله‌هایی درباره منوی دیجیتال، سفارش QR، رزرو میز و مدیریت عملیات رستوران؛ با تمرکز بر تصمیم‌هایی که در کار روزانه قابل آزمون‌اند.</p><div class="grid">${cards}</div></article>`;
  return renderPage({
    title: 'وبلاگ زودمیز | راهنمای منو، سفارش و مدیریت رستوران',
    description: 'راهنماهای کاربردی برای ساخت منوی دیجیتال، QR میز، بهبود فرایند سفارش، مدیریت رزرو و کنترل هزینه‌های رستوران.',
    canonical: '/blog',
    body,
    schemas: [
      { '@type': 'CollectionPage', name: 'وبلاگ زودمیز', url: `${SITE_URL}/blog`, inLanguage: 'fa-IR' },
      breadcrumbSchema(breadcrumb.map((item) => ({ ...item, url: item.url || `${SITE_URL}/blog` }))),
    ],
  });
};

const renderRestaurantsIndex = async () => {
  const restaurants = await getPublicRestaurants();
  const menuCounts = await Edible.aggregate([
    { $match: { menu: true, restaurant: { $in: restaurants.map((restaurant) => restaurant._id) } } },
    { $group: { _id: '$restaurant', count: { $sum: 1 } } },
  ]);
  const counts = new Map(menuCounts.map((entry) => [String(entry._id), entry.count]));
  const indexable = restaurants.filter((restaurant) =>
    isIndexableRestaurant(restaurant, counts.get(String(restaurant._id)) || 0)
  );
  const cards = restaurants.map((restaurant) => {
    const path = restaurantPath(restaurant);
    return `<article class="card"><h2><a href="${escapeHtml(path)}">${escapeHtml(restaurant.name)}</a></h2>${restaurant.description ? `<p>${escapeHtml(restaurant.description)}</p>` : ''}${restaurant.address?.city ? `<p class="meta">${escapeHtml(restaurant.address.city)}</p>` : ''}<a href="${escapeHtml(path)}">مشاهده جزئیات و منو ←</a></article>`;
  }).join('');
  const title = 'فهرست رستوران‌ها و منوی دیجیتال | زودمیز';
  const description = 'رستوران‌های ثبت‌شده در زودمیز را مرور کنید، اطلاعات و منوی هر رستوران را ببینید و برای رزرو یا سفارش از QR میز اقدام کنید.';
  const canonical = '/restaurants';
  const breadcrumb = [{ name: 'خانه', url: `${SITE_URL}/` }, { name: 'رستوران‌ها' }];
  const body = `${renderCrumb(breadcrumb)}<article><h1>رستوران‌های زودمیز</h1><p class="lead">${escapeHtml(description)}</p>${cards ? `<div class="grid">${cards}</div>` : '<p>هنوز رستورانی برای نمایش ثبت نشده است.</p>'}</article>`;
  const schemas = [
    { '@type': 'CollectionPage', name: title, description, url: `${SITE_URL}${canonical}`, inLanguage: 'fa-IR' },
    breadcrumbSchema(breadcrumb.map((item) => ({ ...item, url: item.url || `${SITE_URL}${canonical}` }))),
    ...(indexable.length ? [{
      '@type': 'ItemList',
      itemListElement: indexable.map((restaurant, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${SITE_URL}${restaurantPath(restaurant)}`,
        name: restaurant.name,
      })),
    }] : []),
  ];
  return {
    html: renderPage({ title, description, canonical, body, schemas, robots: restaurants.length ? undefined : 'noindex,follow' }),
    robots: indexable.length ? 'index,follow' : 'noindex,follow',
  };
};

const renderRestaurantProfile = async (restaurant) => {
  const [menu, rating] = await Promise.all([
    Edible.find({ restaurant: restaurant._id, menu: true }).select('name description type price imageURL').sort({ type: 1, name: 1 }).lean(),
    Review.aggregate([
      { $match: { restaurant: restaurant._id } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);
  const canonical = restaurantPath(restaurant);
  const indexable = isIndexableRestaurant(restaurant, menu.length);
  const title = `${restaurant.name} در ${restaurant.address?.city || 'زودمیز'} | منو و اطلاعات`;
  const description = (restaurant.description?.trim() ||
    `اطلاعات رستوران ${restaurant.name}، منوی ثبت‌شده و راه دسترسی را در زودمیز ببینید.`).slice(0, 300);
  const breadcrumb = [
    { name: 'خانه', url: `${SITE_URL}/` },
    { name: 'رستوران‌ها', url: `${SITE_URL}/restaurants` },
    { name: restaurant.name },
  ];
  const addressLines = [restaurant.address?.street, restaurant.address?.city].filter(Boolean);
  const phone = restaurant.phone?.trim();
  const phoneHref = phone && /^[+()\d\s-]+$/.test(phone) ? `tel:${phone.replace(/[^\d+]/g, '')}` : null;
  const menuItems = menu.map((item) => `<li><h3>${escapeHtml(item.name)}</h3>${item.type ? `<p class="meta">${escapeHtml(item.type)}</p>` : ''}${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}<p><strong>${Number.isFinite(item.price) ? `${escapeHtml(item.price.toLocaleString('fa-IR'))} تومان` : ''}</strong></p></li>`).join('');
  const body = `${renderCrumb(breadcrumb)}<article><p class="meta">${addressLines.map(escapeHtml).join(' · ')}</p><h1>${escapeHtml(restaurant.name)}</h1>
${restaurant.description ? `<p class="lead">${escapeHtml(restaurant.description)}</p>` : '<p class="lead">اطلاعات و منوی ثبت‌شده این رستوران را در زودمیز ببینید.</p>'}
${phoneHref ? `<p>تماس: <a href="${escapeHtml(phoneHref)}">${escapeHtml(phone)}</a></p>` : ''}
${menuItems ? `<section><h2>منوی ثبت‌شده</h2><ul class="menu-list">${menuItems}</ul><p class="meta">اطلاعات منو و قیمت‌ها بر اساس داده ثبت‌شده رستوران نمایش داده می‌شود و ممکن است نیاز به تأیید هنگام سفارش داشته باشد.</p></section>` : ''}
<section><h2>منو و رزرو</h2><p>برای ادامه به منوی تعاملی رستوران بروید. امکان رزرو به میزها، ظرفیت و زمان‌های قابل انتخاب وابسته است؛ وضعیت درخواست را در سامانه بررسی کنید.</p>
<a class="cta" href="/restaurants/menu/${escapeHtml(restaurant._id)}/0">باز کردن منو و رزرو</a></section></article>`;
  const address = {
    '@type': 'PostalAddress',
    ...(restaurant.address?.street ? { streetAddress: restaurant.address.street } : {}),
    ...(restaurant.address?.city ? { addressLocality: restaurant.address.city } : {}),
    addressCountry: 'IR',
  };
  const geo = restaurant.location &&
    Number.isFinite(restaurant.location.lat) && Number.isFinite(restaurant.location.lng) &&
    (restaurant.location.lat !== 0 || restaurant.location.lng !== 0)
    ? { '@type': 'GeoCoordinates', latitude: restaurant.location.lat, longitude: restaurant.location.lng }
    : undefined;
  const aggregate = rating[0]?.count > 0
    ? { '@type': 'AggregateRating', ratingValue: Number(rating[0].average.toFixed(1)), ratingCount: rating[0].count }
    : undefined;
  const sections = [...new Set(menu.map((item) => item.type).filter(Boolean))].map((type) => ({
    '@type': 'MenuSection',
    name: type,
    hasMenuItem: menu.filter((item) => item.type === type).map((item) => ({
      '@type': 'MenuItem',
      name: item.name,
      ...(item.description ? { description: item.description } : {}),
    })),
  }));
  const schema = {
    '@type': 'Restaurant',
    '@id': `${SITE_URL}${canonical}#restaurant`,
    name: restaurant.name,
    url: `${SITE_URL}${canonical}`,
    description,
    image: absoluteUrl(restaurant.image),
    ...(phone ? { telephone: phone } : {}),
    address,
    ...(geo ? { geo } : {}),
    ...(aggregate ? { aggregateRating: aggregate } : {}),
    ...(sections.length ? { hasMenu: { '@type': 'Menu', name: `منوی ${restaurant.name}`, hasMenuSection: sections } } : {}),
  };
  const html = renderPage({
    title,
    description,
    canonical,
    body,
    image: absoluteUrl(restaurant.image),
    robots: indexable ? undefined : 'noindex,follow',
    schemas: [
      schema,
      breadcrumbSchema(breadcrumb.map((item) => ({ ...item, url: item.url || `${SITE_URL}${canonical}` }))),
    ],
  });
  return { html, canonical, indexable, title, description, image: absoluteUrl(restaurant.image) };
};

const sendStaticPage = (res, html, status = 200, robots = 'index,follow') => {
  res.set('X-Robots-Tag', robots);
  res.status(status).type('html').send(html);
};

router.get('/robots.txt', (req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send([
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Sitemap: https://www.zoodmiz.ir/sitemap.xml',
    '',
  ].join('\n'));
});

router.get('/sitemap.xml', async (req, res) => {
  const restaurants = await getPublicRestaurants();
  const menuCounts = await Edible.aggregate([
    { $match: { menu: true, restaurant: { $in: restaurants.map((restaurant) => restaurant._id) } } },
    { $group: { _id: '$restaurant', count: { $sum: 1 } } },
  ]);
  const counts = new Map(menuCounts.map((entry) => [String(entry._id), entry.count]));
  const restaurantUrls = restaurants
    .filter((restaurant) => isIndexableRestaurant(restaurant, counts.get(String(restaurant._id)) || 0))
    .map((restaurant) => restaurantPath(restaurant));
  const urls = [
    ...staticUrls().filter((url) => url !== '/restaurants'),
    ...(restaurantUrls.length ? ['/restaurants'] : []),
    ...restaurantUrls,
  ].slice(0, 50000);
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${escapeHtml(`${SITE_URL}${url}`)}</loc></url>`).join('')}</urlset>`;
  res.set('Cache-Control', 'public, max-age=300').type('application/xml').send(xml);
});

router.get('/', async (req, res) => sendStaticPage(res, await renderHome()));

router.get('/restaurants', async (req, res) => {
  const result = await renderRestaurantsIndex();
  sendStaticPage(res, result.html, 200, result.robots);
});

router.get('/r/:restaurantId/:slug?', async (req, res) => {
  const { restaurantId, slug } = req.params;
  if (!mongoose.isValidObjectId(restaurantId)) {
    return sendStaticPage(res, renderPage({
      title: 'رستوران پیدا نشد | زودمیز',
      description: 'صفحه رستوران موردنظر پیدا نشد.',
      canonical: '/r/not-found',
      robots: 'noindex,nofollow',
      body: '<article><h1>رستوران پیدا نشد</h1><p>ممکن است نشانی اشتباه باشد یا رستوران دیگر در دسترس نباشد.</p><a class="cta" href="/restaurants">بازگشت به فهرست رستوران‌ها</a></article>',
    }), 404, 'noindex,nofollow');
  }
  const restaurant = await Restaurant.findOne({ _id: restaurantId, isActive: { $ne: false } })
    .select('name description address phone image location')
    .lean();
  if (!restaurant) {
    return sendStaticPage(res, renderPage({
      title: 'رستوران پیدا نشد | زودمیز',
      description: 'صفحه رستوران موردنظر پیدا نشد.',
      canonical: '/r/not-found',
      robots: 'noindex,nofollow',
      body: '<article><h1>رستوران پیدا نشد</h1><p>ممکن است نشانی اشتباه باشد یا رستوران دیگر در دسترس نباشد.</p><a class="cta" href="/restaurants">بازگشت به فهرست رستوران‌ها</a></article>',
    }), 404, 'noindex,nofollow');
  }
  const canonical = restaurantPath(restaurant);
  if (slug !== slugify(restaurant.name)) {
    return res.redirect(301, `${SITE_URL}${canonical}`);
  }
  const result = await renderRestaurantProfile(restaurant);
  sendStaticPage(res, result.html, 200, result.indexable ? 'index,follow' : 'noindex,follow');
});

router.get('/blog', (req, res) => sendStaticPage(res, renderBlogIndex()));
router.get('/blog/:slug', (req, res) => {
  const article = articles.find((entry) => entry.slug === req.params.slug);
  if (!article) {
    const html = renderPage({
      title: 'مقاله پیدا نشد | وبلاگ زودمیز',
      description: 'مقاله موردنظر در وبلاگ زودمیز پیدا نشد.',
      canonical: '/blog',
      robots: 'noindex,nofollow',
      body: '<article><h1>مقاله پیدا نشد</h1><p>مطلب موردنظر در دسترس نیست.</p><a class="cta" href="/blog">بازگشت به وبلاگ</a></article>',
    });
    return sendStaticPage(res, html, 404, 'noindex,nofollow');
  }
  sendStaticPage(res, renderArticle(article));
});

router.get(Object.keys(servicePages), (req, res, next) => {
  const html = renderServicePage(req.path);
  if (!html) return next();
  sendStaticPage(res, html);
});

module.exports = {
  router,
  SITE_URL,
  slugify,
  restaurantPath,
  isIndexableRestaurant,
  staticUrls,
};
