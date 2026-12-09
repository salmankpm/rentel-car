const express = require('express');
const router = express.Router();
const {
  getAllReviews,
  createReview,
  updateReviewStatus,
  deleteReview,
} = require('../controllers/reviewController');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getAllReviews);
router.post('/', protect, createReview);
router.put('/:id', protect, adminOnly, updateReviewStatus);
router.delete('/:id', protect, adminOnly, deleteReview);

module.exports = router;
