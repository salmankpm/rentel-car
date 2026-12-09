import React, { useState } from 'react';
import { X, Star, MessageSquare } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import { reviewService } from '../../services/reviewService';
import { useToast } from '../../context/ToastContext';

const ReviewModal = ({ car, bookingId, isOpen, onClose, onSuccess }) => {
  const { success, error } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !car) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      error('Please write a review comment.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await reviewService.createReview({
        carId: car._id,
        bookingId: bookingId || null,
        rating,
        comment: comment.trim(),
      });
      success('Thank you! Your review has been submitted.');
      if (onSuccess) onSuccess(res.review);
      onClose();
    } catch (err) {
      error(err.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#0f172a',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          padding: '28px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9)',
          animation: 'fadeIn 0.25s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Customer Experience
            </span>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
              Rate {car.brand} {car.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Star Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '16px', backgroundColor: 'rgba(20, 30, 51, 0.6)', borderRadius: '12px', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 500 }}>Select your rating</span>
            <RatingStars rating={rating} size={28} interactive onRatingChange={(val) => setRating(val)} />
            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#f59e0b' }}>
              {rating === 5 ? '5.0 - Outstanding Experience' :
               rating === 4 ? '4.0 - Very Good' :
               rating === 3 ? '3.0 - Good' :
               rating === 2 ? '2.0 - Fair' : '1.0 - Poor'}
            </span>
          </div>

          {/* Comment Textarea */}
          <div className="form-group">
            <label className="form-label">Your Review & Feedback</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Tell others about vehicle condition, pickup ease, driving comfort..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>

          {/* Submit Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
