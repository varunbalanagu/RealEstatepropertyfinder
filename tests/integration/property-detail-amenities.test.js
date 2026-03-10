const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Property detail amenities', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('shows required detail fields and amenity distance values', async () => {
    await page.goto(`${APP_URL}/property/1`, { waitUntil: 'networkidle2' });

    await page.waitForSelector('[data-testid="property-detail-container"]');
    await page.waitForSelector('[data-testid="property-title"]');
    await page.waitForSelector('[data-testid="property-price"]');
    await page.waitForSelector('[data-testid="property-full-address"]');
    await page.waitForSelector('[data-testid="property-map"]');
    await page.waitForSelector('[data-testid="property-coordinates"]');
    await page.waitForSelector('[data-testid="nearby-amenities"]');

    const text = await page.$eval('[data-testid="amenity-distance-a1"]', (el) => el.textContent);
    const value = Number(text.match(/([0-9]+\.[0-9]+)/)[1]);
    expect(value).toBeGreaterThan(0);
    expect(value).toBeLessThan(5);
  });
});
