import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { properties } from '../data/properties';
import { amenities } from '../data/amenities';
import { haversineDistanceKm } from '../utils/geo';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const property = properties.find((p) => p.id === Number(id));

  if (!property) {
    return (
      <div className="page">
        <h2>Property not found</h2>
        <Link to="/properties">Back</Link>
      </div>
    );
  }

  const amenityDistances = amenities.map((a) => ({
    ...a,
    distanceKm: haversineDistanceKm(property.latitude, property.longitude, a.latitude, a.longitude)
  }));

  return (
    <div className="page detail-card" data-testid="property-detail-container">
      <h1 data-testid="property-title">{property.title}</h1>
      <p data-testid="property-price">${property.price.toLocaleString()}</p>
      <p data-testid="property-full-address">
        {property.address}, {property.city}, {property.state} {property.zipcode}
      </p>
      <div data-testid="property-map">Map placeholder for {property.latitude}, {property.longitude}</div>
      <div data-testid="property-coordinates">
        Coordinates: {property.latitude}, {property.longitude}
      </div>
      <section data-testid="nearby-amenities">
        <h3>Nearby Amenities</h3>
        {amenityDistances.map((a) => (
          <div key={a.id} data-testid={`amenity-distance-${a.id}`}>
            {a.name}: {a.distanceKm.toFixed(2)} km
          </div>
        ))}
      </section>
    </div>
  );
}
