import React, { useState, useEffect } from 'react';
import { Users, Search, UserCheck, UserX, Eye, Calendar, X } from 'lucide-react';
import { userService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AdminUsers = () => {
  const { success, error } = useToast();

  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // User details modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [loadingUserDetails, setLoadingUserDetails] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAllUsers({ search, page: currentPage, limit: 15 });
      setUsers(res.users || []);
      setTotalUsers(res.totalUsers || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      error(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchUsers();
  };

  const handleToggleStatus = async (user) => {
    try {
      const res = await userService.toggleUserStatus(user._id);
      success(res.message);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, isActive: res.user.isActive } : u))
      );
    } catch (err) {
      error(err.message || 'Failed to toggle status');
    }
  };

  const handleViewUser = async (user) => {
    setSelectedUser(user);
    try {
      setLoadingUserDetails(true);
      const res = await userService.getUserById(user._id);
      setUserBookings(res.bookings || []);
    } catch (err) {
      error('Failed to load user booking history');
    } finally {
      setLoadingUserDetails(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Registered Customers
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
          User Accounts ({totalUsers})
        </h1>
      </div>

      {/* Search Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '36px', paddingBottom: '8px', paddingTop: '8px' }}
              placeholder="Search user name, email, phone number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-sm">
            Search
          </button>
        </form>
      </div>

      {/* Users Table */}
      {loading ? (
        <LoadingSpinner text="Fetching registered accounts..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No registered users yet"
          description="Customer accounts will appear here as users sign up on the platform."
        />
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact Info</th>
                <th>Total Bookings</th>
                <th>Total Spent</th>
                <th>Joined Date</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          backgroundColor: '#f59e0b',
                          color: '#000000',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                        }}
                      >
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{u.name}</strong>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                          ID: #{u._id.slice(-6).toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span style={{ color: '#cbd5e1', fontSize: '0.88rem' }}>{u.email}</span>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8' }}>
                      {u.phone}
                    </span>
                  </td>

                  <td>
                    <span style={{ fontWeight: 600, color: '#ffffff' }}>
                      {u.totalBookings || 0}
                    </span>
                  </td>

                  <td>
                    <strong style={{ color: '#10b981', fontSize: '0.95rem' }}>
                      ₹{(u.totalSpent || 0).toLocaleString()}
                    </strong>
                  </td>

                  <td>
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </span>
                  </td>

                  <td>
                    <span className={`badge ${u.isActive ? 'badge-available' : 'badge-unavailable'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>

                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleViewUser(u)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      >
                        <Eye size={14} /> History
                      </button>

                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`btn ${u.isActive ? 'btn-danger' : 'btn-success'} btn-sm`}
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* User History Modal */}
      {selectedUser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setSelectedUser(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '650px',
              backgroundColor: '#0f172a',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '20px',
              padding: '30px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.9)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase' }}>
                  Client Profile
                </span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {selectedUser.name}'s Rental History
                </h3>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {loadingUserDetails ? (
              <LoadingSpinner text="Fetching booking history..." />
            ) : userBookings.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center', padding: '30px 0' }}>
                This user has not placed any car reservations yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {userBookings.map((b) => (
                  <div
                    key={b._id}
                    style={{
                      padding: '14px 18px',
                      backgroundColor: 'rgba(20,30,51,0.6)',
                      borderRadius: '10px',
                      border: '1px solid rgba(255,255,255,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>
                        {b.car?.brand} {b.car?.name}
                      </strong>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: '#f59e0b', display: 'block' }}>
                        ₹{b.totalAmount?.toLocaleString()}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{b.bookingStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
