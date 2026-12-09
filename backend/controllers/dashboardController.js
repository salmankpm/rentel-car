const Car = require('../models/Car');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Category = require('../models/Category');
const Review = require('../models/Review');

// @desc    Get complete real-time dashboard analytics from MongoDB
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Basic Counts
    const totalCars = await Car.countDocuments();
    const availableCars = await Car.countDocuments({ availability: true });
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalCategories = await Category.countDocuments();
    const totalReviews = await Review.countDocuments();

    // 2. Booking Status Counts
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ bookingStatus: 'Pending' });
    const confirmedBookings = await Booking.countDocuments({ bookingStatus: 'Confirmed' });
    const completedBookings = await Booking.countDocuments({ bookingStatus: 'Completed' });
    const cancelledBookings = await Booking.countDocuments({ bookingStatus: 'Cancelled' });
    const rejectedBookings = await Booking.countDocuments({ bookingStatus: 'Rejected' });

    // Rented cars count (Active Confirmed or in-progress)
    const now = new Date();
    const activeBookings = await Booking.find({
      bookingStatus: 'Confirmed',
      pickupDate: { $lte: now },
      returnDate: { $gte: now },
    }).distinct('car');
    const rentedCars = activeBookings.length;

    // 3. Total Revenue Calculation
    const revenueAgg = await Booking.aggregate([
      {
        $match: {
          $or: [
            { paymentStatus: 'Paid' },
            { bookingStatus: 'Completed' },
          ],
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
    ]);
    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

    // 4. Monthly Bookings & Revenue Analytics (Last 6-12 months dynamically)
    const monthlyStatsAgg = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0],
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const monthlyData = monthlyStatsAgg.map((item) => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      bookings: item.count,
      revenue: item.revenue,
    }));

    // 5. Booking Status Pie Chart Data
    const statusDistribution = [
      { name: 'Pending', value: pendingBookings, color: '#F59E0B' },
      { name: 'Confirmed', value: confirmedBookings, color: '#3B82F6' },
      { name: 'Completed', value: completedBookings, color: '#10B981' },
      { name: 'Cancelled', value: cancelledBookings, color: '#EF4444' },
      { name: 'Rejected', value: rejectedBookings, color: '#6B7280' },
    ].filter((item) => item.value > 0);

    // 6. Most Rented Cars
    const mostRentedCarsAgg = await Booking.aggregate([
      {
        $group: {
          _id: '$car',
          totalBookings: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0],
            },
          },
        },
      },
      { $sort: { totalBookings: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'cars',
          localField: '_id',
          foreignField: '_id',
          as: 'carDetails',
        },
      },
      { $unwind: '$carDetails' },
    ]);

    const mostRentedCars = mostRentedCarsAgg.map((item) => ({
      _id: item._id,
      name: item.carDetails.name,
      brand: item.carDetails.brand,
      model: item.carDetails.model,
      image: item.carDetails.images?.[0] || '',
      pricePerDay: item.carDetails.pricePerDay,
      totalBookings: item.totalBookings,
      totalRevenue: item.totalRevenue,
    }));

    // 7. Recent 5 Bookings
    const recentBookings = await Booking.find()
      .populate('car', 'name brand model images pricePerDay')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({
      success: true,
      data: {
        totalCars,
        availableCars,
        rentedCars,
        totalUsers,
        totalCategories,
        totalReviews,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        cancelledBookings,
        rejectedBookings,
        totalRevenue,
        monthlyData,
        statusDistribution,
        mostRentedCars,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
