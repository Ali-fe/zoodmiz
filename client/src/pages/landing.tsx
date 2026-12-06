import { Link } from "react-router-dom";
import { useRef, useState, type RefObject } from "react";
import {
  FaBolt,
  FaBookOpen,
  FaChevronDown,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaQrcode,
  FaSearchLocation,
  FaShoppingBasket,
  FaTable,
  FaTachometerAlt,
  FaUtensils,
  FaUserPlus,
} from "react-icons/fa";
import { features } from "../data/data";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import FeatureCard from "../components/featurecard";
import CoverArt from "../components/coverart";
import { useRestaurants, type Restaurant } from "../hooks/useCustomer";
import { toPersianNumber } from "../utils/persianNumbers";

const contacts = [
  {
    title: "تلفن",
    subtitle: "شماره ثابت و همراه",
    value: "۰۸۱-۴۲۵۳۰۶۰ · ۰۹۱۸۷۱۱۴۲۸۲",
    href: "tel:+98814253060",
    ltr: true,
    icon: <FaPhoneAlt />,
  },
  {
    title: "ایمیل",
    subtitle: "پشتیبانی و همکاری",
    value: "info@zoodmiz.ir",
    href: "mailto:info@zoodmiz.ir",
    ltr: true,
    icon: <FaEnvelope />,
  },
  {
    title: "آدرس",
    subtitle: "مرکز نوآوری و شتابدهی کندو، طبقه دوم",
    value: "همدان، دانشگاه بوعلی سینا",
    href: "",
    ltr: false,
    icon: <FaMapMarkerAlt />,
  },
];

const journeys = {
  restaurant: {
    label: "برای رستوران",
    hint: "از ساخت حساب تا مدیریت منو، میز و سفارش.",
    steps: [
      {
        title: "حساب رستوران را ایجاد کنید",
        text: "اطلاعات مدیر، نام رستوران و آدرس را ثبت کنید و سپس وارد پنل شوید.",
        icon: <FaUserPlus />,
      },
      {
        title: "منو و میزها را بچینید",
        text: "دسته‌بندی، غذا، قیمت و تصویر را ثبت کنید و میزها و ظرفیت آن‌ها را تعریف کنید.",
        icon: <FaUtensils />,
      },
      {
        title: "QR میزها را در اختیار مشتری بگذارید",
        text: "لینک اختصاصی هر میز، مشتری را به منوی دیجیتال همان میز می‌رساند.",
        icon: <FaQrcode />,
      },
      {
        title: "عملیات را از پنل پیگیری کنید",
        text: "سفارش‌ها، رزروها و وضعیت میزها را مدیریت کنید و گزارش‌های موجود را ببینید.",
        icon: <FaTachometerAlt />,
      },
    ],
  },
  customer: {
    label: "برای مهمان",
    hint: "از کشف رستوران اطراف تا رزرو و سفارش از روی میز.",
    steps: [
      {
        title: "رستوران‌های اطراف را پیدا کنید",
        text: "با جست‌وجو یا اجازه دسترسی به موقعیت، رستوران‌ها و فاصله آن‌ها را بررسی کنید.",
        icon: <FaSearchLocation />,
      },
      {
        title: "منو و مسیر را بررسی کنید",
        text: "جزئیات و منوی ثبت‌شده را ببینید؛ زمان رانندگی در صورت دسترسی، تخمینی است.",
        icon: <FaBookOpen />,
      },
      {
        title: "برای زمان دلخواه درخواست رزرو بدهید",
        text: "زمان و ظرفیت را انتخاب کنید و وضعیت درخواست رزرو خود را پیگیری کنید.",
        icon: <FaTable />,
      },
      {
        title: "از منوی میز سفارش ثبت کنید",
        text: "با اسکن QR میز، منوی همان میز را باز کنید و سفارش را برای رستوران بفرستید.",
        icon: <FaShoppingBasket />,
      },
    ],
  },
};

const journeyOrder = ["customer", "restaurant"] as const;
type JourneyKey = (typeof journeyOrder)[number];

