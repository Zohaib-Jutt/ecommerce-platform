import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../../lib/api';
import { formatDate, rupees } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { PageHeader, Spinner, StatusBadge } from '../../components/admin/ui';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend);

function StatCard({ icon, label, value, iconClass = '', iconStyle }) {
  return (
    <div className="col-sm-6 col-md-3">
      <div className="card card-stats card-round">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-icon">
              <div className={`icon-big text-center bubble-shadow-small ${iconClass}`} style={iconStyle}>
                <i className={icon} />
              </div>
            </div>
            <div className="col col-stats ms-3 ms-sm-0">
              <div className="numbers">
                <p className="card-category">{label}</p>
                <h4 className="card-title">{value}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const BAR_COLORS = [
  [255, 99, 132],
  [54, 162, 235],
  [255, 206, 86],
  [75, 192, 192],
  [153, 102, 255],
  [255, 159, 64],
];

export default function Dashboard() {
  const [d, setD] = useState(null);
  const notify = useNotify();

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setD(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  if (!d) return <Spinner />;

  const salesData = {
    labels: d.monthLabels,
    datasets: [
      {
        label: 'Revenue (Rs)',
        data: d.monthlySales,
        borderColor: '#2d88ff',
        backgroundColor: (ctx) => {
          const { chart } = ctx;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return 'rgba(45, 136, 255, 0.15)';
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(45, 136, 255, 0.3)');
          g.addColorStop(1, 'rgba(45, 136, 255, 0.0)');
          return g;
        },
        borderWidth: 3,
        pointBackgroundColor: '#2d88ff',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4,
        fill: true,
      },
    ],
  };
  const salesOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        padding: 12,
        callbacks: { label: (c) => `Rs ${c.parsed.y.toLocaleString()}` },
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { callback: (v) => `Rs ${v.toLocaleString()}` } },
      x: { grid: { display: false } },
    },
  };

  const statusData = {
    labels: ['Pending', 'Processing', 'Completed', 'Cancelled'],
    datasets: [
      {
        data: [d.pendingOrders, d.processingOrders, d.completedOrders, d.cancelledOrders],
        backgroundColor: ['#ffc107', '#17a2b8', '#28a745', '#dc3545'],
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 10,
      },
    ],
  };
  const statusOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: { legend: { position: 'bottom', labels: { padding: 15, usePointStyle: true, pointStyle: 'circle', font: { size: 12 } } } },
  };

  const ordersData = {
    labels: d.monthLabels,
    datasets: [
      {
        label: 'Orders',
        data: d.monthlyOrders,
        backgroundColor: BAR_COLORS.map((c) => `rgba(${c.join(',')}, 0.7)`),
        borderColor: BAR_COLORS.map((c) => `rgba(${c.join(',')}, 1)`),
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };
  const ordersOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1, precision: 0 } }, x: { grid: { display: false } } },
  };

  return (
    <>
      <PageHeader title="Dashboard" crumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]} />
      <div className="page-category">
        <div className="row">
          <StatCard icon="fas fa-box-open" label="Total Products" value={d.totalProducts} iconClass="icon-primary" />
          <StatCard icon="fas fa-user-check" label="Subscribers" value={d.subscriberCount} iconClass="icon-info" />
          <StatCard icon="fas fa-envelope" label="New Messages" value={d.newMessages} iconClass="icon-warning" />
          <StatCard icon="fas fa-money-bill-wave" label="Total Sales" value={rupees(d.totalSales)} iconClass="icon-success" />
        </div>
        <div className="row">
          <StatCard icon="fas fa-clock" label="Pending Orders" value={d.pendingOrders} iconStyle={{ background: '#fff3cd', color: '#856404' }} />
          <StatCard icon="fas fa-spinner" label="Processing" value={d.processingOrders} iconStyle={{ background: '#cce5ff', color: '#004085' }} />
          <StatCard icon="fas fa-check-circle" label="Completed" value={d.completedOrders} iconStyle={{ background: '#d4edda', color: '#155724' }} />
          <StatCard icon="fas fa-times-circle" label="Cancelled" value={d.cancelledOrders} iconStyle={{ background: '#f8d7da', color: '#721c24' }} />
        </div>

        <div className="row">
          <div className="col-md-8">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-head-row">
                  <div className="card-title">Sales Overview</div>
                </div>
                <p className="card-category" style={{ marginTop: 5 }}>
                  Monthly revenue for the last 6 months
                </p>
              </div>
              <div className="card-body">
                <div className="chart-container" style={{ height: 350 }}>
                  <Line data={salesData} options={salesOptions} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-title">Order Status</div>
                <p className="card-category" style={{ marginTop: 5 }}>
                  Current distribution
                </p>
              </div>
              <div className="card-body">
                <div className="chart-container" style={{ height: 350 }}>
                  <Doughnut data={statusData} options={statusOptions} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-5">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-title">Orders Trend</div>
                <p className="card-category" style={{ marginTop: 5 }}>
                  Orders placed per month
                </p>
              </div>
              <div className="card-body">
                <div className="chart-container" style={{ height: 300 }}>
                  <Bar data={ordersData} options={ordersOptions} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-7">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-head-row d-flex justify-content-between align-items-center">
                  <h4 className="card-title mb-0">Recent Orders</h4>
                  <Link to="/admin/orders" className="btn btn-sm btn-primary ms-auto">
                    View All
                  </Link>
                </div>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table align-items-center mb-0">
                    <thead className="thead-light">
                      <tr>
                        <th scope="col">Order #</th>
                        <th scope="col">Customer</th>
                        <th scope="col">Total</th>
                        <th scope="col">Status</th>
                        <th scope="col">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.recentOrders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center">
                            No orders yet.
                          </td>
                        </tr>
                      ) : (
                        d.recentOrders.map((o) => (
                          <tr key={o.id}>
                            <td>
                              <Link to={`/admin/orders/${o.id}`}>
                                <strong>{o.orderNumber}</strong>
                              </Link>
                            </td>
                            <td>
                              {o.firstName} {o.lastName}
                            </td>
                            <td>{rupees(o.total)}</td>
                            <td>
                              <StatusBadge status={o.orderStatus} />
                            </td>
                            <td>{formatDate(o.createdAt)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-6">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-head-row d-flex justify-content-between align-items-center">
                  <h4 className="card-title mb-0">Recent Subscribers</h4>
                  <Link to="/admin/subscribers" className="btn btn-sm btn-info ms-auto">
                    View All
                  </Link>
                </div>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table align-items-center mb-0">
                    <thead className="thead-light">
                      <tr>
                        <th scope="col">Email</th>
                        <th scope="col">Subscribed At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.recentSubscribers.length === 0 ? (
                        <tr>
                          <td colSpan={2} className="text-center">
                            No subscribers yet.
                          </td>
                        </tr>
                      ) : (
                        d.recentSubscribers.map((s) => (
                          <tr key={s.id}>
                            <td>{s.email}</td>
                            <td>{formatDate(s.createdAt, true)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card card-round">
              <div className="card-header">
                <div className="card-title">Quick Links</div>
              </div>
              <div className="card-body">
                <div className="row">
                  {[
                    ['/admin/products/create', 'btn-primary', 'fa-plus-circle', 'Add Product'],
                    ['/admin/categories/create', 'btn-info', 'fa-folder-plus', 'Add Category'],
                    ['/admin/orders', 'btn-warning', 'fa-shopping-cart', 'View Orders'],
                    ['/admin/contacts', 'btn-success', 'fa-envelope', 'Messages'],
                  ].map(([to, cls, icon, label]) => (
                    <div className="col-6 mb-3" key={to}>
                      <Link to={to} className={`btn ${cls} btn-block w-100`} style={{ padding: 20, fontSize: 14 }}>
                        <i className={`fas ${icon} me-2`} /> {label}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
