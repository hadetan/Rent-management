import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase.ts';
import { Tenant } from '../../types/tenant.ts';
import { Property } from '../../types/property.ts';
import DocumentUpload from './DocumentUpload.tsx';

interface TenantFormProps {
  tenant?: Tenant | null;
  onSubmit: (data: Omit<Tenant, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onClose: () => void;
}

const TenantForm: React.FC<TenantFormProps> = ({ tenant, onSubmit, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [formData, setFormData] = useState({
    full_name: tenant?.full_name || '',
    phone: tenant?.phone || '',
    email: tenant?.email || '',
    emergency_contact: tenant?.emergency_contact || '',
    aadhar_no: tenant?.aadhar_no || '',
    pan_no: tenant?.pan_no || '',
    start_date: tenant?.start_date || new Date().toISOString().split('T')[0],
    end_date: tenant?.end_date || '',
    monthly_rent: tenant?.monthly_rent || 0,
    security_deposit: tenant?.security_deposit || 0,
    payment_due_date: tenant?.payment_due_date || 5,
    property_id: tenant?.property_id || '',
    status: tenant?.status || 'Active',
    notes: tenant?.notes || ''
  });
  const [showValidation, setShowValidation] = useState(false);

  // Add new state for validation
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [wasSubmitAttempted, setWasSubmitAttempted] = useState(false);

  useEffect(() => {
    fetchAvailableProperties();
  }, []);

  const fetchAvailableProperties = async () => {
    const { data } = await supabase
      .from('properties')
      .select('*')
      .or(`status.eq.Vacant${tenant ? `,id.eq.${tenant.property_id}` : ''}`);
    
    if (data) setProperties(data);
  };

  // Add validation rules
  const validatePhone = (phone: string) => {
    return phone.replace(/\D/g, '').slice(0, 10);
  };

  const validateAadhar = (aadhar: string) => {
    return aadhar.replace(/\D/g, '').slice(0, 12);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.full_name.trim()) errors.full_name = 'This field is required';
    if (!formData.phone.trim()) errors.phone = 'This field is required';
    if (!formData.aadhar_no.trim()) errors.aadhar_no = 'This field is required';
    if (!formData.property_id) errors.property_id = 'This field is required';
    if (!formData.monthly_rent || formData.monthly_rent <= 0) errors.monthly_rent = 'This field is required';
    if (!formData.security_deposit || formData.security_deposit <= 0) errors.security_deposit = 'This field is required';
    if (!formData.payment_due_date) errors.payment_due_date = 'This field is required';
    if (!formData.start_date) errors.start_date = 'This field is required';
    if (!formData.end_date) errors.end_date = 'This field is required';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const clearError = (field: string) => {
    if (wasSubmitAttempted) {
      setValidationErrors(prev => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const validateField = (name: string, value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: 'This field is required'
      }));
      return false;
    }

    // Add specific validation for full name
    if (name === 'full_name' && value.length > 50) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: 'Name should not exceed 50 characters'
      }));
      return false;
    }

    setValidationErrors(prev => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWasSubmitAttempted(true);
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      
      // If this is a new tenant, update property status
      if (!tenant && formData.property_id) {
        await supabase
          .from('properties')
          .update({ status: 'Rented' })
          .eq('id', formData.property_id);
      }
      
      onClose();
    } catch (error) {
      console.error('Error submitting tenant:', error);
      alert('Failed to save tenant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="tenant-form">
        <div className="modal-header">
          <h2>{tenant ? 'Edit' : 'Add New'} Tenant</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} className={showValidation ? 'show-validation' : ''}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => {
                  if (e.target.value.length <= 50) {
                    setFormData({ ...formData, full_name: e.target.value });
                  }
                  clearError('full_name');
                }}
                maxLength={50}
                required
              />
              {validationErrors.full_name && (
                <span className="validation-message">{validationErrors.full_name}</span>
              )}
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({ 
                    ...formData, 
                    phone: validatePhone(e.target.value)
                  });
                  clearError('phone');
                }}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />
              {validationErrors.phone && (
                <span className="validation-message">{validationErrors.phone}</span>
              )}
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
              />
            </div>

            <div className="form-group">
              <label>Emergency Contact</label>
              <input
                type="tel"
                value={formData.emergency_contact}
                onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Aadhar Number *</label>
              <input
                type="text"
                value={formData.aadhar_no}
                onChange={(e) => {
                  setFormData({ 
                    ...formData, 
                    aadhar_no: validateAadhar(e.target.value)
                  });
                  clearError('aadhar_no');
                }}
                pattern="[0-9]{12}"
                maxLength={12}
                required
              />
              {validationErrors.aadhar_no && (
                <span className="validation-message">{validationErrors.aadhar_no}</span>
              )}
            </div>

            <div className="form-group">
              <label>PAN Number</label>
              <input
                type="text"
                value={formData.pan_no}
                onChange={(e) => setFormData({ ...formData, pan_no: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Property *</label>
              <select
                value={formData.property_id}
                onChange={(e) => {
                  setFormData({ ...formData, property_id: e.target.value });
                  clearError('property_id');
                }}
                required
                disabled={!!tenant}
              >
                <option value="">Select Property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
              {validationErrors.property_id && (
                <span className="validation-message">{validationErrors.property_id}</span>
              )}
            </div>

            <div className="form-group">
              <label>Monthly Rent *</label>
              <input
                type="number"
                value={formData.monthly_rent}
                onChange={(e) => {
                  setFormData({ 
                    ...formData, 
                    monthly_rent: Math.max(0, parseFloat(e.target.value))
                  });
                  clearError('monthly_rent');
                }}
                min="0"
                required
              />
              {validationErrors.monthly_rent && (
                <span className="validation-message">{validationErrors.monthly_rent}</span>
              )}
            </div>

            <div className="form-group">
              <label>Security Deposit *</label>
              <input
                type="number"
                value={formData.security_deposit}
                onChange={(e) => {
                  setFormData({ 
                    ...formData, 
                    security_deposit: Math.max(0, parseFloat(e.target.value))
                  });
                  clearError('security_deposit');
                }}
                min="0"
                required
              />
              {validationErrors.security_deposit && (
                <span className="validation-message">{validationErrors.security_deposit}</span>
              )}
            </div>

            <div className="form-group">
              <label>Payment Due Date *</label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.payment_due_date}
                onChange={(e) => {
                  setFormData({ ...formData, payment_due_date: parseInt(e.target.value) });
                  clearError('payment_due_date');
                }}
                required
              />
              {validationErrors.payment_due_date && (
                <span className="validation-message">{validationErrors.payment_due_date}</span>
              )}
            </div>

            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => {
                  setFormData({ ...formData, start_date: e.target.value });
                  clearError('start_date');
                }}
                max="9999-12-31"
                required
              />
              {validationErrors.start_date && (
                <span className="validation-message">{validationErrors.start_date}</span>
              )}
            </div>

            <div className="form-group">
              <label>End Date *</label>
              <input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => {
                  setFormData({ ...formData, end_date: e.target.value });
                  clearError('end_date');
                }}
                min={formData.start_date}
                max="9999-12-31"
                required
                onInvalid={(e) => {
                  const target = e.target as HTMLInputElement;
                  target.setCustomValidity('Please choose the end date of tenancy');
                }}
                onInput={(e) => {
                  const target = e.target as HTMLInputElement;
                  target.setCustomValidity('');
                }}
              />
              {validationErrors.end_date && (
                <span className="validation-message">{validationErrors.end_date}</span>
              )}
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
            </div>
          </div>
          {/* Add Document Upload section only when editing */}
          {tenant && (
            <div className="form-section">
              <h3>Documents</h3>
              <DocumentUpload tenantId={tenant.id} />
            </div>
          )}
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (tenant ? 'Update' : 'Add')} Tenant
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

export default TenantForm;