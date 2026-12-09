const Category = require('../models/Category');
const Car = require('../models/Car');
const path = require('path');
const fs = require('fs');

// @desc    Get all categories with car count
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    // Populate car count for each category dynamically
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const carCount = await Car.countDocuments({ category: cat._id });
        return {
          ...cat.toObject(),
          carCount,
        };
      })
    );

    res.json({
      success: true,
      count: categoriesWithCount.length,
      categories: categoriesWithCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const carCount = await Car.countDocuments({ category: category._id });

    res.json({
      success: true,
      category: {
        ...category.toObject(),
        carCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, featured } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const existing = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Category with this name already exists' });
    }

    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    const category = await Category.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      image,
      icon: icon || 'car',
      featured: featured === 'true' || featured === true,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, description, icon, featured } = req.body;

    if (name && name.trim() !== category.name) {
      const existing = await Category.findOne({
        name: new RegExp(`^${name.trim()}$`, 'i'),
        _id: { $ne: category._id },
      });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Another category with this name already exists' });
      }
      category.name = name.trim();
    }

    if (description !== undefined) category.description = description.trim();
    if (icon !== undefined) category.icon = icon;
    if (featured !== undefined) category.featured = featured === 'true' || featured === true;

    if (req.file) {
      // Remove old image if exists
      if (category.image && category.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', category.image);
        if (fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch (e) {}
        }
      }
      category.image = `/uploads/${req.file.filename}`;
    }

    const updatedCategory = await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      category: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Check if any car is attached to this category
    const carsCount = await Car.countDocuments({ category: category._id });
    if (carsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category: ${carsCount} car(s) are currently assigned to this category. Please reassign or delete those cars first.`,
      });
    }

    // Remove image file if stored
    if (category.image && category.image.startsWith('/uploads/')) {
      const oldPath = path.join(__dirname, '..', category.image);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (e) {}
      }
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
