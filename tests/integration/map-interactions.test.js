const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Map interactions', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('highlights matching property card when marker clicked', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');
    await page.$eval('[data-testid="map-marker-1"]', (el) => el.click());
    const isHighlighted = await page.$eval('[data-testid="property-card-1"]', (el) =>
      el.classList.contains('highlighted')
    );
    expect(isHighlighted).toBe(true);
  });
});
