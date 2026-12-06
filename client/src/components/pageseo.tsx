import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://www.zoodmiz.ir";

const upsertMeta = (attribute: "name" | "property", key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
};

const upsertCanonical = (href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }
  element.href = href;
};

export default function PageSEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.lang = "fa-IR";
    document.documentElement.dir = "rtl";

    const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
    const isPrivateCustomerPage =
      pathname === "/restaurants/reservations" || pathname.startsWith("/restaurants/menu/");

    let title = "زودمیز | جست‌وجوی رستوران، منوی دیجیتال و رزرو میز";
    let description =
      "رستوران‌های اطراف را پیدا کنید، منو را ببینید و درخواست رزرو میز بفرستید. زودمیز ابزار مدیریت منو، QR و سفارش را هم برای رستوران فراهم می‌کند.";
    let canonicalPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
    let robots = "index,follow,max-image-preview:large";

    if (pathname === "/restaurants") {
      title = "فهرست رستوران‌ها و منوی دیجیتال | زودمیز";
      description =
        "رستوران‌های ثبت‌شده در زودمیز را مرور کنید، اطلاعات و منوی هر رستوران را ببینید و برای رزرو یا سفارش از QR میز اقدام کنید.";
    } else if (isDashboard) {
      title = pathname === "/dashboard/login"
        ? "ورود رستوران | زودمیز"
        : pathname === "/dashboard/register"
          ? "ثبت‌نام رستوران | زودمیز"
          : "پنل رستوران | زودمیز";
      description = "برای ادامه استفاده از زودمیز وارد حساب خود شوید.";
      robots = "noindex,nofollow";
      canonicalPath = "";
    } else if (isPrivateCustomerPage) {
      title = "صفحه مشتری | زودمیز";
      description = "برای ادامه استفاده از زودمیز وارد حساب خود شوید.";
      robots = "noindex,nofollow";
      canonicalPath = "";
    }

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:locale", "fa_IR");
    upsertMeta("property", "og:site_name", "زودمیز");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", `${SITE_URL}${canonicalPath || pathname}`);
    upsertMeta("property", "og:image", `${SITE_URL}/photos/hero-restaurant.jpeg`);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", `${SITE_URL}/photos/hero-restaurant.jpeg`);

    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalPath) {
      upsertCanonical(`${SITE_URL}${canonicalPath}`);
    } else {
      existing?.remove();
    }
  }, [pathname]);

  return null;
}