const faqs = [
  {
    q: "برای شروع نصب یا سخت‌افزار خاصی لازم است؟",
    a: "نه. همه‌چیز در مرورگر اجرا می‌شود؛ کافی است رستوران، منو و میزها را تعریف کنید. لینک منو و کیو‌آر هر میز از همان اول کار می‌کند و نیازی به دستگاه پوز یا نرم‌افزار جانبی نیست.",
  },
  {
    q: "مشتری برای سفارش دادن باید ثبت‌نام کند؟",
    a: "شماره موبایلش را وارد می‌کند و با رمز یک‌بارمصرف وارد می‌شود. همان لحظه سفارش در داشبورد رستوران می‌نشیند و دفعه بعد فقط با همان شماره وارد می‌شود.",
  },
  {
    q: "رزرو میز تا چند روز آینده ممکن است؟",
    a: "تا چهارده روز آینده و بر اساس ظرفیت هر میز. ساعت‌هایی که گذشته‌اند یا میزی در آن‌ها آزاد نیست، در انتخاب‌گر غیرفعال می‌شوند تا رزرو تکراری رخ ندهد.",
  },
  {
    q: "وضعیت میزها را کجا ببینم؟",
    a: "در صفحه میزهای داشبورد، هر میز با شماره، ظرفیت و برچسب آزاد، رزرو یا اشغال نمایش داده می‌شود و می‌توانید وضعیتش را دستی تغییر دهید.",
  },
  {
    q: "زمان رسیدن به رستوران دقیق است؟",
    a: "زمان مسیر یک برآورد است و به اجازه موقعیت مکانی، پوشش و تنظیم سرویس نقشه و شرایط مسیر وابسته است؛ زمان رسیدن تضمین نمی‌شود.",
  },
  {
    q: "شرایط همکاری و تعرفه رستوران چیست؟",
    a: "برای آگاهی از شرایط فعلی راه‌اندازی و همکاری با تیم زودمیز تماس بگیرید؛ جزئیات بر اساس نیاز رستوران اعلام می‌شود.",
  },
];

const featurePills = [
  { icon: <FaSearchLocation />, text: "کشف رستوران‌های اطراف" },
  { icon: <FaTable />, text: "ثبت درخواست رزرو میز" },
  { icon: <FaQrcode />, text: "سفارش از منوی QR میز" },
];

