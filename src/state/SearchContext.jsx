import React, { createContext, useContext, useMemo, useState } from 'react';

const SearchContext = createContext(null);

const defaultFilters = {
  locationText: '',
  center: { lng: -122.4194, lat: 37.7749 },
  zoom: 10,
  radiusKm: 25,
  priceMin: '',
  priceMax: '',
  bedrooms: 'any',
  boundary: []
};

export function SearchProvider({ children }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [savedSearches, setSavedSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saved-searches') || '[]');
    } catch {
      return [];
    }
  });

  const saveSearch = () => {
    const newSearch = {
      id: Date.now(),
      name: `Search ${savedSearches.length + 1}`,
      filters
    };
    const updated = [...savedSearches, newSearch];
    setSavedSearches(updated);
    localStorage.setItem('saved-searches', JSON.stringify(updated));
    return newSearch;
  };

  const deleteSearch = (id) => {
    const updated = savedSearches.filter((s) => s.id !== id);
    setSavedSearches(updated);
    localStorage.setItem('saved-searches', JSON.stringify(updated));
  };

  const loadSearch = (id) => {
    const found = savedSearches.find((s) => s.id === id);
    if (found) {
      setFilters(found.filters);
      return found;
    }
    return null;
  };

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      selectedPropertyId,
      setSelectedPropertyId,
      savedSearches,
      saveSearch,
      deleteSearch,
      loadSearch,
      defaultFilters
    }),
    [filters, selectedPropertyId, savedSearches]
  );

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearchState() {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error('useSearchState must be used within SearchProvider');
  }
  return ctx;
}
