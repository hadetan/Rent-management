import React from 'react';
import { Property } from '../../types/property.ts';
import { formatCurrency } from '../../utils/formatters.ts';

interface PropertyDetailsProps {
  property: Property;
  onClose: () => void;
}

const PropertyDetails: React.FC<PropertyDetailsProps> = ({ property, onClose }) => {
  return (
    <div className="modal">
      <div className="property-details-modal">
        <div className="modal-header">
          <h2>{property.name}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        <div className="details-content">
          <div className="detail-section">
            <h3>Basic Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Status</label>
                <span className={`status ${property.status.toLowerCase()}`}>
                  {property.status}
                </span>
              </div>
              <div className="detail-item">
                <label>Type</label>
                <span>{property.property_type}</span>
              </div>
              <div className="detail-item">
                <label>Floor/Unit</label>
                <span>{property.floor_unit}</span>
              </div>
              <div className="detail-item">
                <label>Area</label>
                <span>{property.area} sq.ft</span>
              </div>
              <div className="detail-item">
                <label>Planned Rent</label>
                <span>{formatCurrency(property.planned_rent)}</span>
              </div>
              <div className="detail-item">
                <label>Added On</label>
                <span>{new Date(property.date_added).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Location</h3>
            <p className="address">{property.address}</p>
          </div>

          <div className="detail-section">
            <h3>Amenities</h3>
            <div className="amenities-list">
              {property.amenities.map((amenity, index) => (
                <span key={index} className="amenity-tag">{amenity}</span>
              ))}
            </div>
          </div>

          {property.tenant && (
            <div className="detail-section">
              <h3>Current Tenant</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Name</label>
                  <span>{property.tenant.full_name}</span>
                </div>
                <div className="detail-item">
                  <label>Rent</label>
                  <span>{formatCurrency(property.tenant.monthly_rent)}</span>
                </div>
                <div className="detail-item">
                  <label>Since</label>
                  <span>{new Date(property.tenant.start_date).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <span className={`status ${property.tenant.status.toLowerCase()}`}>
                    {property.tenant.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          {property.notes && (
            <div className="detail-section">
              <h3>Notes</h3>
              <p className="notes">{property.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
