import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase.ts';
import { Tenant } from '../types/tenant.ts';
import { formatCurrency, getOrdinalSuffix } from '../utils/formatters.ts';
import DocumentUpload from '../components/tenants/DocumentUpload.tsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import '../styles/TenantDetails.css';

const TenantDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTenantDetails();
  }, [id]);

  const fetchTenantDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          *,
          property:properties(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setTenant(data);
    } catch (err) {
      setError('Failed to load tenant details');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!tenant) return <ErrorMessage message="Tenant not found" />;

  return (
    <div className="tenant-details-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>{tenant.full_name}</h1>
      </div>

      <div className="details-grid">
        <div className="detail-card">
          <h3>Personal Information</h3>
          <div className="detail-content">
            <p><strong>Phone:</strong> {tenant.phone}</p>
            <p><strong>Email:</strong> {tenant.email || 'N/A'}</p>
            <p><strong>Emergency Contact:</strong> {tenant.emergency_contact || 'N/A'}</p>
            <p><strong>Aadhar No:</strong> {tenant.aadhar_no}</p>
            <p><strong>PAN No:</strong> {tenant.pan_no || 'N/A'}</p>
          </div>
        </div>

        <div className="detail-card">
          <h3>Lease Information</h3>
          <div className="detail-content">
            <p><strong>Property:</strong> {tenant.property?.name}</p>
            <p><strong>Monthly Rent:</strong> {formatCurrency(tenant.monthly_rent)}</p>
            <p><strong>Security Deposit:</strong> {formatCurrency(tenant.security_deposit)}</p>
            <p><strong>Start Date:</strong> {new Date(tenant.start_date).toLocaleDateString()}</p>
            <p><strong>End Date:</strong> {tenant.end_date ? new Date(tenant.end_date).toLocaleDateString() : 'N/A'}</p>
            <p><strong>Payment Due Date:</strong> {getOrdinalSuffix(tenant.payment_due_date)} of every month</p>
          </div>
        </div>

        <div className="detail-card documents-section">
          <h3>Documents</h3>
          <DocumentUpload tenantId={tenant.id} />
        </div>

        {tenant.notes && (
          <div className="detail-card">
            <h3>Notes</h3>
            <div className="detail-content">
              <p>{tenant.notes}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantDetails;
