const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Car = require('../models/Car');

// @desc    Get all reviews (Home or Admin)
// @route   GET /api/reviews
// @access  Public
const getAllReviews = async (req, res, next) => {
  try {
    const { status, carId, featured } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    } else if (!req.user || req.user.role !== 'admin') {
      query.status = 'Approved';
    }

    if (carId) {
      query.car = carId;
    }

    let reviewsQuery = Review.find(query)
      .populate('user', 'name email')
      .populate('car', 'name brand model images')
      .sort({ createdAt: -1 });

    if (featured === 'true') {
      reviewsQuery = reviewsQuery.limit(6);
    }

    const reviews = await reviewsQuery;

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { carId, bookingId, rating, comment } = req.body;

    if (!carId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'carId, rating, and comment are required' });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    // Check if user already reviewed this car for this booking
    if (bookingId) {
      const existingReview = await Review.findOne({
        user: req.user._id,
        booking: bookingId,
      });
      if (existingReview) {
        return res.status(400).json({ success: false, message: 'You have already submitted a review for this booking' });
      }
    }

    const review = await Review.create({
      user: req.user._id,
      car: carId,
      booking: bookingId || null,
      rating: Number(rating),
      comment: comment.trim(),
      status: 'Approved', // Auto-approved or can be moderated
    });

    const populated = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('car', 'name brand model');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully! Thank you for your feedback.',
      review: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review status (Admin)
// @route   PUT /api/reviews/:id
// @access  Private/Admin
const updateReviewStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (status) {
      review.status = status;
      await review.save();
    }

    res.json({
      success: true,
      message: `Review status updated to ${status}`,
      review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const carId = review.car;
    await Review.findByIdAndDelete(req.params.id);

    // Recalculate car rating
    const stats = await Review.aggregate([
      { $match: { car: carId, status: 'Approved' } },
      {
        $group: {
          _id: '$car',
          averageRating: { $avg: '$rating' },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Car.findByIdAndUpdate(carId, {
        rating: Math.round(stats[0].averageRating * 10) / 10,
        numReviews: stats[0].numReviews,
      });
    } else {
      await Car.findByIdAndUpdate(carId, {
        rating: 0,
        numReviews: 0,
      });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllReviews,
  createReview,
  updateReviewStatus,
  deleteReview,
};
