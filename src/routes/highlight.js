const express = require('express');
const Highlight = require('../models/Highlight');
const PDF = require('../models/PDF');
const auth = require('../middleware/auth');

const router = express.Router();

// Create highlight
router.post('/', auth, async (req, res) => {
  try {
    const { pdfUuid, page, text, position, color } = req.body;
    
    // Find PDF
    const pdf = await PDF.findOne({ uuid: pdfUuid, user: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }
    
    const highlight = new Highlight({
      pdf: pdf._id,
      user: req.user._id,
      page,
      text,
      position,
      color: color || '#ffff00'
    });
    
    await highlight.save();
    
    res.status(201).json({
      message: 'Highlight created successfully',
      highlight: {
        id: highlight._id,
        page: highlight.page,
        text: highlight.text,
        position: highlight.position,
        color: highlight.color,
        createdAt: highlight.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get highlights for PDF
router.get('/:pdfUuid', auth, async (req, res) => {
  try {
    const pdf = await PDF.findOne({ uuid: req.params.pdfUuid, user: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }
    
    const highlights = await Highlight.find({ pdf: pdf._id, user: req.user._id })
      .select('page text position color createdAt')
      .sort({ createdAt: 1 });
    
    res.json(highlights);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete highlight
router.delete('/:id', auth, async (req, res) => {
  try {
    const highlight = await Highlight.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!highlight) {
      return res.status(404).json({ message: 'Highlight not found' });
    }
    
    await Highlight.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Highlight deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;