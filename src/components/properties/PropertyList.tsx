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

  const handlePropertyClick = (property: Property) => {
    setSelectedProperty(property);
  };

  return (
    <>
      <div className="property-list">
        {properties.map((property) => (
          <div key={property.id} className="property-card">
            <div className="property-header">
              <h3>{property.name}</h3>
              <span className={`status ${property.status.toLowerCase()}`}>
                {property.status}
              </span>
            </div>
            <div className="property-details">
              <p>{property.address}</p>
              <p>Type: {property.property_type}</p>
              <p>Rent: ₹{property.planned_rent}</p>
            </div>
            <div className="property-actions">
              <button onClick={() => handlePropertyClick(property)} className="btn-view">
                View Details
              </button>
              <button onClick={() => onEdit(property)} className="btn-edit">
                Edit
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this property?')) {
                    onDelete(property.id);
                  }
                }} 
                className="btn-delete"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedProperty && (
        <PropertyDetails 
          property={selectedProperty} 
          onClose={() => setSelectedProperty(null)} 
        />
      )}
    </>
  );
};

export default PropertyList;
