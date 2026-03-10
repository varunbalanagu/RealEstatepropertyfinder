# Real Estate Property Finder

A containerized React + Mapbox-style geospatial property platform with full Puppeteer integration coverage.

## Features
- Properties listing at `/properties` with map and list views.
- Advanced search at `/search` with:
  - `location-autocomplete`
  - radius slider
  - price range and bedrooms filters
  - drawn polygon boundary filtering
- Property detail at `/property/:id` with nearby amenities and Haversine distance calculations.
- Saved searches at `/saved-searches` with load/delete workflows.
- Integration tests under `tests/integration/` for map initialization, geospatial search, map interactions, and saved searches.

## Required Test IDs Implemented
- `properties-container`, `map-container`, `property-list`, `view-toggle`
- `property-card-{id}`, `property-title-{id}`, `property-price-{id}`, `property-address-{id}`, `save-property-{id}`
- `map-loaded`, `map-marker-{id}`
- `location-autocomplete`, `search-radius-slider`, `price-min-input`, `price-max-input`, `bedrooms-select`
- `draw-boundary-button`, `apply-filters-button`, `results-count`, `boundary-active`, `clear-boundary-button`
- `property-detail-container`, `property-title`, `property-price`, `property-full-address`, `property-map`, `property-coordinates`, `nearby-amenities`
- `saved-search-{id}`, `load-search-{id}`, `delete-search-{id}`, `no-saved-searches`

## Project Structure
- `src/` - application source code
- `tests/integration/` - Puppeteer integration tests
- `test-results/` - generated integration reports

## Environment Setup
Use `.env.example` as baseline:

```env
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
```

## Local Run
```bash
npm install
npm run dev
```
Open `http://localhost:3006`.

## Integration Tests (Local)
```bash
npm run test:integration
```
Outputs:
- `test-results/integration-report.json`
- `test-results/geospatial-test-summary.json`
- `test-results/screenshots/`

## Docker Compose
```bash
docker-compose up -d --build
```
App URL: `http://localhost:3006`

Run tests in container:
```bash
docker-compose run --rm puppeteer-integration-tests
```

## Required Test Files Included
- `tests/integration/map-initialization.test.js`
- `tests/integration/location-autocomplete.test.js`
- `tests/integration/geospatial-search.test.js`
- `tests/integration/map-interactions.test.js`
- `tests/integration/property-filtering.test.js`
- `tests/integration/saved-searches.test.js`

Additional:
- `tests/integration/property-detail-amenities.test.js`
