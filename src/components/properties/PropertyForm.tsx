import React, { useState } from 'react';
import { Property, PropertyFormData } from '../../types/property';

interface PropertyFormProps {
  property?: Property | null;
  onSubmit: (data: PropertyFormData) => Promise<void>;
  onClose: () => void;
}

const PropertyForm: React.FC<PropertyFormProps> = ({ property, onSubmit, onClose }) => {
  const [formData, setFormData] = useState<PropertyFormData>({
    name: property?.name || '',
    address: property?.address || '',
    property_type: property?.property_type || 'Apartment',
    floor_unit: property?.floor_unit || '',
    area: property?.area || 0,
    planned_rent: property?.planned_rent || 0,
    amenities: property?.amenities || [],
    status: property?.status || 'Vacant',
    date_added: property?.date_added || new Date().toISOString().split('T')[0],
    notes: property?.notes || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Error submitting property:', error);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>{property ? 'Edit' : 'Add'} Property</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          {/* Add other form fields similarly */}
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {property ? 'Update' : 'Add'} Property
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyForm;
