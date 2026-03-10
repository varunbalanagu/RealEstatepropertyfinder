const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Property filtering controls', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('filters by min and max price', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');

    await page.type('[data-testid="price-min-input"]', '800000');
    await page.type('[data-testid="price-max-input"]', '1200000');

    const prices = await page.$$eval('[data-testid^="property-price-"]', (els) =>
      els.map((el) => Number(el.textContent.replace(/[^0-9]/g, '')))
    );

    expect(prices.every((p) => p >= 800000 && p <= 1200000)).toBe(true);
  });
});
