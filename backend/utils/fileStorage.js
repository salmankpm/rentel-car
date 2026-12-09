const path = require('path');
const fs = require('fs');
const Upload = require('../models/Upload');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};

const getContentType = (file) => {
  if (file.mimetype) return file.mimetype;
  const ext = path.extname(file.originalname || '').toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
};

const buildFilename = (file) => {
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  return `${file.fieldname || 'images'}-${uniqueSuffix}${ext}`;
};

const saveUploadedFile = async (file) => {
  const filename = buildFilename(file);
  const contentType = getContentType(file);
  const buffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);

  if (!buffer) {
    throw new Error('Uploaded file buffer is empty');
  }

  await Upload.create({
    filename,
    contentType,
    data: buffer,
  });

  return `/uploads/${filename}`;
};

const saveUploadedFiles = async (files = []) => {
  return Promise.all(files.map(saveUploadedFile));
};

const deleteUploadedFile = async (imgUrl) => {
  if (!imgUrl || !imgUrl.startsWith('/uploads/')) return;

  const filename = path.basename(imgUrl);
  await Upload.deleteOne({ filename }).catch(() => {});

  const localPath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(localPath)) {
    try {
      fs.unlinkSync(localPath);
    } catch (e) {}
  }
};

module.exports = {
  MIME_BY_EXT,
  saveUploadedFile,
  saveUploadedFiles,
  deleteUploadedFile,
};
