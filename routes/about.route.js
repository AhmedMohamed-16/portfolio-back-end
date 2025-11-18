const express=require('express') 
const {About,Tech}=require('../models/about.model')
const multer = require('multer');
const path = require('path');
const createMulter = require('../config/multer');

const router = express.Router();

  
const upload = createMulter('about'); // Dynamic uploads/project folder

// Create About
router.post('/', upload.single('img'), async (req, res) => {
  try {
    const { header, content ,header_section, description_section} = req.body;

    if (!req.file || !header?.trim() || !content?.trim()||!header_section||!description_section) {
      return res.status(400).json({ message: 'Image, header, and content are required.' });
    }

    const about = await About.create({
      img: `uploads/about/${req.file.filename}`,
      header: header.trim(),
      content: content.trim(),
      header_section,
      description_section
    });

    return res.status(201).json({
      success: true,
      message: 'About created successfully.',
      data: about,
    });
  } catch (error) {
    console.error(' Error creating about:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Update About
router.patch('/', upload.single('img'), async (req, res) => {
  try {
    const { header, content, header_section, description_section } = req.body;

    const updateData = {
      ...(req.file && { img: req.file.filename }),
      ...(header && { header: header.trim() }),
      ...(content && { content: content.trim() }),
      ...(header_section && { header_section: header_section.trim() }),
      ...(description_section && { description_section: description_section.trim() }),
    };

    const about = await About.findOneAndUpdate({}, updateData, { new: true });

    if (!about) {
      return res.status(404).json({ message: 'About record not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'About updated successfully.',
      data: about,
    });
  } catch (error) {
    console.error('Error updating about:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Get About
router.get('/', async (req, res) => {
  try {
    const about = await About.findOne();

    if (!about) {
      return res.status(404).json({ message: 'About not found.' });
    }

    return res.status(200).json({
      success: true,
      data: about,
    });
  } catch (error) {
    console.error(' Error fetching about:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});
////tech routes
router.post('/techs', async (req, res) => {
  try {
    const { techs } = req.body; 
 
    if (! techs) {
      return res.status(400).json({ message: 'The "name" field is required.' });
    }
    const techDocs = await Promise.all(

      techs.map((name) =>
        // if(!Tech.findOne({ name }))
        Tech.findOneAndUpdate({ name },{name},{ new: true, upsert: true })
      )
    );
    // const tech = await Tech.create({ name: name.trim() });

    return res.status(201).json({
      success: true,
      message: 'Tech created successfully.',
      data: techDocs,
    });
  } catch (error) {
    console.error('Error creating tech:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.post('/tech', async (req, res) => {
  try {
    const { name } = req.body; 
 
    if (!name?.trim()) {
      return res.status(400).json({ message: 'The "name" field is required.' });
    }

    const tech = await Tech.create({ name: name.trim() });

    return res.status(201).json({
      success: true,
      message: 'Tech created successfully.',
      data: tech,
    });
  } catch (error) {
    console.error('Error creating tech:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});


router.patch('/tech/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: 'The "name" field is required.' });
    }

    const updatedTech = await Tech.findByIdAndUpdate(
      id,
      { $set: { name: name.trim() } },
      { new: true }
    );

    if (!updatedTech) {
      return res.status(404).json({ message: 'Tech not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Tech updated successfully.',
      data: updatedTech,
    });
  } catch (error) {
    console.error('Error updating tech:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});


router.get('/tech', async (req, res) => {
  try {
    const techList = await Tech.find().sort({ name: 1 }); // optional: sort alphabetically

    return res.status(200).json({
      success: true,
      count: techList.length,
      data: techList,
    });
  } catch (error) {
    console.error('Error fetching tech list:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});


router.get('/tech/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tech = await Tech.findById(id);

    if (!tech) {
      return res.status(404).json({ message: 'Tech not found.' });
    }

    return res.status(200).json({
      success: true,
      data: tech,
    });
  } catch (error) {
    console.error(' Error fetching tech:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

 
router.delete('/tech/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTech = await Tech.findByIdAndDelete(id);

    if (!deletedTech) {
      return res.status(404).json({ message: 'Tech not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Tech deleted successfully.',
      data: deletedTech,
    });
  } catch (error) {
    console.error(' Error deleting tech:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports=router
