import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Car,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Star,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { useToast } from '../context/ToastContext';
import { getImageUrl } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmationModal from '../components/common/ConfirmationModal';
import ReviewModal from '../components/cars/ReviewModal';

const MyBookings = () => {
  const { success, error } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');

  // Cancel modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedCarForReview, setSelectedCarForReview] = useState(null);
  const [selectedBookingIdForReview, setSelectedBookingIdForReview] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getMyBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      error(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelClick = (booking) => {
    setSelectedBookingForCancel(booking);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBookingForCancel) return;
    try {
      setIsCancelling(true);
      await bookingService.cancelBooking(selectedBookingForCancel._id);
      success('Booking reservation has been cancelled.');
      setCancelModalOpen(false);
      fetchBookings();
    } catch (err) {
      error(err.message || 'Failed to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReviewClick = (booking) => {
    setSelectedCarForReview(booking.car);
    setSelectedBookingIdForReview(booking._id);
    setReviewModalOpen(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="badge badge-confirmed">Confirmed</span>;
      case 'Completed':
        return <span className="badge badge-completed">Completed</span>;
      case 'Pending':
        return <span className="badge badge-pending">Pending Review</span>;
      case 'Cancelled':
        return <span className="badge badge-cancelled">Cancelled</span>;
      case 'Rejected':
        return <span className="badge badge-unavailable">Rejected</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'All') return true;
    return b.bookingStatus === activeTab;
  });

  return (
    <div style={{ minHeight: '85vh', padding: '40px 0 80px', backgroundColor: '#090d16' }}>
      <div className="container">
        {/* Header Title */}
        <div style={{ marginBottom: '32px' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Rental History
          </span>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#ffffff', marginTop: '4px' }}>
            My Car Bookings
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Track your upcoming trips, reservation statuses, and completed rental receipts.
          </p>
        </div>

        {/* Filter Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '8px',
            marginBottom: '32px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((tab) => {
            const count = tab === 'All' ? bookings.length : bookings.filter((b) => b.bookingStatus === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px 10px 0 0',
                  border: 'none',
                  background: activeTab === tab ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                  borderBottom: activeTab === tab ? '2px solid #f59e0b' : '2px solid transparent',
                  color: activeTab === tab ? '#f59e0b' : '#94a3b8',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{tab}</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    backgroundColor: activeTab === tab ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)',
                    color: activeTab === tab ? '#000000' : '#94a3b8',
                    fontWeight: 700,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Booking List */}
        {loading ? (
          <LoadingSpinner text="Fetching your booking history..." />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title={activeTab === 'All' ? 'No bookings placed yet' : `No ${activeTab.toLowerCase()} bookings found`}
            description="Explore our premium vehicle fleet and reserve your first ride today."
            actionText="Browse Available Cars"
            actionLink="/cars"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {filteredBookings.map((b) => {
              const car = b.car || {};
              const carImg = car.images?.[0] ? getImageUrl(car.images[0]) : null;

              return (
                <div
                  key={b._id}
                  className="glass-card"
                  style={{
                    padding: '24px',
                    display: 'grid',
                    gridTemplateColumns: '1fr',
                    gap: '24px',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                      gap: '24px',
                      alignItems: 'center',
                    }}
                  >
                    {/* Car Image + Name */}
                    <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
                      <div
                        style={{
                          width: '120px',
                          height: '80px',
                          borderRadius: '12px',
                          backgroundColor: '#0a0e17',
                          overflow: 'hidden',
                          flexShrink: 0,
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        {carImg ? (
                          <img
                            src={carImg}
                            alt={car.name || 'Car'}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                            <Car size={24} color="#64748b" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          {getStatusBadge(b.bookingStatus)}
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            ID: #{b._id.slice(-6).toUpperCase()}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                          {car.brand} {car.name} ({car.year})
                        </h3>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                          Booked on: {new Date(b.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Dates and Duration */}
                    <div
                      style={{
                        padding: '12px 16px',
                        backgroundColor: 'rgba(15, 23, 42, 0.6)',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Pickup</span>
                        <strong style={{ color: '#ffffff', fontSize: '0.88rem' }}>
                          {new Date(b.pickupDate).toLocaleDateString()}
                        </strong>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {b.pickupLocation}
                        </p>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Return</span>
                        <strong style={{ color: '#ffffff', fontSize: '0.88rem' }}>
                          {new Date(b.returnDate).toLocaleDateString()}
                        </strong>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {b.dropoffLocation}
                        </p>
                      </div>
                    </div>

                    {/* Amount & Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>
                          Total Amount ({b.totalDays} {b.totalDays === 1 ? 'day' : 'days'})
                        </span>
                        <span style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
                          ₹{b.totalAmount?.toLocaleString()}
                        </span>
                        <span style={{ fontSize: '0.75rem', display: 'block', color: b.paymentStatus === 'Paid' ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
                          Payment: {b.paymentStatus}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {car._id && (
                          <Link to={`/cars/${car._id}`} className="btn btn-secondary btn-sm" title="View Car Details">
                            View Car
                          </Link>
                        )}

                        {/* Leave review if completed */}
                        {b.bookingStatus === 'Completed' && (
                          <button
                            onClick={() => handleReviewClick(b)}
                            className="btn btn-primary btn-sm"
                          >
                            <Star size={14} /> Review
                          </button>
                        )}

                        {/* Cancel option if Pending or Confirmed */}
                        {(b.bookingStatus === 'Pending' || b.bookingStatus === 'Confirmed') && (
                          <button
                            onClick={() => handleCancelClick(b)}
                            className="btn btn-danger btn-sm"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <ConfirmationModal
        isOpen={cancelModalOpen}
        title="Cancel Reservation"
        message={`Are you sure you want to cancel your reservation for ${selectedBookingForCancel?.car?.brand || 'this car'} ${selectedBookingForCancel?.car?.name || ''}?`}
        confirmText="Yes, Cancel Booking"
        isDanger
        isLoading={isCancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />

      {/* Review Modal */}
      {reviewModalOpen && (
        <ReviewModal
          car={selectedCarForReview}
          bookingId={selectedBookingIdForReview}
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          onSuccess={() => fetchBookings()}
        />
      )}
    </div>
  );
};

export default MyBookings;
