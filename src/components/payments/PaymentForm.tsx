import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase.ts';
import { propertyService } from '../../services/propertyService.ts';
import { Payment } from '../../types/payment.tsx';
import { Property } from '../../types/property.tsx';
import { Tenant } from '../../types/tenant.tsx';

interface PaymentFormProps {
  initialTenantId?: string | null;
  onSubmit: (data: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onClose: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ initialTenantId, onSubmit, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [pendingBills, setPendingBills] = useState<any[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [selectedBill, setSelectedBill] = useState<string>('');
  const [formData, setFormData] = useState({
    total_amount: 0,
    gst_amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    payment_mode: 'Cash' as const,
    payment_to: 'Ahamad' as const,
    notes: ''
  });

  useEffect(() => {
    fetchTenants();
    fetchProperties();
  }, []);

  useEffect(() => {
    if (selectedTenant && selectedProperty) {
      fetchPendingBills();
    }
  }, [selectedTenant, selectedProperty]);

  useEffect(() => {
    if (pendingBills.length > 0) {
      setSelectedBill(pendingBills[0].id);
      setFormData(prev => ({
        ...prev,
        total_amount: pendingBills[0].amount
      }));
    }
  }, [pendingBills]);

  useEffect(() => {
    if (initialTenantId) {
      setSelectedTenant(initialTenantId);
      const tenant = tenants.find(t => t.id === initialTenantId);
      if (tenant) {
        setSelectedProperty(tenant.property_id);
      }
    }
  }, [initialTenantId, tenants]);

  const fetchTenants = async () => {
    const { data } = await supabase
      .from('tenants')
      .select('*')
      .eq('status', 'Active');
    if (data) setTenants(data);
  };

  const fetchProperties = async () => {
    try {
      const data = await propertyService.fetchRentedProperties();
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  };

  const fetchPendingBills = async () => {
    const { data } = await supabase
      .from('bills')
      .select('*')
      .eq('tenant_id', selectedTenant)
      .eq('property_id', selectedProperty)
      .eq('status', 'Due');
    if (data) {
      setPendingBills(data);
      if (data.length > 0) {
        setSelectedBill(data[0].id);
        setFormData(prev => ({
          ...prev,
          total_amount: data[0].amount
        }));
      } else {
        setSelectedBill('');
        setFormData(prev => ({
          ...prev,
          total_amount: 0
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        tenant_id: selectedTenant,
        property_id: selectedProperty,
        bill_id: selectedBill
      });
      onClose();
    } catch (error) {
      console.error('Error submitting payment:', error);
      alert('Failed to submit payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="payment-form">
        <div className="modal-header">
          <h2>Record Payment</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tenant</label>
            <select
              value={selectedTenant}
              onChange={(e) => {
                const tenant = tenants.find(t => t.id === e.target.value);
                setSelectedTenant(e.target.value);
                if (tenant) {
                  setSelectedProperty(tenant.property_id);
                  setSelectedBill('');
                }
              }}
              required
            >
              <option value="">Select Tenant</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Property</label>
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              required
            >
              <option value="">Select Property</option>
              {properties
                .filter(property => property.id === selectedProperty)
                .map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label>Bill</label>
            <select
              value={selectedBill}
              onChange={(e) => {
                const bill = pendingBills.find(b => b.id === e.target.value);
                setSelectedBill(e.target.value);
                setFormData(prev => ({
                  ...prev,
                  total_amount: bill?.amount || 0
                }));
              }}
              required
            >
              <option value="">Select Bill</option>
              {pendingBills.map((bill) => (
                <option key={bill.id} value={bill.id}>
                  {bill.month} - ₹{bill.amount}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              value={formData.total_amount}
              onChange={(e) => setFormData({
                ...formData,
                total_amount: parseFloat(e.target.value)
              })}
              required
            />
          </div>

          <div className="form-group">
            <label>Payment Mode</label>
            <select
              value={formData.payment_mode}
              onChange={(e) => setFormData({
                ...formData,
                payment_mode: e.target.value as any
              })}
              required
            >
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Collected By</label>
            <select
              value={formData.payment_to}
              onChange={(e) => setFormData({
                ...formData,
                payment_to: e.target.value as any
              })}
              required
            >
              <option value="Ahamad">Ahamad</option>
              <option value="Rehan">Rehan</option>
              <option value="Irfan">Irfan</option>
              <option value="Salman">Salman</option>
              <option value="Asad">Asad</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Payment Date</label>
            <input
              type="date"
              value={formData.payment_date}
              onChange={(e) => setFormData({
                ...formData,
                payment_date: e.target.value
              })}
              required
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({
                ...formData,
                notes: e.target.value
              })}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Recording...' : 'Record Payment'}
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

export default PaymentForm;
