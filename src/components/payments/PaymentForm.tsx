import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../services/supabase.ts';
import { propertyService } from '../../services/propertyService.ts';
import { Payment } from '../../types/payment.tsx';
import { Property } from '../../types/property.tsx';
import { Tenant } from '../../types/tenant.tsx';

interface PaymentFormProps {
  initialData?: {
    tenantId: string;
    amount?: number;
    dueDate?: string;
  } | null;
  onSubmit: (data: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onClose: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ initialData, onSubmit, onClose }) => {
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
  const [formEnabled, setFormEnabled] = useState(false);
  const [maxAllowedAmount, setMaxAllowedAmount] = useState<number>(0);

  // Add validation message states
  const [validationMessages, setValidationMessages] = useState({
    tenant: '',
    property: '',
    bill: '',
    amount: '',
    paymentMode: '',
    paymentTo: '',
    paymentDate: ''
  });

  useEffect(() => {
    fetchTenants();
    fetchProperties();
  }, []);

  const fetchPendingBills = useCallback(async () => {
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
  }, [selectedTenant, selectedProperty]);

  useEffect(() => {
    if (selectedTenant && selectedProperty) {
      fetchPendingBills();
    }
  }, [selectedTenant, selectedProperty, fetchPendingBills]);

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
    if (initialData?.tenantId) {
      setSelectedTenant(initialData.tenantId);
      const tenant = tenants.find(t => t.id === initialData.tenantId);
      if (tenant) {
        setSelectedProperty(tenant.property_id);

        // If amount is provided, use it
        if (initialData.amount) {
          setFormData(prev => ({
            ...prev,
            total_amount: initialData.amount ?? 0
          }));
        }
      }
    }
  }, [initialData, tenants]);

  useEffect(() => {
    // Enable form only when a tenant is selected
    setFormEnabled(!!selectedTenant);
  }, [selectedTenant]);

  useEffect(() => {
    if (selectedBill) {
      const selectedBillData = pendingBills.find(b => b.id === selectedBill);
      if (selectedBillData) {
        setMaxAllowedAmount(selectedBillData.amount);
      }
    }
  }, [selectedBill, pendingBills]);

  // Add ESC key handler
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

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

  const validateField = (name: string, value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      setValidationMessages(prev => ({
        ...prev,
        [name]: 'This field is required'
      }));
      return false;
    }
    setValidationMessages(prev => ({
      ...prev,
      [name]: ''
    }));
    return true;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers and empty string
    if (value === '' || /^\d*$/.test(value)) {
      const numValue = parseInt(value) || 0;
      const limitedValue = Math.min(numValue, maxAllowedAmount);
      validateField('amount', limitedValue);
      setFormData({
        ...formData,
        total_amount: limitedValue
      });
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= 50) {
      setFormData({ ...formData, notes: text });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Remove form.checkValidity() check and use only our custom validation
    const isValid = [
      validateField('tenant', selectedTenant),
      validateField('property', selectedProperty),
      validateField('bill', selectedBill),
      validateField('amount', formData.total_amount),
      validateField('paymentMode', formData.payment_mode),
      validateField('paymentTo', formData.payment_to),
      validateField('paymentDate', formData.payment_date)
    ].every(Boolean);

    if (!isValid) return;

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

  // Add handler to prevent scroll propagation
  const handleModalWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="modal" onClick={onClose}>
      <div 
        className="payment-form"
        onClick={(e) => e.stopPropagation()}
        onWheel={handleModalWheel}
      >
        <div className="modal-header">
          <h2>Record Payment</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} noValidate> {/* Add noValidate here */}
          <div className="form-group">
            <label>Tenant *</label>
            <select
              value={selectedTenant}
              onChange={(e) => {
                validateField('tenant', e.target.value);
                const tenant = tenants.find(t => t.id === e.target.value);
                setSelectedTenant(e.target.value);
                if (tenant) {
                  setSelectedProperty(tenant.property_id);
                  setSelectedBill('');
                } else {
                  // Reset form data when no tenant is selected
                  setSelectedProperty('');
                  setSelectedBill('');
                  setFormData(prev => ({
                    ...prev,
                    total_amount: 0
                  }));
                }
              }}
              // Remove required attribute
            >
              <option value="">Select Tenant</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.full_name}
                </option>
              ))}
            </select>
            {validationMessages.tenant && (
              <span className="validation-message">{validationMessages.tenant}</span>
            )}
          </div>

          <div className="form-group">
            <label>Property *</label>
            <select
              value={selectedProperty}
              onChange={(e) => {
                validateField('property', e.target.value);
                setSelectedProperty(e.target.value);
              }}
              disabled={!formEnabled}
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
            {validationMessages.property && (
              <span className="validation-message">{validationMessages.property}</span>
            )}
          </div>

          <div className="form-group">
            <label>Bill *</label>
            <select
              value={selectedBill}
              onChange={(e) => {
                validateField('bill', e.target.value);
                const bill = pendingBills.find(b => b.id === e.target.value);
                setSelectedBill(e.target.value);
                setFormData(prev => ({
                  ...prev,
                  total_amount: bill?.amount || 0
                }));
              }}
              disabled={!formEnabled}
            >
              <option value="">Select Bill</option>
              {pendingBills.map((bill) => (
                <option key={bill.id} value={bill.id}>
                  {bill.month} - ₹{bill.amount}
                </option>
              ))}
            </select>
            {validationMessages.bill && (
              <span className="validation-message">{validationMessages.bill}</span>
            )}
          </div>

          <div className="form-group">
            <label>Amount *</label>
            <input
              type="text"
              value={formData.total_amount}
              onChange={handleAmountChange}
              placeholder="Enter amount"
              maxLength={7} // To prevent typing more than 7 digits
              disabled={!formEnabled}
            />
            {formEnabled && maxAllowedAmount > 0 && (
              <span className="form-hint">
                Maximum allowed: ₹{maxAllowedAmount.toLocaleString()}
              </span>
            )}
            {validationMessages.amount && (
              <span className="validation-message">{validationMessages.amount}</span>
            )}
          </div>

          <div className="form-group">
            <label>Payment Mode</label>
            <select
              value={formData.payment_mode}
              onChange={(e) => {
                validateField('paymentMode', e.target.value);
                setFormData({
                  ...formData,
                  payment_mode: e.target.value as any
                });
              }}
              disabled={!formEnabled}
            >
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="Other">Other</option>
            </select>
            {validationMessages.paymentMode && (
              <span className="validation-message">{validationMessages.paymentMode}</span>
            )}
          </div>

          <div className="form-group">
            <label>Collected By</label>
            <select
              value={formData.payment_to}
              onChange={(e) => {
                validateField('paymentTo', e.target.value);
                setFormData({
                  ...formData,
                  payment_to: e.target.value as any
                });
              }}
              disabled={!formEnabled}
            >
              <option value="Ahamad">Ahamad</option>
              <option value="Rehan">Rehan</option>
              <option value="Irfan">Irfan</option>
              <option value="Salman">Salman</option>
              <option value="Asad">Asad</option>
              <option value="Other">Other</option>
            </select>
            {validationMessages.paymentTo && (
              <span className="validation-message">{validationMessages.paymentTo}</span>
            )}
          </div>

          <div className="form-group">
            <label>Payment Date *</label>
            <input
              type="date"
              value={formData.payment_date}
              onChange={(e) => {
                // Validate year is not more than 4 digits
                const date = new Date(e.target.value);
                const year = date.getFullYear();
                if (year > 9999) {
                  return; // Don't update if year is more than 4 digits
                }
                validateField('paymentDate', e.target.value);
                setFormData({
                  ...formData,
                  payment_date: e.target.value
                });
              }}
              max="9999-12-31" // Add max date attribute
              disabled={!formEnabled}
            />
            {validationMessages.paymentDate && (
              <span className="validation-message">{validationMessages.paymentDate}</span>
            )}
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={handleNotesChange}
              disabled={!formEnabled}
            />
            <span className="form-hint">
              {`${formData.notes.length} of 50 characters`}
            </span>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading || !formEnabled}
            >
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
