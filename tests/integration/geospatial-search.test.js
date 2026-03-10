const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Geospatial search', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('filters by radius slider', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');

    await page.$eval('[data-testid="search-radius-slider"]', (el) => {
      el.value = '1';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const withinRadius = await page.evaluate(() => {
      const center = window.mapboxMap.getCenter();
      const cards = Array.from(document.querySelectorAll('[data-testid^="property-card-"]'));
      const toRad = (d) => (d * Math.PI) / 180;
      const hav = (lat1, lon1, lat2, lon2) => {
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
      };
      return cards.every((card) => {
        const lat = Number(card.getAttribute('data-latitude'));
        const lng = Number(card.getAttribute('data-longitude'));
        return hav(center.lat, center.lng, lat, lng) <= 1.0001;
      });
    });

    expect(withinRadius).toBe(true);
  });

  it('draws boundary and filters results', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');

    const before = await page.$$eval('[data-testid^="property-card-"]', (els) => els.length);
    await page.click('[data-testid="draw-boundary-button"]');

    const map = await page.$('#map-canvas');
    const box = await map.boundingBox();
    await page.mouse.click(box.x + 100, box.y + 100);
    await page.mouse.click(box.x + 250, box.y + 130);
    await page.mouse.click(box.x + 180, box.y + 240);

    await page.click('[data-testid="apply-filters-button"]');
    await page.waitForSelector('[data-testid="boundary-active"]');

    const after = await page.$$eval('[data-testid^="property-card-"]', (els) => els.length);
    expect(after).toBeLessThan(before);
  });
});
