const Restaurant = require('../models/restaurant.model');
const Edible = require('../models/edible.model');
const { startTestServer } = require('../../test/testServer');
const { restaurantPath, staticUrls } = require('../seo/seoRouter');
const { restoreVercelRequestPath } = require('../utils/vercelRequest');
const vercelConfig = require('../../../vercel.json');
const fs = require('fs');
const path = require('path');

describe('technical SEO routes', () => {
  let helpers;

  beforeAll(async () => {
    helpers = await startTestServer({ database: 'zoodmiz_seo_test' });
  });

  afterAll(async () => {
    await helpers.close();
  });

  test('restores Vercel rewritten paths and serves the original assets and API route', async () => {
    const request = {
      url: '/api/index?__vercel_path=%2Fapi%2Ftest&refresh=1',
    };

    expect(restoreVercelRequestPath(request)).toBe(true);
    expect(request.url).toBe('/api/test?refresh=1');
    const apiResponse = await helpers.site.get(request.url);
    expect(apiResponse.status).toBe(200);
    expect(apiResponse.data).toEqual({ msg: 'test api response' });

    const directFunctionRequest = { url: '/api/index' };
    expect(restoreVercelRequestPath(directFunctionRequest)).toBe(false);
    expect(directFunctionRequest.url).toBe('/api/index');

    const rewrittenApi = await helpers.site.get(
      '/api/index?__vercel_path=%2Fapi%2Ftest&path=api%2Ftest',
    );
    expect(rewrittenApi.status).toBe(200);
    expect(rewrittenApi.data).toEqual({ msg: 'test api response' });

    const rewrittenRestaurantList = await helpers.site.get(
      '/api/index?__vercel_path=%2Fapi%2Fcustomer%2Frestaurants&path=customer%2Frestaurants',
    );
    expect(rewrittenRestaurantList.status).toBe(200);
    expect(rewrittenRestaurantList.data).toEqual({ restaurants: [] });

    const rewrittenRestaurantsPage = await helpers.site.get(
      '/api/index?__vercel_path=%2Frestaurants&path=restaurants',
    );
    expect(rewrittenRestaurantsPage.status).toBe(200);
    expect(rewrittenRestaurantsPage.headers['content-type']).toContain('text/html');
    expect(rewrittenRestaurantsPage.data).toContain('<div dir="rtl" id="root"></div>');

    const html = await helpers.site.get('/');
    const scriptPath = html.data.match(/src="(\/assets\/[^"]+\.js)"/)[1];
    const scriptRequest = { url: `/api/index?__vercel_path=${encodeURIComponent(scriptPath)}` };
    restoreVercelRequestPath(scriptRequest);
    const script = await helpers.site.get(scriptRequest.url);
    expect(script.status).toBe(200);
    expect(script.headers['content-type']).toContain('javascript');
  });

  test('keeps Vite assets out of the Vercel Function rewrite and serves built JS and CSS', async () => {
    const assetRewrite = vercelConfig.rewrites.find((rewrite) => rewrite.source.includes('assets/'));

    expect(assetRewrite).toBeDefined();
    expect(assetRewrite.source).toContain('(?!assets/|photos/');

    const indexHtml = fs.readFileSync(
      path.join(__dirname, '..', '..', 'public', 'index.html'),
      'utf8',
    );
    const assetPaths = [...indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)]
      .map((match) => match[1]);
    expect(assetPaths.length).toBeGreaterThanOrEqual(2);

    const assets = await Promise.all(assetPaths.map((assetPath) => helpers.site.get(assetPath)));
    assets.forEach((asset) => {
      expect(asset.status).toBe(200);
      expect(asset.headers['content-type']).toMatch(/javascript|text\/css/);
      expect(asset.data).not.toContain('API not found');
    });
  });

  test('serves locally stored restaurant feature photos as WebP', async () => {
    const imageNames = [
      'restaurant-discovery.webp',
      'restaurant-reservation.webp',
      'restaurant-route.webp',
      'restaurant-menu-tablet.webp',
      'restaurant-qr-order.webp',
      'restaurant-order-service.webp',
    ];

    const responses = await Promise.all(
      imageNames.map((imageName) => helpers.site.get(`/photos/${imageName}`)),
    );

    responses.forEach((response) => {
      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('image/webp');
    });
  });

  test('keeps the existing React landing and restaurant discovery routes with route-specific metadata', async () => {
    const [home, restaurants] = await Promise.all([
      helpers.site.get('/'),
      helpers.site.get('/restaurants'),
    ]);

    expect(home.status).toBe(200);
    expect(home.headers['content-type']).toContain('text/html');
    expect(home.data).toContain('<html lang="fa-IR" dir="rtl">');
    expect(home.data).toContain('<div dir="rtl" id="root"></div>');
    expect(home.data).toContain('rel="canonical" href="https://www.zoodmiz.ir/"');
    expect(home.data).toContain('"@type": "Organization"');
    expect(home.data).not.toContain('رستوران مناسب را پیدا کنید؛ منو، مسیر و رزرو را یک‌جا ببینید');

    expect(restaurants.status).toBe(200);
    expect(restaurants.data).toContain('<div dir="rtl" id="root"></div>');
    expect(restaurants.data).toContain('<title>فهرست رستوران‌ها و منوی دیجیتال | زودمیز</title>');
    expect(restaurants.data).toContain('<link rel="canonical" href="https://www.zoodmiz.ir/restaurants">');
  });

  test('every configured static SEO page returns one visible H1, a canonical URL, and an HTML response', async () => {
    const paths = staticUrls().filter((path) => path !== '/');
    const responses = await Promise.all(paths.map((path) => helpers.site.get(path)));

    responses.forEach((response, index) => {
      const path = paths[index];
      const h1Count = (response.data.match(/<h1(?:\s|>)/g) || []).length;
      const canonicalPath = path === '/' ? '/' : path;

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/html');
      expect(h1Count).toBe(1);
      expect(response.data).toContain(`<link rel="canonical" href="https://www.zoodmiz.ir${canonicalPath}">`);
    });
  });

  test('serves service pages with page-specific title, description, canonical, and visible FAQ schema', async () => {
    const response = await helpers.site.get('/digital-menu');

    expect(response.status).toBe(200);
    expect(response.data).toContain('<title>منوی دیجیتال رستوران و منوی QR | زودمیز</title>');
    expect(response.data).toContain('name="description" content="منوی آنلاین رستوران');
    expect(response.data).toContain('<link rel="canonical" href="https://www.zoodmiz.ir/digital-menu">');
    expect(response.data).toContain('"@type":"FAQPage"');
    expect(response.data).toContain('منوی دیجیتال رستوران؛ منوی به‌روز روی میز مهمان');
  });

  test('serves robots and a valid sitemap containing only canonical indexable paths', async () => {
    const [robots, sitemap] = await Promise.all([
      helpers.site.get('/robots.txt'),
      helpers.site.get('/sitemap.xml'),
    ]);

    expect(robots.status).toBe(200);
    expect(robots.data).toContain('Sitemap: https://www.zoodmiz.ir/sitemap.xml');
    expect(robots.data).toContain('Disallow: /api/');
    expect(robots.data).not.toContain('Disallow: /dashboard/');

    expect(sitemap.status).toBe(200);
    expect(sitemap.headers['content-type']).toContain('application/xml');
    expect(sitemap.data).toContain('<loc>https://www.zoodmiz.ir/digital-menu</loc>');
    expect(sitemap.data).toContain('<loc>https://www.zoodmiz.ir/blog/restaurant-digital-menu-guide</loc>');
    expect(sitemap.data).not.toContain('/dashboard/');
    expect(sitemap.data).not.toContain('/restaurants/menu/');
  });

  test('serves real restaurant details and menu data with Restaurant and Menu structured data', async () => {
    const restaurant = await Restaurant.create({
      name: 'رستوران آزمون زودمیز',
      description: 'رستورانی آزمایشی با اطلاعات واقعی برای آزمون مسیرهای نمایه‌سازی عمومی.',
      phone: '08112345678',
      address: { city: 'همدان', street: 'خیابان نمونه' },
      location: { lat: 34.8, lng: 48.5 },
    });
    await Edible.create([
      { restaurant: restaurant._id, name: 'غذای یک', type: 'غذای ایرانی', price: 100000, menu: true },
      { restaurant: restaurant._id, name: 'غذای دو', type: 'غذای ایرانی', price: 200000, menu: true },
      { restaurant: restaurant._id, name: 'غذای سه', type: 'غذای ایرانی', price: 300000, menu: true },
    ]);

    const [response, sitemap, wrongSlug] = await Promise.all([
      helpers.site.get(restaurantPath(restaurant)),
      helpers.site.get('/sitemap.xml'),
      helpers.site.get(`/r/${restaurant._id}/incorrect-name`, { maxRedirects: 0 }),
    ]);

    expect(response.status).toBe(200);
    expect(response.data).toContain('<h1>رستوران آزمون زودمیز</h1>');
    expect(response.data).toContain('"@type":"Restaurant"');
    expect(response.data).toContain('"@type":"Menu"');
    expect(response.data).toContain('غذای یک');
    expect(response.data).toContain('index,follow');
    expect(response.data).not.toContain('"@type":"AggregateRating"');
    expect(sitemap.data).toContain(`<loc>https://www.zoodmiz.ir${restaurantPath(restaurant)}</loc>`);
    expect(wrongSlug.status).toBe(301);
    expect(wrongSlug.headers.location).toBe(`https://www.zoodmiz.ir${restaurantPath(restaurant)}`);
  });

  test('excludes thin restaurant profiles from indexing and returns real 404 statuses', async () => {
    const restaurant = await Restaurant.create({ name: 'رستوران ناقص' });
    const [profile, missing] = await Promise.all([
      helpers.site.get(restaurantPath(restaurant)),
      helpers.site.get('/route-that-does-not-exist'),
    ]);

    expect(profile.status).toBe(200);
    expect(profile.data).toContain('noindex,follow');
    expect(missing.status).toBe(404);
    expect(missing.data).toBe('Not found');
  });

  test('keeps dashboard and table-specific QR routes out of search indexes', async () => {
    const [dashboard, qrMenu] = await Promise.all([
      helpers.site.get('/dashboard/orders'),
      helpers.site.get('/restaurants/menu/507f1f77bcf86cd799439011/4'),
    ]);

    expect(dashboard.status).toBe(200);
    expect(dashboard.headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(dashboard.data).toContain('content="noindex,nofollow"');
    expect(dashboard.data).not.toContain('rel="canonical"');
    expect(qrMenu.status).toBe(200);
    expect(qrMenu.headers['x-robots-tag']).toBe('noindex, nofollow');
  });

  test('redirects trailing slash URLs permanently and does not serve the SPA for unknown routes', async () => {
    const [redirect, missing] = await Promise.all([
      helpers.site.get('/digital-menu/', { maxRedirects: 0 }),
      helpers.site.get('/unknown-page'),
    ]);

    expect(redirect.status).toBe(301);
    expect(redirect.headers.location).toBe('/digital-menu');
    expect(missing.status).toBe(404);
  });
});
