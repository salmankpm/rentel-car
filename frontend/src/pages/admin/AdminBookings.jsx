import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Car,
  User,
  CreditCard,
  Eye,
  SlidersHorizontal,
  X,
  FileText,
} from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AdminBookings = () => {
  const { success, error } = useToast();

  const [bookings, setBookings] = useState([]);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Detailed Booking Modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getAllBookings({
        status: statusFilter,
        paymentStatus: paymentFilter,
        search,
        page: currentPage,
        limit: 15,
      });
      setBookings(res.bookings || []);
      setTotalBookings(res.totalBookings || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      error(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, paymentFilter, currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBookings();
  };

  const handleUpdateStatus = async (bookingId, newStatus, newPaymentStatus = null) => {
    try {
      setIsUpdatingStatus(true);
      const payload = {};
      if (newStatus) payload.bookingStatus = newStatus;
      if (newPaymentStatus) payload.paymentStatus = newPaymentStatus;

      const res = await bookingService.updateBookingStatus(bookingId, payload);
      success(`Booking status updated to ${newStatus || newPaymentStatus}`);

      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? res.booking : b))
      );

      if (selectedBooking && selectedBooking._id === bookingId) {
        setSelectedBooking(res.booking);
      }
    } catch (err) {
      error(err.message || 'Failed to update booking');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="badge badge-confirmed">Confirmed</span>;
      case 'Completed':
        return <span className="badge badge-completed">Completed</span>;
      case 'Pending':
        return <span className="badge badge-pending">Pending</span>;
      case 'Cancelled':
        return <span className="badge badge-cancelled">Cancelled</span>;
      case 'Rejected':
        return <span className="badge badge-unavailable">Rejected</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'Paid':
        return <span className="badge badge-available">Paid</span>;
      case 'Failed':
        return <span className="badge badge-unavailable">Failed</span>;
      default:
        return <span className="badge badge-pending">Pending</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Operations & Reservations
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
          Customer Bookings ({totalBookings})
        </h1>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '16px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '260px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '36px', paddingBottom: '8px', paddingTop: '8px' }}
              placeholder="Search customer name, phone, email, hub..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-sm">
            Search
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '8px 12px' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Reservation Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', padding: '8px 12px' }}
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Payment Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <LoadingSpinner text="Fetching reservations from database..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No booking records found"
          description="Customer reservations will appear here in real-time."
        />
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Rental Dates</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const car = b.car || {};
                const customerName = b.customerName || b.user?.name || 'Customer';

                return (
                  <tr key={b._id}>
                    <td>
                      <strong style={{ color: '#f59e0b', fontSize: '0.85rem' }}>
                        #{b._id.slice(-6).toUpperCase()}
                      </strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                        {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    <td>
                      <strong style={{ color: '#ffffff', fontSize: '0.9rem' }}>{customerName}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>
                        {b.customerPhone || b.user?.phone}
                      </span>
                    </td>

                    <td>
                      <strong style={{ color: '#ffffff', fontSize: '0.9rem' }}>
                        {car.brand} {car.name}
                      </strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>
                        {car.year} • ₹{b.pricePerDay?.toLocaleString()}/d
                      </span>
                    </td>

                    <td>
                      <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>
                        {new Date(b.pickupDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                        ({b.totalDays} {b.totalDays === 1 ? 'day' : 'days'})
                      </span>
                    </td>

                    <td>
                      <strong style={{ color: '#f59e0b', fontSize: '1rem', fontFamily: 'Outfit, sans-serif' }}>
                        ₹{b.totalAmount?.toLocaleString()}
                      </strong>
                    </td>

                    <td>{getStatusBadge(b.bookingStatus)}</td>

                    <td>{getPaymentBadge(b.paymentStatus)}</td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => setSelectedBooking(b)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(245, 158, 11, 0.15)',
                            color: '#f59e0b',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                          title="Manage Booking Details"
                        >
                          <Eye size={14} /> Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`btn ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              style={{ minWidth: '38px' }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Detailed Booking Management Modal */}
      {selectedBooking && (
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
          onClick={() => setSelectedBooking(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              backgroundColor: '#0f172a',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '20px',
              padding: '30px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.9)',
              maxHeight: '90vh',
              overflowY: 'auto',
              animation: 'fadeIn 0.25s ease',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase' }}>
                  Reservation ID: #{selectedBooking._id}
                </span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  Manage Booking
                </h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Summary details */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                backgroundColor: 'rgba(20,30,51,0.6)',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '24px',
              }}
            >
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Customer Details</p>
                <strong style={{ color: '#ffffff', fontSize: '1rem', display: 'block' }}>
                  {selectedBooking.customerName || selectedBooking.user?.name}
                </strong>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{selectedBooking.customerPhone || selectedBooking.user?.phone}</p>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{selectedBooking.customerEmail || selectedBooking.user?.email}</p>
              </div>

              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Vehicle Selected</p>
                <strong style={{ color: '#ffffff', fontSize: '1rem', display: 'block' }}>
                  {selectedBooking.car?.brand} {selectedBooking.car?.name} ({selectedBooking.car?.year})
                </strong>
                <p style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: 700 }}>
                  ₹{selectedBooking.totalAmount?.toLocaleString()} ({selectedBooking.totalDays} Days)
                </p>
              </div>
            </div>

            <div style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.8)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Pickup Hub & Date</span>
                <p style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.9rem' }}>
                  {new Date(selectedBooking.pickupDate).toLocaleDateString()}
                </p>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{selectedBooking.pickupLocation}</p>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.8)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Dropoff Hub & Date</span>
                <p style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.9rem' }}>
                  {new Date(selectedBooking.returnDate).toLocaleDateString()}
                </p>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{selectedBooking.dropoffLocation}</p>
              </div>
            </div>

            {selectedBooking.notes && (
              <div style={{ marginBottom: '24px', padding: '12px', backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 }}>Customer Notes:</span>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginTop: '2px' }}>{selectedBooking.notes}</p>
              </div>
            )}

            {/* Quick Status Control Actions */}
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
              Update Booking Status
            </h4>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, 'Confirmed')}
                disabled={isUpdatingStatus || selectedBooking.bookingStatus === 'Confirmed'}
                className="btn btn-sm"
                style={{ backgroundColor: 'rgba(59,130,246,0.2)', color: '#60a5fa', border: '1px solid #3b82f6' }}
              >
                Confirm Booking
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, 'Completed')}
                disabled={isUpdatingStatus || selectedBooking.bookingStatus === 'Completed'}
                className="btn btn-sm"
                style={{ backgroundColor: 'rgba(16,185,129,0.2)', color: '#34d399', border: '1px solid #10b981' }}
              >
                Mark as Completed
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, 'Rejected')}
                disabled={isUpdatingStatus || selectedBooking.bookingStatus === 'Rejected'}
                className="btn btn-sm"
                style={{ backgroundColor: 'rgba(107,114,128,0.2)', color: '#9ca3af', border: '1px solid #6b7280' }}
              >
                Reject Booking
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, 'Cancelled')}
                disabled={isUpdatingStatus || selectedBooking.bookingStatus === 'Cancelled'}
                className="btn btn-sm btn-danger"
              >
                Cancel Booking
              </button>
            </div>

            {/* Payment Status Control */}
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
              Update Payment Status
            </h4>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, null, 'Paid')}
                disabled={isUpdatingStatus || selectedBooking.paymentStatus === 'Paid'}
                className="btn btn-sm btn-success"
              >
                Mark as Paid (₹{selectedBooking.totalAmount?.toLocaleString()})
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, null, 'Pending')}
                disabled={isUpdatingStatus || selectedBooking.paymentStatus === 'Pending'}
                className="btn btn-sm btn-secondary"
              >
                Set Payment Pending
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedBooking._id, null, 'Failed')}
                disabled={isUpdatingStatus || selectedBooking.paymentStatus === 'Failed'}
                className="btn btn-sm btn-danger"
              >
                Set Payment Failed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
