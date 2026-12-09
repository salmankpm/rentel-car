const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating between 1 and 5'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Please provide a review comment'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Approved',
    },
  },
  {
    timestamps: true,
  }
);

// Recalculate average car rating on review save
reviewSchema.post('save', async function () {
  const Car = mongoose.model('Car');
  const stats = await this.constructor.aggregate([
    { $match: { car: this.car, status: 'Approved' } },
    {
      $group: {
        _id: '$car',
        averageRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Car.findByIdAndUpdate(this.car, {
      rating: Math.round(stats[0].averageRating * 10) / 10,
      numReviews: stats[0].numReviews,
    });
  } else {
    await Car.findByIdAndUpdate(this.car, {
      rating: 0,
      numReviews: 0,
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
