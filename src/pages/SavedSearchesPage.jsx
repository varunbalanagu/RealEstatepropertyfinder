import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearchState } from '../state/SearchContext';

export default function SavedSearchesPage() {
  const navigate = useNavigate();
  const { savedSearches, deleteSearch, loadSearch } = useSearchState();

  const onLoad = (id) => {
    const loaded = loadSearch(id);
    if (loaded) {
      navigate('/properties');
    }
  };

  return (
    <div className="page">
      <h1>Saved Searches</h1>
      {savedSearches.length === 0 ? (
        <div data-testid="no-saved-searches">No saved searches yet.</div>
      ) : (
        <div>
          {savedSearches.map((s) => (
            <div className="saved-item" key={s.id} data-testid={`saved-search-${s.id}`}>
              <strong>{s.name}</strong>
              <button data-testid={`load-search-${s.id}`} onClick={() => onLoad(s.id)}>
                Load
              </button>
              <button data-testid={`delete-search-${s.id}`} onClick={() => deleteSearch(s.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
