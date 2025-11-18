const express=require('express') 
const Footer=require('../models/footer.model')
const Joi = require('joi');
const router = express.Router();


const FooterLinksSchemaJoi =  Joi.object({
    name: Joi.string().required(),
    url: Joi.string().uri().required(), 
  })

const FooterSchemaJoi = Joi.object({
  description: Joi.string().required(), 
  links:Joi.array().items(FooterLinksSchemaJoi).required()
}); 

const FooterSchemaJoiOptional= FooterSchemaJoi.fork(
['description','links'], (schema) => schema.optional()
)

router.post('/', async (req, res) => {
  try {
   
    const { error, value } = FooterSchemaJoi.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        message: 'Validation failed',
        details: error.details.map((d) => d.message),
      });
    }
 

     const footer = await Footer.findOneAndUpdate(
          {},
          value,
          { new: true, upsert: true }
        );
     

    res.status(201).json({
      success: true,
      message: 'footer created successfully',
      data: footer,
    });
  } catch (error) {
    console.error('Error creating footer:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});
// Create home
router.patch('/', async (req, res) => {
  try {
    const { error, value } = FooterSchemaJoiOptional.validate(req.body, { abortEarly: false });
    if (error)
      return res.status(400).json({ errors: error.details.map(d => d.message) });

    const footer = await Footer.findOne();
    if (!footer) return res.status(404).json({ message: "footer not found" });

    // Top-level fields
    if (value.description !== undefined) footer.description = value.description;
     
    // Nested: contact_form
    if (value.links) {
      Object.assign(footer.links, value.links);
    }

  
    await contact.save();

    res.json({
      success: true,
      message: "Contact updated successfully",
      data: contact
    });

  } catch (error) {
    console.error("Error updating contact:", error);
    res.status(500).json({ message: error.message });
  }
});
   
 
router.get('/', async (req, res) => {
  try {
    const footer = await Footer.findOne();
    if (!footer) return res.status(404).json({ message: "footer not found" });
    res.status(200).json({
      success: true,
      message: "footer fetched successfully",
      data: footer
    });
  } catch (error) {
    console.error("Error fetching footer:", error);
    res.status(500).json({ message: error.message });
  }
});

router.post('/link/', async (req, res) => {
  try {
    const footer = await Footer.findOne();
    if (!footer) return res.status(404).json({ message: "Footer not found" });
    const { error, value } = FooterLinksSchemaJoi.validate(req.body, { abortEarly: false });
    if (error)
      return res.status(400).json({ errors: error.details.map(d => d.message) });
    console.log(value)
    footer.links.push(value);
    await footer.save();

   res.status(200).json({
      success: true,
      message: "footer fetched successfully",
      data: footer
    });

  } catch (error) {
    console.error("Error creating social link:", error);
    res.status(500).json({ message: error.message });
  }
});



router.patch('/link/:id', async (req, res) => {
  const footer = await Footer.findOne();
  if (!footer) return res.status(404).json({ message: "footer not found" });

  const item = footer.links.id(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });

  Object.assign(item, req.body);
  await contact.save();

  res.json(item);
});
router.delete('/link/:id', async (req, res) => {
  try {
    const result = await Footer.findOneAndUpdate(
      {},
      { $pull: { links: { _id: req.params.id } } },
      { new: true }
    );

    if (!result) return res.status(404).json({ message: "Footer not found" });

    res.json({
      success: true,
      message: "Link removed successfully",
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports=router