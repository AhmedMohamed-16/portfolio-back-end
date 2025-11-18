const express=require('express') 
const model=require('../models/home.model')
const router = express.Router();

// Create home
router.post('/', async (req, res) => {
  try {
    const { logo, header, tagline ,project_section,contact_section} = req.body;

    // Validation
    if (!logo || !header || !tagline||project_section||contact_section) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const home = await model.create({ logo, header, tagline ,project_section,contact_section});
    return res.status(201).json({
      success: true,
      message: 'Home created successfully.',
      data: home,
    });
  } catch (error) {
    console.error('Error creating home:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Update home
router.patch('/', async (req, res) => {
  try {
       const { logo, header, tagline ,project_section,contact_section} = req.body;

    const updatedHome = await model.findOneAndUpdate(
      {},
      { $set: { logo, header, tagline ,project_section,contact_section} },
      { new: true } // return the updated document
    );

    if (!updatedHome) {
      return res.status(404).json({ message: 'No home record found to update.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Home updated successfully.',
      data: updatedHome,
    });
  } catch (error) {
    console.error('Error updating home:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Get home
router.get('/', async (req, res) => {
  try {
    const home = await model.findOne();
    if (!home) {
      return res.status(404).json({ message: 'Home not found.' });
    }

    return res.status(200).json({
      success: true,
      data: home,
    });
  } catch (error) {
    console.error('Error fetching home:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}); 

module.exports=router