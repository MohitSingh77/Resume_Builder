const multer = require('multer');

// Store in memory for processing
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept all file types (as requested)
  cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: fileFilter,
});

module.exports = upload;
