const Car = require('../models/Car');
const Category = require('../models/Category');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const path = require('path');
const fs = require('fs');

// @desc    Get all cars with dynamic search, filtering, sorting, pagination
// @route   GET /api/cars
// @access  Public
const getCars = async (req, res, next) => {
  try {
    const {
      search,
      brand,
      category,
      fuelType,
      transmission,
      seats,
      minPrice,
      maxPrice,
      availability,
      isFeatured,
      sortBy,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    // Availability filter
    if (availability === 'true') {
      query.availability = true;
    } else if (availability === 'false') {
      query.availability = false;
    }

    // Featured filter
    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    // Search keyword
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { model: searchRegex },
        { description: searchRegex },
      ];
    }

    // Brand filter
    if (brand && brand.trim()) {
      query.brand = new RegExp(`^${brand.trim()}$`, 'i');
    }

    // Category filter
    if (category && category.trim()) {
      // Check if valid ObjectId, else find category by name
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ name: new RegExp(`^${category.trim()}$`, 'i') });
        if (catDoc) {
          query.category = catDoc._id;
        }
      }
    }

    // Fuel type filter
    if (fuelType && fuelType.trim()) {
      query.fuelType = fuelType.trim();
    }

    // Transmission filter
    if (transmission && transmission.trim()) {
      query.transmission = transmission.trim();
    }

    // Seats filter
    if (seats) {
      query.seats = Number(seats);
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }

    // Sort options
    let sort = { createdAt: -1 }; // default newest
    if (sortBy === 'price_asc') sort = { pricePerDay: 1 };
    else if (sortBy === 'price_desc') sort = { pricePerDay: -1 };
    else if (sortBy === 'rating') sort = { rating: -1, numReviews: -1 };
    else if (sortBy === 'name') sort = { name: 1 };
    else if (sortBy === 'year_desc') sort = { year: -1 };

    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const totalCars = await Car.countDocuments(query);
    const cars = await Car.find(query)
      .populate('category', 'name description icon')
      .sort(sort)
      .skip(skip)
      .limit(limitNumber);

    // Get unique brands for filters
    const availableBrands = await Car.distinct('brand');

    res.json({
      success: true,
      count: cars.length,
      totalCars,
      totalPages: Math.ceil(totalCars / limitNumber) || 1,
      currentPage: pageNumber,
      brands: availableBrands,
      cars,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single car by ID
// @route   GET /api/cars/:id
// @access  Public
const getCarById = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id).populate('category', 'name description icon');

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    // Fetch approved reviews for this car
    const reviews = await Review.find({ car: car._id, status: 'Approved' })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    // Fetch similar cars in same category
    const similarCars = await Car.find({
      category: car.category?._id,
      _id: { $ne: car._id },
      availability: true,
    })
      .limit(3)
      .populate('category', 'name');

    res.json({
      success: true,
      car,
      reviews,
      similarCars,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new car
// @route   POST /api/cars
// @access  Private/Admin
const createCar = async (req, res, next) => {
  try {
    const {
      name,
      brand,
      model,
      year,
      category,
      pricePerDay,
      fuelType,
      transmission,
      seats,
      mileage,
      description,
      features,
      availability,
      isFeatured,
    } = req.body;

    if (!name || !brand || !model || !year || !category || !pricePerDay || !description) {
      return res.status(400).json({ success: false, message: 'Please provide all mandatory car details' });
    }

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ success: false, message: 'Selected category does not exist' });
    }

    // Parse features
    let parsedFeatures = [];
    if (features) {
      if (Array.isArray(features)) {
        parsedFeatures = features;
      } else if (typeof features === 'string') {
        try {
          parsedFeatures = JSON.parse(features);
        } catch (e) {
          parsedFeatures = features.split(',').map((f) => f.trim()).filter(Boolean);
        }
      }
    }

    // Handle uploaded images
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.images) {
      if (Array.isArray(req.body.images)) {
        images = req.body.images;
      } else if (typeof req.body.images === 'string') {
        images = [req.body.images];
      }
    }

    const car = await Car.create({
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      category,
      pricePerDay: Number(pricePerDay),
      fuelType: fuelType || 'Petrol',
      transmission: transmission || 'Automatic',
      seats: Number(seats) || 5,
      mileage: mileage || '15 kmpl',
      description: description.trim(),
      features: parsedFeatures,
      images,
      availability: availability === 'false' ? false : true,
      isFeatured: isFeatured === 'true' || isFeatured === true,
    });

    const populatedCar = await Car.findById(car._id).populate('category', 'name description');

    res.status(201).json({
      success: true,
      message: 'Car created successfully',
      car: populatedCar,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update car
// @route   PUT /api/cars/:id
// @access  Private/Admin
const updateCar = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    const {
      name,
      brand,
      model,
      year,
      category,
      pricePerDay,
      fuelType,
      transmission,
      seats,
      mileage,
      description,
      features,
      availability,
      isFeatured,
      existingImages,
    } = req.body;

    if (name) car.name = name.trim();
    if (brand) car.brand = brand.trim();
    if (model) car.model = model.trim();
    if (year) car.year = Number(year);
    if (category) car.category = category;
    if (pricePerDay !== undefined) car.pricePerDay = Number(pricePerDay);
    if (fuelType) car.fuelType = fuelType;
    if (transmission) car.transmission = transmission;
    if (seats !== undefined) car.seats = Number(seats);
    if (mileage) car.mileage = mileage.trim();
    if (description) car.description = description.trim();
    if (availability !== undefined) car.availability = availability === 'true' || availability === true;
    if (isFeatured !== undefined) car.isFeatured = isFeatured === 'true' || isFeatured === true;

    // Features
    if (features !== undefined) {
      if (Array.isArray(features)) {
        car.features = features;
      } else if (typeof features === 'string') {
        try {
          car.features = JSON.parse(features);
        } catch (e) {
          car.features = features.split(',').map((f) => f.trim()).filter(Boolean);
        }
      }
    }

    // Images management: keep retained existing images and add newly uploaded ones
    let retainedImages = [];
    if (existingImages) {
      if (Array.isArray(existingImages)) {
        retainedImages = existingImages;
      } else if (typeof existingImages === 'string') {
        try {
          retainedImages = JSON.parse(existingImages);
        } catch (e) {
          retainedImages = [existingImages];
        }
      }
    } else {
      retainedImages = car.images;
    }

    let newImages = [];
    if (req.files && req.files.length > 0) {
      newImages = req.files.map((file) => `/uploads/${file.filename}`);
    }

    car.images = [...retainedImages, ...newImages];

    const updatedCar = await car.save();
    const populatedCar = await Car.findById(updatedCar._id).populate('category', 'name description');

    res.json({
      success: true,
      message: 'Car updated successfully',
      car: populatedCar,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete car
// @route   DELETE /api/cars/:id
// @access  Private/Admin
const deleteCar = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    // Check active bookings
    const activeBookings = await Booking.countDocuments({
      car: car._id,
      bookingStatus: { $in: ['Pending', 'Confirmed'] },
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete car: It has ${activeBookings} active/pending booking(s). Cancel or complete bookings first.`,
      });
    }

    // Clean up uploaded image files
    if (car.images && car.images.length > 0) {
      car.images.forEach((imgUrl) => {
        if (imgUrl.startsWith('/uploads/')) {
          const filePath = path.join(__dirname, '..', imgUrl);
          if (fs.existsSync(filePath)) {
            try {
              fs.unlinkSync(filePath);
            } catch (e) {}
          }
        }
      });
    }

    await Car.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Car deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle car availability
// @route   PATCH /api/cars/:id/toggle-availability
// @access  Private/Admin
const toggleAvailability = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    car.availability = !car.availability;
    await car.save();

    res.json({
      success: true,
      message: `Car is now ${car.availability ? 'Available' : 'Unavailable'}`,
      availability: car.availability,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  toggleAvailability,
};
