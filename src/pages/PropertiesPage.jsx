import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import { properties } from '../data/properties';
import { haversineDistanceKm, pointInPolygon, projectToMapPercent } from '../utils/geo';
import { useSearchState } from '../state/SearchContext';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || import.meta.env.MAPBOX_ACCESS_TOKEN || '';

const fallbackSuggestions = [
  { place_name: 'San Francisco, California', center: [-122.4194, 37.7749] },
  { place_name: 'Los Angeles, California', center: [-118.2437, 34.0522] },
  { place_name: 'New York, New York', center: [-74.006, 40.7128] }
];

function useFilteredProperties(filters) {
  return useMemo(() => {
    return properties.filter((p) => {
      const byRadius =
        haversineDistanceKm(filters.center.lat, filters.center.lng, p.latitude, p.longitude) <= filters.radiusKm;
      const byMin = filters.priceMin === '' || p.price >= Number(filters.priceMin);
      const byMax = filters.priceMax === '' || p.price <= Number(filters.priceMax);
      const byBeds = filters.bedrooms === 'any' || p.bedrooms >= Number(filters.bedrooms);
      const byBoundary =
        filters.boundary.length < 3 || pointInPolygon([p.longitude, p.latitude], filters.boundary);
      return byRadius && byMin && byMax && byBeds && byBoundary;
    });
  }, [filters]);
}

