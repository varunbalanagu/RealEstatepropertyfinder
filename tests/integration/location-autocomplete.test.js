const { launchBrowser, newPage } = require('./helpers');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Location autocomplete', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await launchBrowser();
    page = await newPage(browser);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('centers map when suggestion selected', async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');

    await page.setRequestInterception(true);
    page.on('request', (request) => {
      if (request.url().includes('api.mapbox.com/geocoding/v5')) {
        request.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            features: [
              {
                place_name: 'San Francisco, California',
                center: [-122.4194, 37.7749]
              }
            ]
          })
        });
      } else {
        request.continue();
      }
    });

    await page.type('[data-testid="location-autocomplete"]', 'San Francisco');
    await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]');
    await page.click('[data-testid="autocomplete-suggestion-0"]');

    const mapCenter = await page.evaluate(() => window.mapboxMap.getCenter());
    expect(mapCenter.lng).toBeCloseTo(-122.4194, 2);
    expect(mapCenter.lat).toBeCloseTo(37.7749, 2);
  });
});
