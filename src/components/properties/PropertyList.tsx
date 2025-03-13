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

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <>
      <div className="property-list">
        {properties.map((property) => (
          <div key={property.id} className="property-card">
            <div className="property-header">
              <h3>{truncateText(property.name, 30)}</h3>
              <span className={`status ${property.status.toLowerCase()}`}>
                {property.status}
              </span>
            </div>
            <div className="property-details">
              <p className="truncate-text" title={property.address}>
                {truncateText(property.address, 50)}
              </p>
              <p>Type: {property.property_type}</p>
              <p>Rent: ₹{property.planned_rent}</p>
              {property.notes && (
                <p className="truncate-text" title={property.notes}>
                  Notes: {truncateText(property.notes, 40)}
                </p>
              )}
            </div>
            <div className="property-actions">
              <button onClick={() => handlePropertyClick(property)} className="btn-view">
                View Details
              </button>
              <button onClick={() => onEdit(property)} className="btn-edit">
                Edit
              </button>
              <button 
                onClick={() => onDelete(property.id)} 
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
