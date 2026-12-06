require('express-async-errors');
const express = require("express");
const api = require("./routers/api");
const path = require("path");
const fs = require("fs/promises");
const morgan = require('morgan');
const { errorHandlerMiddleware } = require('./middeldwares/customMiddlewares');
const { router: seoRouter, SITE_URL } = require('./seo/seoRouter');
//const { NotFoundError } = require('./errors/customErrors');
const cookieParser = require('cookie-parser')

const app = express();
app.use(cookieParser());
app.use(express.json());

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
    const title = req.path.startsWith('/dashboard')
        ? 'پنل رستوران | زودمیز'
        : 'صفحه مشتری | زودمیز';
    const noIndexHtml = html
        .replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="noindex,nofollow">')
        .replace(/<link rel="canonical"[^>]*>/i, '')
        .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`);
    res.type('html').send(noIndexHtml);
});

app.use(errorHandlerMiddleware);

module.exports = app;