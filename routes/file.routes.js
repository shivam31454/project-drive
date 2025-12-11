const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const File = require('../models/file.model');

const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_ROOT)) fs.mkdirSync(UPLOADS_ROOT, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userDir = path.join(UPLOADS_ROOT, String(req.user.userId));
    if (!fs.existsSync(userDir)) fs.mkdirSync(userDir, { recursive: true });
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const safe = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, safe);
  }
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } }); // 20MB

// POST /upload-file (matches your home.ejs form action)
router.post('/upload-file', auth, upload.single('file'), async (req, res) => {
  try {
    // Defensive check - auth middleware should already ensure req.user exists
    if (!req.user) return res.status(401).redirect('/user/login');
    console.log('Upload route hit. user:', req.user);
    console.log('req.file:', req.file);

    if (!req.file) {
      console.warn('No file received in req.file');
      return res.status(400).send('No file uploaded');
    }

    const saved = await File.create({
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      owner: req.user.userId
    });

    console.log('File saved in DB:', saved._id);
    // Redirect back to home with a flag so UI can show success
    return res.redirect('/home?uploaded=1');
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ message: 'Upload failed' });
  }
});

// List (JSON) user's files
router.get('/files', auth, async (req, res) => {
  const files = await File.find({ owner: req.user.userId }).sort({ createdAt: -1 });
  res.json(files);
});

// Download by file id
router.get('/files/:id/download', auth, async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).json({ message: 'Not found' });
  if (String(file.owner) !== String(req.user.userId)) return res.status(403).json({ message: 'Forbidden' });

  const filePath = path.join(UPLOADS_ROOT, String(req.user.userId), file.filename);
  return res.download(filePath, file.originalName);
});

module.exports = router;