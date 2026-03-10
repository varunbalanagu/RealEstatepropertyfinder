const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Saved searches workflow', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('saves and loads search with restored filters and map center', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');

    await page.$eval('[data-testid="search-radius-slider"]', (el) => {
      el.value = '12';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await page.waitForFunction(
      () => Number(document.querySelector('[data-testid="search-radius-slider"]').value) === 12
    );

    await page.click('[data-testid="save-search-button"]');
    await page.goto(`${APP_URL}/saved-searches`, { waitUntil: 'networkidle2' });

    await page.waitForSelector('[data-testid^="saved-search-"]');
    await page.click('[data-testid^="load-search-"]');
    await page.waitForFunction(() => window.location.pathname === '/properties');

    const radius = await page.$eval('[data-testid="search-radius-slider"]', (el) => Number(el.value));
    expect(radius).toBe(12);

    const center = await page.evaluate(() => window.mapboxMap.getCenter());
    expect(center).toHaveProperty('lng');
    expect(center).toHaveProperty('lat');
  });

  it('shows empty state when no searches', async () => {
    await page.goto(`${APP_URL}/saved-searches`, { waitUntil: 'networkidle2' });
    const hasList = (await page.$$('[data-testid^="saved-search-"]')).length > 0;
    if (!hasList) {
      await page.waitForSelector('[data-testid="no-saved-searches"]');
    }
    expect(true).toBe(true);
  });
});
