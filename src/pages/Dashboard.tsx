import React from 'react';
import { useDashboardStats } from '../hooks/useDashboardStats.ts';
import StatCard from '../components/dashboard/StatCard.tsx';
import RentCollection from '../components/dashboard/RentCollection.tsx';
import PropertyStatus from '../components/dashboard/PropertyStatus.tsx';
import PaymentHistory from '../components/dashboard/PaymentHistory.tsx';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { stats, loading, error } = useDashboardStats();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading dashboard data</div>;

  if (!stats) return <div>No data available</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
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

      <div className="charts-grid">
        <RentCollection data={stats.rentCollection} />
        <PropertyStatus data={stats.propertyStatus} />
        <PaymentHistory data={stats.recentPayments} />
      </div>
    </div>
  );
};

export default Dashboard;
