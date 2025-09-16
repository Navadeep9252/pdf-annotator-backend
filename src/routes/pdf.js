const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const PDF = require('../models/PDF');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Upload PDF
router.post('/upload', auth, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const pdf = new PDF({
      uuid: uuidv4(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      user: req.user._id
    });
    
    await pdf.save();
    
    // Populate user details
    await pdf.populate('user', 'name email');
    
    res.status(201).json({
      message: 'PDF uploaded successfully',
      pdf: {
        uuid: pdf.uuid,
        filename: pdf.originalName,
        uploadedAt: pdf.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all PDFs for user
router.get('/my-pdfs', auth, async (req, res) => {
  try {
    const pdfs = await PDF.find({ user: req.user._id })
      .select('uuid filename originalName createdAt')
      .sort({ createdAt: -1 });
    
    res.json(pdfs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get PDF by UUID
router.get('/:uuid', auth, async (req, res) => {
  try {
    const pdf = await PDF.findOne({ uuid: req.params.uuid, user: req.user._id });
    
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }
    
    res.json({
      uuid: pdf.uuid,
      filename: pdf.originalName,
      path: pdf.filename,
      uploadedAt: pdf.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete PDF
router.delete('/:uuid', auth, async (req, res) => {
  try {
    const pdf = await PDF.findOne({ uuid: req.params.uuid, user: req.user._id });
    
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }
    
    // Delete file from filesystem
    const fs = require('fs');
    fs.unlinkSync(pdf.path);
    
    // Delete from database
    await PDF.findByIdAndDelete(pdf._id);
    
    res.json({ message: 'PDF deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;