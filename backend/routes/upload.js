const express = require('express');
const { auth } = require('../middleware/auth');
const { uploadAvatar, handleUploadErrors } = require('../middleware/upload');

const router = express.Router();

// Upload avatar
router.post('/avatar', auth, uploadAvatar, handleUploadErrors, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const url = `/uploads/avatars/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
