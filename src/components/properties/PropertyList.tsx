import React, { useState } from 'react';
import { Property } from '../../types/property.ts';
import PropertyDetails from './PropertyDetails.tsx';

interface PropertyListProps {
  properties: Property[];
  onEdit: (property: Property) => void;
  onDelete: (id: string) => Promise<void>;
}

const PropertyList: React.FC<PropertyListProps> = ({ properties, onEdit }) => {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  return (
    <div className="property-list">
      {properties.map((property) => (
        <div key={property.id} className="property-card">
          <div 
            className="property-header clickable"
            onClick={() => setSelectedProperty(property)}
          >
            <h3 className="property-title">{property.name}</h3>
            <span className={`status ${property.status.toLowerCase()}`}>
              {property.status}
            </span>
          </div>
          
          <div className="property-details">
            <p>📍 {property.floor_unit}</p>
            <p>📏 {property.area} sq.ft</p>
            <p>💰 ₹{property.planned_rent}</p>
          </div>

          <div className="property-actions">
            <button onClick={(e) => {
              e.stopPropagation();
              onEdit(property);
            }} className="btn-secondary">
              Edit
            </button>
          </div>
        </div>
      ))}

      {selectedProperty && (
        <PropertyDetails
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </div>
  );
};

export default PropertyList;
