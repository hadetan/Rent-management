import React, { useState, useEffect } from 'react';
import { useDashboardStats } from '../hooks/useDashboardStats.ts';
import { metricsService } from '../services/metricsService.ts';
import StatCard from '../components/dashboard/StatCard.tsx';
import RentCollection from '../components/dashboard/RentCollection.tsx';
import PropertyStatus from '../components/dashboard/PropertyStatus.tsx';
import PaymentHistory from '../components/dashboard/PaymentHistory.tsx';
import PaymentAlerts from '../components/dashboard/PaymentAlerts.tsx';
import LeaseEndingAlerts from '../components/dashboard/LeaseEndingAlerts.tsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import { alertService } from '../services/alertService.ts';
import { Alert } from '../types/alert.ts';
import '../styles/Dashboard.css';
import '../styles/PaymentAlerts.css';
import OutstandingSettlements from '../components/dashboard/OutstandingSettlements.tsx';

const Dashboard = () => {
  const { stats, loading, error } = useDashboardStats();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetchAlerts();
    loadMetrics();
  }, []);

  const fetchAlerts = async () => {
    try {
      const alertData = await alertService.getPaymentAlerts();
      setAlerts(alertData);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const loadMetrics = async () => {
    try {
      const data = await metricsService.getDashboardMetrics();
      setMetrics(data);
    } catch (err) {
      console.error('Error loading metrics:', err);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;
  if (!stats) return <ErrorMessage message="No data available" />;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <PaymentAlerts alerts={alerts} />
      
      <div className="stats-grid">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties}
          icon="🏠"
        />
        <StatCard
          title="Occupied Properties"
          value={stats.occupiedProperties}
          icon="🔑"
        />
        <StatCard
          title="Vacant Properties"
          value={stats.vacantProperties}
          icon="📝"
        />
        <StatCard
          title="This Month's Collection"
          value={`₹${stats.monthlyCollection}`}
          icon="💰"
        />
      </div>

      <div className="metrics-grid">
        <StatCard
          title="Collection Rate"
          value={`${metrics?.collectionRate.toFixed(1)}%`}
          icon="💰"
        />
        <StatCard
          title="Property Utilization"
          value={`${metrics?.utilizationRate.toFixed(1)}%`}
          icon="🏠"
        />
        <StatCard
          title="Avg. Tenant Duration"
          value={`${metrics?.averageTenancyMonths} months`}
          icon="📅"
        />
        <StatCard
          title="Yearly Maintenance"
          value={`₹${metrics?.yearlyMaintenance.toLocaleString()}`}
          icon="🔧"
        />
      </div>

      <div className="charts-grid">
        <RentCollection data={stats.rentCollection} />
        <PropertyStatus data={stats.propertyStatus} />
      </div>

      <OutstandingSettlements />
      
      <LeaseEndingAlerts leases={stats.upcomingLeaseEndings} />
      
      <PaymentHistory data={stats.recentPayments} />
    </div>
  );
};

export default Dashboard;
