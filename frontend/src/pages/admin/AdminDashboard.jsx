import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Users,
  CalendarCheck,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  FolderTree,
  Star,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import DashboardStatCard from '../../components/admin/DashboardStatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { getImageUrl } from '../../services/api';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getDashboardStats();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Computing real-time analytics from MongoDB..." />;
  }

  const stats = data || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Live MongoDB Intelligence
          </span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
            Executive Dashboard
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/admin/add-car" className="btn btn-primary btn-sm">
            <Car size={16} /> Add New Car
          </Link>
          <Link to="/admin/categories" className="btn btn-secondary btn-sm">
            <FolderTree size={16} /> Add Category
          </Link>
        </div>
      </div>

      {/* Row 1: Primary Metrics Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
        }}
      >
        <DashboardStatCard
          title="Total Cars in Fleet"
          value={stats.totalCars || 0}
          subtitle={`${stats.availableCars || 0} available right now`}
          icon={Car}
          color="#f59e0b"
          badgeText="Real-time"
        />

        <DashboardStatCard
          title="Total Revenue"
          value={`₹${(stats.totalRevenue || 0).toLocaleString()}`}
          subtitle="Paid & completed rentals"
          icon={TrendingUp}
          color="#10b981"
          badgeText="Gross Sales"
          badgeType="success"
        />

        <DashboardStatCard
          title="Total Bookings"
          value={stats.totalBookings || 0}
          subtitle={`${stats.pendingBookings || 0} awaiting review`}
          icon={CalendarCheck}
          color="#3b82f6"
          badgeText={stats.pendingBookings > 0 ? `${stats.pendingBookings} Pending` : 'Up to date'}
          badgeType={stats.pendingBookings > 0 ? 'warning' : 'success'}
        />

        <DashboardStatCard
          title="Registered Clients"
          value={stats.totalUsers || 0}
          subtitle="Customer accounts"
          icon={Users}
          color="#a855f7"
        />
      </div>

      {/* Row 2: Secondary Booking Breakdown Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
        }}
      >
        <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #f59e0b' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Pending Bookings</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>
            {stats.pendingBookings || 0}
          </h3>
        </div>

        <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #3b82f6' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Confirmed Bookings</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#60a5fa', marginTop: '4px' }}>
            {stats.confirmedBookings || 0}
          </h3>
        </div>

        <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #10b981' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Completed Trips</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
            {stats.completedBookings || 0}
          </h3>
        </div>

        <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #ef4444' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Cancelled Bookings</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f87171', marginTop: '4px' }}>
            {stats.cancelledBookings || 0}
          </h3>
        </div>
      </div>

      {/* Row 3: Visual Charts (Monthly Trends & Status Breakdown) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Monthly Booking & Revenue Bar Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
            Monthly Rental Growth
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '20px' }}>
            Booking volume by month from MongoDB aggregation
          </p>

          {stats.monthlyData && stats.monthlyData.length > 0 ? (
            <div style={{ width: '100%', height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff' }}
                  />
                  <Bar dataKey="bookings" name="Bookings" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Chart will populate as bookings are recorded in MongoDB.
              </p>
            </div>
          )}
        </div>

        {/* Booking Status Pie Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
            Reservation Status Distribution
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '20px' }}>
            Current pipeline breakdown
          </p>

          {stats.statusDistribution && stats.statusDistribution.length > 0 ? (
            <div style={{ width: '100%', height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                    paddingAngle={4}
                  >
                    {stats.statusDistribution.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic' }}>
                No active booking statuses to display yet.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Most Rented Cars & Recent Bookings */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Most Rented Cars */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>
              Most Rented Vehicles
            </h3>
            <Link to="/admin/cars" style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
              All Cars <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>

          {stats.mostRentedCars && stats.mostRentedCars.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.mostRentedCars.map((item, idx) => (
                <div
                  key={item._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(15,23,42,0.6)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: idx === 0 ? '#f59e0b' : 'rgba(255,255,255,0.1)',
                        color: idx === 0 ? '#000000' : '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
                        {item.brand} {item.name}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        ₹{item.pricePerDay?.toLocaleString()} / day
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ color: '#f59e0b', fontSize: '0.95rem' }}>
                      {item.totalBookings} {item.totalBookings === 1 ? 'Trip' : 'Trips'}
                    </strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#10b981' }}>
                      ₹{item.totalRevenue?.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Car}
              title="No rentals recorded yet"
              description="Top performing vehicles will appear here as bookings are placed."
            />
          )}
        </div>

        {/* Recent 5 Bookings */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>
              Recent Bookings
            </h3>
            <Link to="/admin/bookings" style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
              View All <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>

          {stats.recentBookings && stats.recentBookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.recentBookings.map((b) => (
                <div
                  key={b._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(15,23,42,0.6)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
                      {b.customerName || b.user?.name || 'Customer'}
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {b.car?.brand} {b.car?.name} • {b.totalDays} Days
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ color: '#f59e0b', fontSize: '0.95rem' }}>
                      ₹{b.totalAmount?.toLocaleString()}
                    </strong>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: b.bookingStatus === 'Confirmed' ? '#60a5fa' :
                               b.bookingStatus === 'Completed' ? '#34d399' :
                               b.bookingStatus === 'Pending' ? '#fbbf24' : '#f87171',
                      }}
                    >
                      {b.bookingStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CalendarCheck}
              title="No bookings placed yet"
              description="New booking reservations will appear here in real time."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
