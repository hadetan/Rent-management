import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface RentData {
  collected: Record<string, number>;
  pending: Record<string, number>;
}

interface RentCollectionProps {
  data: RentData;
}

const RentCollection: React.FC<RentCollectionProps> = ({ data }) => {
  const [showCollected, setShowCollected] = useState(true);
  const [showPending, setShowPending] = useState(true);

  const months = [...new Set([...Object.keys(data.collected), ...Object.keys(data.pending)])];
  
  const chartData = {
    labels: months,
    datasets: [
      ...(showCollected ? [{
        label: 'Collected',
        data: months.map(month => data.collected[month] || 0),
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgb(75, 192, 192)',
        borderWidth: 1,
      }] : []),
      ...(showPending ? [{
        label: 'Pending',
        data: months.map(month => data.pending[month] || 0),
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1,
      }] : [])
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Monthly Rent Collection',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Amount (₹)',
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default RentCollection;
