const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'Kallingal Rental Cars',
    },
    companyTagline: {
      type: String,
      default: 'Reliable cars. Flexible rentals. Easy booking.',
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
    },
    email: {
      type: String,
      default: 'contact@kallingalrentalcars.com',
    },
    address: {
      type: String,
      default: 'Kallingal Tower, Highway Junction, Calicut, Kerala, India',
    },
    currencySymbol: {
      type: String,
      default: '₹',
    },
    rentalTerms: {
      type: String,
      default: 'Valid driver license and government ID required. Security deposit refundable upon car return.',
    },
    taxPercentage: {
      type: Number,
      default: 5,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Setting', settingSchema);
