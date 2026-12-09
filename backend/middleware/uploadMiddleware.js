const multer = require('multer');
const path = require('path');

// Store uploaded images in memory so controllers can persist them in MongoDB
const storage = multer.memoryStorage();

// File filter (accept images only)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|webp|avif|svg/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeType = allowedExtensions.test(file.mimetype);
  const extName = allowedExtensions.test(ext.slice(1));

  if (mimeType || extName) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, jpeg, png, webp, avif) are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter,
});

module.exports = upload;
