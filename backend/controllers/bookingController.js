const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');

// Helper function to check date overlap
const hasDateConflict = async (carId, pickupDate, returnDate, excludeBookingId = null) => {
  const query = {
    car: carId,
    bookingStatus: { $in: ['Pending', 'Confirmed'] },
    $or: [
      {
        pickupDate: { $lte: returnDate },
        returnDate: { $gte: pickupDate },
      },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflictingBooking = await Booking.findOne(query);
  return !!conflictingBooking;
};

// @desc    Check car availability for given dates
// @route   GET /api/bookings/check-availability
// @access  Public
const checkAvailability = async (req, res, next) => {
  try {
    const { carId, pickupDate, returnDate } = req.query;

    if (!carId || !pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: 'carId, pickupDate, and returnDate are required' });
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    }

    if (end <= start) {
      return res.status(400).json({ success: false, message: 'Return date must be after pickup date' });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    if (!car.availability) {
      return res.json({
        success: true,
        available: false,
        message: 'This car is currently marked as unavailable for rent by management.',
      });
    }

    const isConflict = await hasDateConflict(carId, start, end);

    res.json({
      success: true,
      available: !isConflict,
      message: isConflict
        ? 'Car is already booked for the selected dates. Please choose different dates.'
        : 'Car is available for your selected dates!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const {
      carId,
      pickupDate,
      returnDate,
      pickupLocation,
      dropoffLocation,
      notes,
      customerName,
      customerPhone,
      customerEmail,
    } = req.body;

    if (!carId || !pickupDate || !returnDate || !pickupLocation || !dropoffLocation) {
      return res.status(400).json({ success: false, message: 'Please provide all required booking details' });
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid pickup or return date' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      return res.status(400).json({ success: false, message: 'Pickup date cannot be in the past' });
    }

    if (end <= start) {
      return res.status(400).json({ success: false, message: 'Return date must be after pickup date' });
    }

    // Retrieve car from MongoDB to get true authoritative price
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    if (!car.availability) {
      return res.status(400).json({ success: false, message: 'This car is currently unavailable for rent' });
    }

    // Prevent date conflicts
    const conflict = await hasDateConflict(carId, start, end);
    if (conflict) {
      return res.status(400).json({
        success: false,
        message: 'This car is already booked for the requested dates. Please select alternative dates.',
      });
    }

    // Calculate total days (min 1 day)
    const diffTime = Math.abs(end - start);
    const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const pricePerDay = car.pricePerDay;
    const totalAmount = totalDays * pricePerDay;

    const booking = await Booking.create({
      user: req.user._id,
      car: car._id,
      pickupDate: start,
      returnDate: end,
      pickupLocation: pickupLocation.trim(),
      dropoffLocation: dropoffLocation.trim(),
      totalDays,
      pricePerDay,
      totalAmount,
      bookingStatus: 'Pending',
      paymentStatus: 'Pending',
      customerName: customerName || req.user.name,
      customerPhone: customerPhone || req.user.phone,
      customerEmail: customerEmail || req.user.email,
      notes: notes || '',
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('car', 'name brand model year images pricePerDay fuelType transmission')
      .populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully! We will review and confirm your reservation shortly.',
      booking: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's own bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('car', 'name brand model year images pricePerDay fuelType transmission category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = async (req, res, next) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.bookingStatus = status;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }

    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    let bookingsQuery = Booking.find(query)
      .populate('car', 'name brand model year images pricePerDay category')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      // Search matching customer name or booking id
      bookingsQuery = bookingsQuery.or([
        { customerName: searchRegex },
        { customerPhone: searchRegex },
        { customerEmail: searchRegex },
        { pickupLocation: searchRegex },
      ]);
    }

    const totalBookings = await Booking.countDocuments(query);
    const bookings = await bookingsQuery.skip(skip).limit(limitNumber);

    res.json({
      success: true,
      count: bookings.length,
      totalBookings,
      totalPages: Math.ceil(totalBookings / limitNumber) || 1,
      currentPage: pageNumber,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify ownership if not admin
    if (req.user.role !== 'admin' && booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    res.json({
      success: true,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status / payment status (Admin)
// @route   PUT /api/bookings/:id
// @access  Private/Admin
const updateBookingStatus = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const { bookingStatus, paymentStatus, adminNotes } = req.body;

    if (bookingStatus) {
      booking.bookingStatus = bookingStatus;
      // If completed, increment trips on the car
      if (bookingStatus === 'Completed') {
        await Car.findByIdAndUpdate(booking.car, { $inc: { totalTrips: 1 } });
      }
    }

    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }

    if (adminNotes !== undefined) {
      booking.adminNotes = adminNotes;
    }

    const updatedBooking = await booking.save();
    const populated = await Booking.findById(updatedBooking._id)
      .populate('car', 'name brand model year images pricePerDay')
      .populate('user', 'name email phone');

    res.json({
      success: true,
      message: 'Booking updated successfully',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking (User or Admin)
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // If user, ensure it's their booking
    if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.bookingStatus === 'Completed') {
      return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' });
    }

    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    booking.bookingStatus = 'Cancelled';
    await booking.save();

    res.json({
      success: true,
      message: 'Booking has been cancelled successfully',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkAvailability,
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
