const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide car name'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Please provide car brand'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Please provide car model'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Please provide model year'],
      min: 1990,
      max: 2035,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select a category'],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Please provide price per day'],
      min: 0,
    },
    fuelType: {
      type: String,
      required: [true, 'Please specify fuel type'],
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
      default: 'Petrol',
    },
    transmission: {
      type: String,
      required: [true, 'Please specify transmission type'],
      enum: ['Automatic', 'Manual'],
      default: 'Automatic',
    },
    seats: {
      type: Number,
      required: [true, 'Please provide seating capacity'],
      min: 1,
      max: 20,
      default: 5,
    },
    mileage: {
      type: String,
      default: '15 kmpl',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a car description'],
      trim: true,
    },
    features: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    totalTrips: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual index for fast search
carSchema.index({ name: 'text', brand: 'text', model: 'text', description: 'text' });

module.exports = mongoose.model('Car', carSchema);
