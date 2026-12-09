const express = require('express');
const router = express.Router();
const {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  toggleAvailability,
} = require('../controllers/carController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getCars)
  .post(protect, adminOnly, upload.array('images', 8), createCar);

router.route('/:id')
  .get(getCarById)
  .put(protect, adminOnly, upload.array('images', 8), updateCar)
  .delete(protect, adminOnly, deleteCar);

router.patch('/:id/toggle-availability', protect, adminOnly, toggleAvailability);

module.exports = router;
