import React, { useState } from 'react';
import TenantList from '../components/tenants/TenantList.tsx';
import TenantForm from '../components/tenants/TenantForm.tsx';
import { useTenants } from '../hooks/useTenants.ts';
import { Tenant } from '../types/tenant.ts';
import '../styles/Tenants.css';

const Tenants = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const { tenants, loading, error, addTenant, updateTenant, deleteTenant } = useTenants();

  const handleAddNew = () => {
    setSelectedTenant(null);
    setIsFormOpen(true);
  };

  const handleEdit = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setSelectedTenant(null);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading tenants</div>;

  return (
    <div className="tenants-page">
      <div className="tenants-header">
        <h1>Tenants</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          Add New Tenant
        </button>
      </div>

      <TenantList
        tenants={tenants}
        onEdit={handleEdit}
        onDelete={deleteTenant}
      />

      {isFormOpen && (
        <TenantForm
          tenant={selectedTenant}
          onSubmit={(data) => selectedTenant ? updateTenant(selectedTenant.id, data) : addTenant(data)}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default Tenants;
