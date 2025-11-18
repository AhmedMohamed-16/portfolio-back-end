// config/multer.js
const multer = require('multer');
const fs = require('fs');
const path = require('path');

/**
 * Create a reusable Multer configuration with dynamic upload folder
 * @param {string} folderName - Name of the folder where files should be stored (e.g. 'about', 'home', 'tech')
 */
const createMulter = (folderName) => {
  if (!folderName) {
    throw new Error("Folder name is required for createMulter()");
  }

  const uploadPath = path.join(process.cwd(), 'uploads', folderName);

  // Ensure the directory exists
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, `${uniqueSuffix}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.webp','.ico'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only image files are allowed (png, jpg, jpeg, webp).'));
    }
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  });
};

module.exports = createMulter;
