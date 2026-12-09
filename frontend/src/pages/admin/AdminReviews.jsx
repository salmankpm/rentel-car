import React, { useState, useEffect } from 'react';
import { Star, Trash2, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import { useToast } from '../../context/ToastContext';
import RatingStars from '../../components/common/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const AdminReviews = () => {
  const { success, error } = useToast();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await reviewService.getAllReviews({ status: 'all' });
      setReviews(res.reviews || []);
    } catch (err) {
      error(err.message || 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleUpdateStatus = async (reviewId, newStatus) => {
    try {
      await reviewService.updateReviewStatus(reviewId, newStatus);
      success(`Review status changed to ${newStatus}`);
      setReviews((prev) =>
        prev.map((r) => (r._id === reviewId ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      error(err.message || 'Failed to update review status');
    }
  };

  const handleDeleteClick = (review) => {
    setReviewToDelete(review);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) return;
    try {
      setIsDeleting(true);
      await reviewService.deleteReview(reviewToDelete._id);
      success('Review deleted from database.');
      setDeleteModalOpen(false);
      setReviews((prev) => prev.filter((r) => r._id !== reviewToDelete._id));
    } catch (err) {
      error(err.message || 'Failed to delete review');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Customer Feedback Moderation
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
          Reviews & Ratings ({reviews.length})
        </h1>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading client reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No customer reviews in database"
          description="Reviews submitted by clients will appear here for management and moderation."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="glass-card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <strong style={{ color: '#ffffff', fontSize: '1rem', display: 'block' }}>
                      {rev.user?.name || 'Customer'}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {rev.car ? `${rev.car.brand} ${rev.car.name}` : 'General Fleet Review'}
                    </span>
                  </div>

                  <span className={`badge ${rev.status === 'Approved' ? 'badge-available' : 'badge-unavailable'}`}>
                    {rev.status}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <RatingStars rating={rev.rating} />
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p style={{ color: '#e2e8f0', fontSize: '0.9rem', lineHeight: '1.6', fontStyle: 'italic', marginBottom: '20px' }}>
                  "{rev.comment}"
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {rev.status !== 'Approved' && (
                    <button
                      onClick={() => handleUpdateStatus(rev._id, 'Approved')}
                      className="btn btn-success btn-sm"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Approve
                    </button>
                  )}

                  {rev.status !== 'Rejected' && (
                    <button
                      onClick={() => handleUpdateStatus(rev._id, 'Rejected')}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Hide / Reject
                    </button>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteClick(rev)}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239,68,68,0.15)',
                    color: '#ef4444',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                  title="Delete Review Permanently"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        title="Delete Review"
        message="Are you sure you want to permanently delete this customer review?"
        confirmText="Yes, Delete Review"
        isDanger
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
};

export default AdminReviews;
