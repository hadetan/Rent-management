import React, { useState } from 'react';
import { Property } from '../../types/property.ts';
import PropertyDetails from './PropertyDetails.tsx';

interface PropertyListProps {
  properties: Property[];
  onEdit: (property: Property) => void;
  onDelete: (id: string) => Promise<void>;
}

const PropertyList: React.FC<PropertyListProps> = ({ properties, onEdit, onDelete }) => {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const getStatusClass = (status: string) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  return (
    <div className="property-list">
      {properties.map((property) => (
        <div key={property.id} className="property-card">
          <div 
            className="property-header clickable"
            onClick={() => setSelectedProperty(property)}
          >
            <h3 className="property-title">{property.name}</h3>
            <span className={getStatusClass(property.status)}>
              <span className="status-dot"></span>
              {property.status}
            </span>
          </div>
          
          <div className="property-details">
            <p className="floor-unit">
              {property.floor_unit ? 
                `📍 ${property.floor_unit}` : 
                <span className="text-muted">No floor/unit specified</span>
              }
            </p>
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