export default function Landing() {
  const featuresRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);
  const gettingStartedRef = useRef<HTMLElement>(null);
  const faqRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  const [journey, setJourney] = useState<JourneyKey>("customer");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { restaurants, isLoading } = useRestaurants();
  const featured: Restaurant[] = (() => {
    const byName = new Map<string, Restaurant>();
    for (const restaurant of [...restaurants].sort((a, b) => a.name.localeCompare(b.name, "fa"))) {
      if (!byName.has(restaurant.name)) byName.set(restaurant.name, restaurant);
    }
    return Array.from(byName.values()).slice(0, 6);
  })();

  const scrollTo = (ref: RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  };

  const activeJourney = journeys[journey];

  return (
    <div className="min-h-screen bg-cream font-vazirmatn text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <Navbar
        onFeaturesClick={() => scrollTo(featuresRef)}
        onHowClick={() => scrollTo(howRef)}
        onGettingStartedClick={() => scrollTo(gettingStartedRef)}
        onFaqClick={() => scrollTo(faqRef)}
        onContactClick={() => scrollTo(contactRef)}
      />

      {/* Hero */}
      <header className="relative overflow-hidden bg-gradient-to-bl from-primary-500 via-primary-600 to-accent pt-16">
        <img
          src="/photos/hero-restaurant.jpeg"
          alt="رستوران مدرن با منوی دیجیتال"
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent" />
        <span className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl" />
        <span className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-accent/40 blur-3xl" />

        <div className="container relative mx-auto px-4 py-14 md:px-6 md:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
            <div className="animate-fade-up space-y-6 text-white">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur ring-1 ring-white/25">
                <FaBolt className="h-3 w-3" />
                کشف رستوران، رزرو میز و مدیریت سفارش
              </span>
              <h1 className="font-vazirmatn-title text-3xl font-bold leading-tight drop-shadow-lg md:text-5xl">
                از پیدا کردن رستوران تا{' '}
                <span className="inline-block rounded-xl bg-white/15 px-2 py-0.5 ring-1 ring-white/25">
                  سفارش روی میز
                </span>{' '}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-primary-50/95 md:text-lg">
                زودمیز به مهمان کمک می‌کند رستوران‌های اطراف، منو و امکان رزرو را یک‌جا بررسی کند؛
                رستوران هم می‌تواند منو، میزها و سفارش‌های QR را از پنل مدیریت کند.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/restaurants"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-primary-700 shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-50 active:scale-[.98]"
                >
                  <FaSearchLocation className="h-3.5 w-3.5" />
                  پیدا کردن رستوران
                </Link>
                <Link
                  to="/dashboard/register"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/35 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-[.98]"
                >
                  <FaUtensils className="h-3.5 w-3.5" />
                  پنل رستوران
                </Link>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-bold text-white/90">
                {featurePills.map((pill) => (
                  <li key={pill.text} className="inline-flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3">
                    {pill.icon}
                    {pill.text}
                  </li>
                ))}
              </ul>
            </div>

            {/* پیش‌نمای داشبورد */}
            <div className="animate-scale-in space-y-3" aria-hidden="true">
              <div className="rounded-3xl bg-white/95 p-4 shadow-lift backdrop-blur dark:bg-gray-800/95">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-100">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-500/15">
                      <FaTable className="h-3.5 w-3.5" />
                    </span>
                    میز ۳
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    سفارش تازه
                  </span>
                </div>
                <ul className="space-y-2 text-xs">
                  {[
                    { name: "چلو کباب کوبیده", qty: 1, price: "۳۲۰,۰۰۰" },
                    { name: "نوشیدنی", qty: 2, price: "۹۰,۰۰۰" },
                    { name: "سالاد سزار", qty: 1, price: "۱۴۵,۰۰۰" },
                  ].map((line) => (
                    <li
                      key={line.name}
                      className="flex items-baseline justify-between gap-2 border-b border-dashed border-gray-200 pb-2 last:border-0 dark:border-gray-700"
                    >
                      <span className="text-gray-600 dark:text-gray-300">
                        {line.name}
                        <span className="ms-1 text-primary-600 dark:text-primary-300">
                          ×{toPersianNumber(line.qty)}
                        </span>
                      </span>
                      <span className="font-bold text-gray-800 dark:text-gray-100">
                        {line.price}
                        <span className="ms-1 text-[10px] font-normal text-gray-400">تومان</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-primary-50 px-3 py-2.5 dark:bg-primary-500/10">
                  <span className="text-xs font-bold text-primary-700 dark:text-primary-300">جمع سفارش</span>
                  <span className="font-vazirmatn-title text-sm font-bold text-primary-700 dark:text-primary-300">
                    ۵۵۵,۰۰۰ تومان
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-3xl bg-white/80 p-3 shadow-card backdrop-blur dark:bg-gray-800/80">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-ink to-ink-soft text-primary-300">
                  <FaQrcode className="h-7 w-7" />
                </span>
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-gray-800 dark:text-gray-100">یک اسکن، مستقیم سر میز</p>
                  <p className="text-gray-500 dark:text-gray-400">
                    لینک هر میز مشتری را به همان منو می‌برد؛ بدون جستجو و بدون نصب اپ.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* نوار آمار */}
      <div className="container relative z-10 mx-auto px-4 md:px-6">
        <div className="-mt-8 grid grid-cols-2 gap-3 rounded-3xl border border-gray-100 bg-white p-4 shadow-lift md:grid-cols-4 dark:border-gray-700 dark:bg-gray-800">
          {[
            {
              value: isLoading ? "…" : toPersianNumber(restaurants.length),
              label: "رستوران ثبت‌شده",
            },
            { value: "اطراف شما", label: "جست‌وجوی رستوران‌ها" },
            { value: "تا ۱۴ روز", label: "بازه قابل انتخاب رزرو" },
            { value: "QR میز", label: "مشاهده منو و ثبت سفارش" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-vazirmatn-title text-lg font-bold text-primary-600 dark:text-primary-300">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <main className="container mx-auto space-y-16 px-4 py-14 md:px-6 md:py-16">
        {/* Features */}
        <section ref={featuresRef} className="scroll-mt-24">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
              ویژگی‌ها
            </span>
            <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              ابزارهای مهمان و رستوران، کنار هم
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              از پیدا کردن رستوران نزدیک و بررسی مسیر تا مدیریت منوی دیجیتال، میزها و سفارش‌های QR؛
              زودمیز تجربه مهمان و کار روزانه رستوران را به هم وصل می‌کند.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </section>

        {/* How it works */}
        <section ref={howRef} className="scroll-mt-24 rounded-3xl bg-white p-5 shadow-card md:p-8 dark:bg-gray-800">
          <div className="mb-6 flex flex-col items-center gap-4 text-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
                مسیر کار
              </span>
              <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
                چهار قدم، از دو سو
              </h2>
            </div>
            <div
              role="tablist"
              className="inline-flex rounded-2xl bg-gray-100 p-1 dark:bg-gray-700"
            >
              {journeyOrder.map((key) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={journey === key}
                  onClick={() => setJourney(key)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                    journey === key
                      ? "bg-primary text-white shadow-card"
                      : "text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-300"
                  }`}
                >
                  {journeys[key].label}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{activeJourney.hint}</p>
          </div>

          <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {activeJourney.steps.map((step, index) => (
              <li
                key={step.title}
                style={{ animationDelay: `${index * 80}ms` }}
                className="group animate-fade-up relative rounded-2xl border border-gray-100 bg-cream/60 p-4 transition-colors duration-300 hover:border-primary-200 dark:border-gray-700 dark:bg-gray-900/40 dark:hover:border-primary-500/30"
              >
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-card [&>svg]:h-4 [&>svg]:w-4">
                    {step.icon}
                  </span>
                  <span className="font-vazirmatn-title text-2xl font-bold text-primary-100 dark:text-primary-500/20">
                    {toPersianNumber(index + 1)}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* رستوران‌های منتخب */}
        {!isLoading && featured.length > 0 && (
          <section className="scroll-mt-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
                  نمونه‌هایی از رستوران‌های ثبت‌شده
                </span>
                <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
                  رستوران‌های زودمیز
                </h2>
              </div>
              <Link
                to="/restaurants"
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary-200 px-3.5 py-2 text-xs font-bold text-primary-700 transition-colors duration-200 hover:bg-primary-50 dark:border-primary-500/30 dark:text-primary-300 dark:hover:bg-primary-500/10"
              >
                همه رستوران‌ها را ببینید
                <FaChevronDown className="h-2.5 w-2.5 -rotate-90" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((restaurant, index) => (
                <Link
                  key={restaurant._id}
                  to={`/restaurants/menu/${restaurant._id}/0`}
                  style={{ animationDelay: `${index * 70}ms` }}
                  className="group flex animate-fade-up items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lift dark:border-gray-700 dark:bg-gray-800 dark:hover:border-primary-500/30"
                >
                  <CoverArt
                    name={restaurant.name}
                    src={restaurant.image}
                    className="h-16 w-16 shrink-0 rounded-2xl"
                    textClass="text-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-1 text-sm font-bold text-gray-800 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-300">
                      {restaurant.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                      {restaurant.description || "منوی دیجیتال این رستوران را ببینید."}
                    </p>
                    {restaurant.address?.city && (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700 dark:bg-primary-500/10 dark:text-primary-300">
                        <FaMapMarkerAlt className="h-2 w-2" />
                        {restaurant.address.city}
                      </span>
                    )}
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gray-50 text-gray-400 transition-colors duration-200 group-hover:bg-primary group-hover:text-white dark:bg-gray-700 dark:text-gray-400">
                    <FaUtensils className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Product value for each audience */}
        <section className="scroll-mt-24">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
              یک سامانه، دو تجربه
            </span>
            <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              انتخاب راحت‌تر برای مهمان؛ مدیریت روشن‌تر برای رستوران
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              امکانات صفحه بر اساس جریان‌های فعلی سامانه معرفی شده‌اند؛ زمان مسیر تخمینی است و
              نمایش ظرفیت و اطلاعات هر رستوران به داده ثبت‌شده و به‌روزرسانی آن وابسته است.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-3xl border border-gray-100 bg-white p-6 shadow-card dark:border-gray-700 dark:bg-gray-800">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                <FaSearchLocation />
              </span>
              <h3 className="mt-4 font-vazirmatn-title text-lg font-bold text-gray-800 dark:text-gray-100">
                برای مهمان
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                رستوران‌ها را جست‌وجو کنید، منو و اطلاعات ثبت‌شده را ببینید، مسیر تقریبی را در
                صورت فعال بودن سرویس نقشه بررسی کنید و درخواست رزرو بفرستید.
              </p>
              <Link
                to="/restaurants"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:text-primary-600 dark:text-primary-300"
              >
                دیدن رستوران‌ها
                <FaChevronDown className="h-3 w-3 -rotate-90" />
              </Link>
            </article>
            <article className="rounded-3xl border border-gray-100 bg-white p-6 shadow-card dark:border-gray-700 dark:bg-gray-800">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                <FaTachometerAlt />
              </span>
              <h3 className="mt-4 font-vazirmatn-title text-lg font-bold text-gray-800 dark:text-gray-100">
                برای رستوران
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                منو و میزها را در پنل تعریف کنید، لینک QR هر میز را در اختیار مهمان بگذارید و
                سفارش‌ها و رزروهای ثبت‌شده را از بخش مدیریت پیگیری کنید.
              </p>
              <Link
                to="/dashboard/register"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:text-primary-600 dark:text-primary-300"
              >
                ساخت حساب رستوران
                <FaChevronDown className="h-3 w-3 -rotate-90" />
              </Link>
            </article>
          </div>
        </section>

        {/* Getting started */}
        <section ref={gettingStartedRef} className="scroll-mt-24">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
              شروع استفاده
            </span>
            <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              از همین‌جا شروع کنید
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-gray-500 dark:text-gray-400">
              مهمان‌ها می‌توانند رستوران‌ها را ببینند؛ رستوران‌ها هم برای راه‌اندازی پنل حساب بسازند.
              شرایط همکاری و تعرفه را پیش از شروع از تیم بپرسید.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              to="/restaurants"
              className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary-200 hover:shadow-lift dark:border-gray-700 dark:bg-gray-800"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                <FaSearchLocation />
              </span>
              <h3 className="mt-4 font-vazirmatn-title text-lg font-bold text-gray-800 group-hover:text-primary-700 dark:text-gray-100 dark:group-hover:text-primary-300">
                دنبال رستوران می‌گردم
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                فهرست رستوران‌ها را ببینید، منوها را بررسی کنید و برای رزرو یا سفارش از QR میز اقدام کنید.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-700 dark:text-primary-300">
                ورود به فهرست رستوران‌ها
                <FaChevronDown className="h-3 w-3 -rotate-90" />
              </span>
            </Link>
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-card dark:border-gray-700 dark:bg-gray-800">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                <FaUtensils />
              </span>
              <h3 className="mt-4 font-vazirmatn-title text-lg font-bold text-gray-800 dark:text-gray-100">
                می‌خواهم رستورانم را مدیریت کنم
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                حساب بسازید و اطلاعات رستوران را ثبت کنید. برای اطلاع از شرایط جاری استفاده و هزینه‌ها با ما در تماس باشید.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/dashboard/register"
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-600"
                >
                  ثبت‌نام رستوران
                </Link>
                <a
                  href="mailto:info@zoodmiz.ir"
                  className="inline-flex items-center justify-center rounded-xl border border-primary-200 px-4 py-2.5 text-sm font-bold text-primary-700 transition-colors hover:bg-primary-50 dark:border-primary-500/30 dark:text-primary-300 dark:hover:bg-primary-500/10"
                >
                  پرسش درباره همکاری
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section ref={faqRef} className="scroll-mt-24">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
              پرسش‌ها
            </span>
            <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              هرچه لازم است بدانید
            </h2>
          </div>
          <div className="mx-auto max-w-3xl space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.q}
                  className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-200 dark:bg-gray-800 ${
                    isOpen ? "border-primary-200 shadow-card dark:border-primary-500/30" : "border-gray-100 dark:border-gray-700"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right"
                  >
                    <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{faq.q}</span>
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                        isOpen ? "rotate-180 bg-primary text-white" : "bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300"
                      }`}
                    >
                      <FaChevronDown className="h-3 w-3" />
                    </span>
                  </button>
                  {isOpen && (
                    <p className="animate-fade-up border-t border-dashed border-gray-200 px-4 py-3 text-sm leading-relaxed text-gray-600 dark:border-gray-700 dark:text-gray-300">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact */}
        <section ref={contactRef} className="scroll-mt-24">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-300">
              تماس
            </span>
            <h2 className="mt-2 font-vazirmatn-title text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              تماس با ما
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-gray-500 dark:text-gray-400">
              برای راه‌اندازی، دموی حضوری یا پرسش‌های فنی با ما در ارتباط باشید.
            </p>
          </div>
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-3">
            {contacts.map((contact) => (
              <div
                key={contact.title}
                className="flex flex-col items-center gap-3 rounded-3xl border border-gray-100 bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift dark:bg-gray-800 dark:border-gray-700"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-600 [&>svg]:h-4 [&>svg]:w-4 dark:bg-primary-500/15 dark:text-primary-300">
                  {contact.icon}
                </span>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">{contact.title}</h3>
                <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">{contact.subtitle}</p>
                {contact.href ? (
                  <a
                    href={contact.href}
                    className="break-all text-sm font-bold text-primary-700 transition-colors hover:text-primary-600 dark:text-primary-300"
                    dir={contact.ltr ? "ltr" : undefined}
                  >
                    {contact.value}
                  </a>
                ) : (
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{contact.value}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* فراخوان آخر */}
        <section className="relative overflow-hidden rounded-3xl bg-ink px-5 py-10 text-center shadow-lift md:px-8">
          <span className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-primary-500/25 blur-3xl" />
          <span className="absolute -bottom-12 -right-8 h-52 w-52 rounded-full bg-accent/25 blur-3xl" />
          <div className="relative mx-auto max-w-2xl space-y-4">
            <h2 className="font-vazirmatn-title text-2xl font-bold text-white md:text-3xl">
              مهمان‌ها را به رستورانت نزدیک‌تر کن
            </h2>
            <p className="text-sm leading-relaxed text-gray-300">
              منو و میزها را در پنل ثبت کنید، QR میزها را در اختیار مهمان بگذارید و سفارش‌ها و رزروها را پیگیری کنید.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                to="/dashboard/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-500 active:scale-[.98]"
              >
                <FaUserPlus className="h-3.5 w-3.5" />
                ایجاد حساب رستوران
              </Link>
              <Link
                to="/dashboard/login"
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 active:scale-[.98]"
              >
                ورود به پنل
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer
        onFeaturesClick={() => scrollTo(featuresRef)}
        onHowClick={() => scrollTo(howRef)}
        onGettingStartedClick={() => scrollTo(gettingStartedRef)}
        onFaqClick={() => scrollTo(faqRef)}
        onContactClick={() => scrollTo(contactRef)}
      />
    </div>
  );
}
