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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                onChange={(e) => setFormData({ ...formData, aadhar_no: e.target.value })}
                required
              />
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
                onChange={(e) => setFormData({ ...formData, property_id: e.target.value })}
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
            </div>

            <div className="form-group">
              <label>Monthly Rent *</label>
              <input
                type="number"
                value={formData.monthly_rent}
                onChange={(e) => setFormData({ ...formData, monthly_rent: parseFloat(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>Security Deposit *</label>
              <input
                type="number"
                value={formData.security_deposit}
                onChange={(e) => setFormData({ ...formData, security_deposit: parseFloat(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Due Date *</label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.payment_due_date}
                onChange={(e) => setFormData({ ...formData, payment_due_date: parseInt(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              />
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
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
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
