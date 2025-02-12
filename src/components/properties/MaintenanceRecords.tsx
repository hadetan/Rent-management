import React, { useState, useEffect } from 'react';
import { MaintenanceRecord } from '../../types/maintenance.ts';
import { formatCurrency } from '../../utils/formatters.ts';
import MaintenanceForm from './MaintenanceForm.tsx';
import { useMaintenanceRecords } from '../../hooks/useMaintenanceRecords.ts';
import '../../styles/Maintenance.css';

interface MaintenanceRecordsProps {
  propertyId: string;
}

const MaintenanceRecords: React.FC<MaintenanceRecordsProps> = ({ propertyId }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MaintenanceRecord | null>(null);
  const { records, loading, error, addRecord, updateRecord, deleteRecord } = useMaintenanceRecords(propertyId);

  if (loading) return <div>Loading maintenance records...</div>;
  if (error) return <div>Error loading maintenance records</div>;

  return (
    <div className="maintenance-section">
      <div className="section-header">
        <h3>Maintenance Records</h3>
        <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
          Add Record
        </button>
      </div>

      <div className="maintenance-list">
        {records.map((record) => (
          <div key={record.id} className="maintenance-card">
            <div className="maintenance-header">
              <span className={`status ${record.status.toLowerCase()}`}>
                {record.status}
              </span>
              <span className="type">{record.maintenance_type}</span>
            </div>
            
            <div className="maintenance-details">
              <p>{record.description}</p>
              <p className="cost">Cost: {formatCurrency(record.cost)}</p>
              <p className="dates">
                {new Date(record.start_date).toLocaleDateString()}
                {record.end_date && ` - ${new Date(record.end_date).toLocaleDateString()}`}
              </p>
              {record.vendor_details && <p className="vendor">Vendor: {record.vendor_details}</p>}
            </div>

            <div className="maintenance-actions">
              <button onClick={() => setSelectedRecord(record)} className="btn-edit">
                Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Delete this maintenance record?')) {
                    deleteRecord(record.id);
                  }
                }}
                className="btn-delete"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {records.length === 0 && (
          <p className="no-records">No maintenance records found</p>
        )}
      </div>

      {(isFormOpen || selectedRecord) && (
        <MaintenanceForm
          propertyId={propertyId}
          record={selectedRecord}
          onSubmit={async (data) => {
            await (selectedRecord ? updateRecord(selectedRecord.id, data) : addRecord(data));
          }}
          onClose={() => {
            setIsFormOpen(false);
            setSelectedRecord(null);
          }}
        />
      )}
    </div>
  );
};

export default MaintenanceRecords;
