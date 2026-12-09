const User = require('../models/User');
const Booking = require('../models/Booking');

// @desc    Get all users with booking statistics (Admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const query = { role: 'user' };

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }, { phone: searchRegex }];
    }

    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    // Attach dynamic booking stats per user
    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const bookingsCount = await Booking.countDocuments({ user: u._id });
        const totalSpentAgg = await Booking.aggregate([
          { $match: { user: u._id, paymentStatus: 'Paid' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]);
        const totalSpent = totalSpentAgg.length > 0 ? totalSpentAgg[0].total : 0;

        return {
          ...u.toObject(),
          totalBookings: bookingsCount,
          totalSpent,
        };
      })
    );

    res.json({
      success: true,
      count: usersWithStats.length,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limitNumber) || 1,
      currentPage: pageNumber,
      users: usersWithStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user with full booking history (Admin)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const bookings = await Booking.find({ user: user._id })
      .populate('car', 'name brand model year images pricePerDay')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      user,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active / inactive status (Admin)
// @route   PATCH /api/users/:id/toggle-status
// @access  Private/Admin
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User account has been ${user.isActive ? 'activated' : 'deactivated'}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  toggleUserStatus,
};
