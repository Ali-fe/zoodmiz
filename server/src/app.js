require('express-async-errors');
const express = require("express");
const api = require("./routers/api");
const path = require("path");
const fs = require("fs/promises");
const morgan = require('morgan');
const { errorHandlerMiddleware } = require('./middeldwares/customMiddlewares');
const { router: seoRouter, SITE_URL } = require('./seo/seoRouter');
const { restoreVercelRequestPath } = require('./utils/vercelRequest');
//const { NotFoundError } = require('./errors/customErrors');
const cookieParser = require('cookie-parser')

const app = express();
app.use((req, res, next) => {
    try {
        restoreVercelRequestPath(req);
    } catch (error) {
        if (!(error instanceof TypeError)) return next(error);
        return res.status(400).type('text/plain').send('Invalid request path');
    }
    next();
});
app.use(cookieParser());
app.use(express.json());

const siteUrl = SITE_URL;
const publicSpaPages = {
    '/': {
        title: 'زودمیز | جست‌وجوی رستوران، منوی دیجیتال و رزرو میز',
        description: 'رستوران‌های اطراف را پیدا کنید، منو را ببینید و درخواست رزرو میز بفرستید. زودمیز ابزار مدیریت منو، QR و سفارش را هم برای رستوران فراهم می‌کند.',
        canonical: '/',
    },
    '/restaurants': {
        title: 'فهرست رستوران‌ها و منوی دیجیتال | زودمیز',
        description: 'رستوران‌های ثبت‌شده در زودمیز را مرور کنید، اطلاعات و منوی هر رستوران را ببینید و برای رزرو یا سفارش از QR میز اقدام کنید.',
        canonical: '/restaurants',
    },
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const setMeta = (html, attribute, key, content) => {
    const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;
    const pattern = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, 'i');
    return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `${tag}\n</head>`);
};

const renderSpaDocument = (html, req) => {
    const page = publicSpaPages[req.path];
    const isPrivatePage = !page;
    const title = page?.title || (
        req.path === '/dashboard/login' ? 'ورود رستوران | زودمیز' :
            req.path === '/dashboard/register' ? 'ثبت‌نام رستوران | زودمیز' :
                req.path.startsWith('/dashboard') ? 'پنل رستوران | زودمیز' : 'صفحه مشتری | زودمیز'
    );
    const description = page?.description || 'برای ادامه استفاده از زودمیز وارد حساب خود شوید.';
    let result = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);

    result = setMeta(result, 'name', 'description', description);
    result = setMeta(result, 'name', 'robots', isPrivatePage ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    result = setMeta(result, 'property', 'og:title', title);
    result = setMeta(result, 'property', 'og:description', description);
    result = setMeta(result, 'property', 'og:url', `${siteUrl}${page?.canonical || req.path}`);
    result = setMeta(result, 'name', 'twitter:title', title);
    result = setMeta(result, 'name', 'twitter:description', description);

    if (page) {
        const canonical = `<link rel="canonical" href="${siteUrl}${page.canonical}">`;
        result = /<link rel="canonical"[^>]*>/i.test(result)
            ? result.replace(/<link rel="canonical"[^>]*>/i, canonical)
            : result.replace('</head>', `${canonical}\n</head>`);
    } else {
        result = result.replace(/<link rel="canonical"[^>]*>/i, '');
    }

    return result;
};

app.use('/api', api);
app.use('/uploads',express.static(path.join(__dirname, '..','uploads')));

app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'production' && req.hostname === 'zoodmiz.ir') {
        return res.redirect(301, `${SITE_URL}${req.originalUrl}`);
    }

    if (req.path.length > 1 && req.path.endsWith('/') && !req.path.startsWith('/api/')) {
        const canonicalPath = req.path.replace(/\/+$/, '') || '/';
        return res.redirect(301, `${canonicalPath}${req.url.slice(req.path.length)}`);
    }

    if (
        req.path.startsWith('/dashboard/') ||
        req.path === '/dashboard' ||
        req.path === '/restaurants/reservations' ||
        /^\/restaurants\/menu\/[^/]+\/[^/]+$/.test(req.path)
    ) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    next();
});

app.use(seoRouter);

const publicDirectory = path.join(__dirname, '..', 'public');
app.use(express.static(publicDirectory, {
    setHeaders: (res, filePath) => {
        if (path.basename(filePath) === 'index.html') {
            res.setHeader('Cache-Control', 'no-store');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
}));
app.use((req, res, next) => {
    if (path.extname(req.path)) {
        return res.status(404).type('text/plain').send('Not found');
    }
    next();
});

app.get('*', async (req, res, next) => {
    if (!req.accepts('html') || path.extname(req.path)) return next();
    const isSpaRoute =
        req.path === '/' ||
        req.path === '/restaurants' ||
        req.path === '/dashboard' ||
        req.path === '/dashboard/login' ||
        req.path === '/dashboard/register' ||
        /^\/dashboard\/(profile|menu|edibles|orders|settings|tables|reservations|images|notifications)$/.test(req.path) ||
        /^\/dashboard\/edible(?:\/[^/]+)?$/.test(req.path) ||
        /^\/restaurants\/menu\/[^/]+\/[^/]+$/.test(req.path) ||
        req.path === '/restaurants/reservations';
    if (!isSpaRoute) {
        return res.status(404).type('text/plain').send('Not found');
    }
    res.setHeader('Cache-Control', 'no-store');
    const indexPath = path.join(__dirname, '..', 'public', 'index.html');
    const html = await fs.readFile(indexPath, 'utf8');
    res.type('html').send(renderSpaDocument(html, req));
});

app.use(errorHandlerMiddleware);

module.exports = app;