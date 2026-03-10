import React from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import SavedSearchesPage from './pages/SavedSearchesPage';

function NavBar() {
  return (
    <nav className="top-nav">
      <Link to="/properties">Properties</Link>
      <Link to="/search">Advanced Search</Link>
      <Link to="/saved-searches">Saved Searches</Link>
    </nav>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <Routes>
        <Route path="/" element={<Navigate to="/properties" replace />} />
        <Route path="/properties" element={<PropertiesPage mode="properties" />} />
        <Route path="/search" element={<PropertiesPage mode="search" />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="/saved-searches" element={<SavedSearchesPage />} />
      </Routes>
    </div>
  );
}