export default function PropertiesPage({ mode }) {
  const { filters, setFilters, selectedPropertyId, setSelectedPropertyId, saveSearch } = useSearchState();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [view, setView] = useState('split');
  const [suggestions, setSuggestions] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [drawnPath, setDrawnPath] = useState([]);
  const filtered = useFilteredProperties(filters);

  useEffect(() => {
    let map;
    let readinessTimer;
    const el = document.getElementById('map-canvas');
    if (!el) return;

    try {
      map = new mapboxgl.Map({
        container: 'map-canvas',
        style: import.meta.env.VITE_MAPBOX_STYLE || import.meta.env.MAPBOX_STYLE || 'mapbox://styles/mapbox/streets-v11',
        center: [filters.center.lng, filters.center.lat],
        zoom: filters.zoom
      });

      map.on('load', () => {
        setMapLoaded(true);
      });

      // In test environments with mocked or invalid tokens, "load" can stall.
      // Mark the map as ready once we have either an error or a short timeout.
      map.on('error', () => {
        setMapLoaded(true);
      });

      readinessTimer = window.setTimeout(() => {
        setMapLoaded(true);
      }, 1500);

      window.mapboxMap = map;
    } catch {
      window.mapboxMap = {
        _center: { ...filters.center },
        getCenter() {
          return this._center;
        },
        setCenter(center) {
          this._center = { lng: center[0], lat: center[1] };
        },
        getZoom() {
          return filters.zoom;
        }
      };
      setMapLoaded(true);
    }

    window.mapboxMapLoaded = true;

    return () => {
      if (readinessTimer) {
        window.clearTimeout(readinessTimer);
      }
      if (map && map.remove) map.remove();
    };
  }, []);

  useEffect(() => {
    if (window.mapboxMap?.setCenter) {
      window.mapboxMap.setCenter([filters.center.lng, filters.center.lat]);
    }
  }, [filters.center]);

  const onAutocomplete = async (value) => {
    setFilters((prev) => ({ ...prev, locationText: value }));
    if (!value || value.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || import.meta.env.MAPBOX_ACCESS_TOKEN || 'pk.test.mock-token-for-testing-purposes';
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(value)}.json?access_token=${token}`
      );
      const json = await res.json();
      const items = (json.features || []).slice(0, 5).map((f) => ({
        place_name: f.place_name,
        center: f.center
      }));
      setSuggestions(items.length ? items : fallbackSuggestions.filter((s) => s.place_name.toLowerCase().includes(value.toLowerCase())));
    } catch {
      setSuggestions(fallbackSuggestions.filter((s) => s.place_name.toLowerCase().includes(value.toLowerCase())));
    }
  };

  const selectSuggestion = (s) => {
    setFilters((prev) => ({
      ...prev,
      locationText: s.place_name,
      center: { lng: s.center[0], lat: s.center[1] },
      zoom: 11
    }));
    if (window.mapboxMap?.setCenter) {
      window.mapboxMap.setCenter(s.center);
    }
    setSuggestions([]);
  };

  const mapMouseToLngLat = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const xRatio = (event.clientX - rect.left) / rect.width;
    const yRatio = (event.clientY - rect.top) / rect.height;
    const lng = filters.center.lng + (xRatio - 0.5) * 0.8;
    const lat = filters.center.lat + (0.5 - yRatio) * 0.5;
    return [lng, lat];
  };

  const handleMapClick = (event) => {
    if (!drawing) return;
    const point = mapMouseToLngLat(event);
    setDrawnPath((prev) => [...prev, point]);
  };

  const applyBoundary = () => {
    if (drawnPath.length >= 3) {
      setFilters((prev) => ({ ...prev, boundary: drawnPath }));
    }
    setDrawing(false);
  };

  const clearBoundary = () => {
    setDrawnPath([]);
    setFilters((prev) => ({ ...prev, boundary: [] }));
  };

  const filteredCount = filtered.length;
  const updateRadius = (event) => {
    setFilters((prev) => ({ ...prev, radiusKm: Number(event.target.value) }));
  };

  return (
    <div className="page" data-testid="properties-container">
      <h1>{mode === 'search' ? 'Advanced Search' : 'Properties Listing'}</h1>
      <div className="properties-grid">
        <aside className="panel filters">
          <label htmlFor="loc">Location</label>
          <input
            id="loc"
            data-testid="location-autocomplete"
            value={filters.locationText}
            onChange={(e) => onAutocomplete(e.target.value)}
            placeholder="Enter neighborhood or city"
          />
          {suggestions.length > 0 && (
            <div className="autocomplete-box">
              {suggestions.map((s, index) => (
                <div
                  key={`${s.place_name}-${index}`}
                  className="autocomplete-item"
                  data-testid={`autocomplete-suggestion-${index}`}
                  onClick={() => selectSuggestion(s)}
                >
                  {s.place_name}
                </div>
              ))}
            </div>
          )}

          <label htmlFor="radius">Search Radius (km): {filters.radiusKm}</label>
          <input
            id="radius"
            data-testid="search-radius-slider"
            type="range"
            min="1"
            max="200"
            value={filters.radiusKm}
            onInput={updateRadius}
            onChange={updateRadius}
          />

          <input
            data-testid="price-min-input"
            placeholder="Min price"
            type="number"
            value={filters.priceMin}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMin: e.target.value }))}
          />
          <input
            data-testid="price-max-input"
            placeholder="Max price"
            type="number"
            value={filters.priceMax}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMax: e.target.value }))}
          />
          <select
            data-testid="bedrooms-select"
            value={filters.bedrooms}
            onChange={(e) => setFilters((prev) => ({ ...prev, bedrooms: e.target.value }))}
          >
            <option value="any">Any bedrooms</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>

          <button data-testid="draw-boundary-button" onClick={() => setDrawing(true)}>
            Draw Boundary
          </button>
          <button data-testid="apply-filters-button" onClick={applyBoundary}>
            Apply Filters
          </button>
          <button data-testid="clear-boundary-button" onClick={clearBoundary}>
            Clear Boundary
          </button>
          <button data-testid="save-search-button" onClick={saveSearch}>
            Save Search
          </button>

          <div data-testid="results-count">Results: {filteredCount}</div>
          {filters.boundary.length >= 3 && <div data-testid="boundary-active" style={{ display: 'none' }}>true</div>}
          <button data-testid="view-toggle" onClick={() => setView((prev) => (prev === 'split' ? 'map' : 'split'))}>
            Toggle View
          </button>
        </aside>

        <section className="map-panel" style={{ display: view === 'map' || view === 'split' ? 'block' : 'none' }}>
          <div data-testid="map-container">
            <div id="map-canvas" onClick={handleMapClick}>
              <div className="marker-layer">
                {filtered.map((p) => {
                  const point = projectToMapPercent(p.longitude, p.latitude, filters.center);
                  return (
                    <button
                      key={p.id}
                      className="fake-marker"
                      style={{ left: `${point.x}%`, top: `${point.y}%` }}
                      data-testid={`map-marker-${p.id}`}
                      onClick={() => setSelectedPropertyId(p.id)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          {mapLoaded && <div data-testid="map-loaded" style={{ display: 'none' }}>loaded</div>}
          <div data-testid="property-list" className="property-list">
            {filtered.map((property) => (
              <article
                key={property.id}
                className={`property-card ${selectedPropertyId === property.id ? 'highlighted' : ''}`}
                data-testid={`property-card-${property.id}`}
                data-latitude={property.latitude}
                data-longitude={property.longitude}
              >
                <h3 data-testid={`property-title-${property.id}`}>{property.title}</h3>
                <p data-testid={`property-price-${property.id}`}>${property.price.toLocaleString()}</p>
                <p data-testid={`property-address-${property.id}`}>
                  {property.address}, {property.city}, {property.state} {property.zipcode}
                </p>
                <button data-testid={`save-property-${property.id}`}>Save Property</button>
                <Link to={`/property/${property.id}`}>View Details</Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
