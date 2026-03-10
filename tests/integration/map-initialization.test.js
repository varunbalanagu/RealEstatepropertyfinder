const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Map initialization', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('loads map and marker elements', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');
    const markerCount = await page.$$eval('[data-testid^="map-marker-"]', (els) => els.length);
    expect(markerCount).toBeGreaterThan(0);
  });
});
