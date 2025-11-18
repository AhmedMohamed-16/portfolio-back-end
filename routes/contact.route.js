const express = require('express');
const router = express.Router();
const Joi = require('joi');
const createMulter = require('../config/multer');

const {
  Contact,ContactFormData
} = require('../models/contact.model');

const upload = createMulter('contact'); // Dynamic uploads/contact folder

/* ---------------------------------------------------------
   Joi Schemas
--------------------------------------------------------- */

const ContactSchemaJoi = Joi.object({
  header_section: Joi.string().required(),
  description_section: Joi.string().required(),
  contact_form: Joi.object({
    name: Joi.string().required(),
    email: Joi.string().required(),
    project_type: Joi.string().required(),
    message: Joi.string().required(),
    send_message: Joi.string().required()
  }).required(),

  contact_info: Joi.object({
    header: Joi.string().required(),
    description: Joi.string().required(),
    contact_info_item: Joi.array().items(
      Joi.object({
        icon: Joi.string().required(),
        header: Joi.string().required(),
        description: Joi.string().required(),
        type: Joi.string().valid("email", "phone", "other").default("other")
      })
    ).required(),

    contact_info_social_link: Joi.array().items(
      Joi.object({
        link: Joi.string().uri().required(),
        svg: Joi.string().required()
      })
    ).required()
  }).required()
});

const ContactPatchSchemaJoi = Joi.object({
  header_section: Joi.string().optional(),
  description_section: Joi.string().optional(),

  contact_form: Joi.object({
    name: Joi.string().optional(),
    email: Joi.string().optional(),
    project_type: Joi.string().optional(),
    message: Joi.string().optional(),
    send_message: Joi.string().optional()
  }).optional(),

  contact_info: Joi.object({
    header: Joi.string().optional(),
    description: Joi.string().optional(),
    contact_info_item: Joi.array().optional(),
    contact_info_social_link: Joi.array().optional()
  }).optional()
});
 
const ContactFormDataSchemaJoi=Joi.object({
    name:Joi.string().required(),
    email:Joi.string().email().required(),
    project_type:Joi.string().required(),
    message:Joi.string().required()
})
const ContactFormDataSchemaJoiOptional= ContactFormDataSchemaJoi.fork(
['name','email','project_type','message'], (schema) => schema.optional()
)


/* ---------------------------------------------------------
   CREATE OR UPDATE CONTACT (POST)
--------------------------------------------------------- */

router.post('/', upload.array('icon'), async (req, res) => {
  try {

    /* ---------------- JSON PARSING ---------------- */
    try {
      req.body.contact_form = JSON.parse(req.body.contact_form);
      req.body.contact_info = JSON.parse(req.body.contact_info);
    } catch (e) {
      return res.status(400).json({ message: "Invalid JSON format in contact_form or contact_info" });
    }

    /* ---------------- FILE VALIDATION ---------------- */
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ message: "You must upload icons for contact_info_item" });

    const items = req.body.contact_info.contact_info_item;

    if (!Array.isArray(items))
      return res.status(400).json({ message: "contact_info_item must be an array" });

    if (req.files.length !== items.length)
      return res.status(400).json({
        message: `You must upload exactly ${items.length} icon(s).`
      });

    /* ---------------- ASSIGN UPLOADED FILES ---------------- */
    req.files.forEach((file, index) => {
      items[index].icon = `uploads/contact/${file.filename}`;
    });

    /* ---------------- JOI VALIDATION ---------------- */
    const { error, value } = ContactSchemaJoi.validate(req.body, {
      abortEarly: false
    });
    if (error)
      return res.status(400).json({ errors: error.details.map(d => d.message) });

    /* ---------------- SAVE OR UPDATE ---------------- */
    const contact = await Contact.findOneAndUpdate(
      {},
      value,
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Contact created successfully",
      data: contact
    });

  } catch (error) {
    console.error("Error creating contact:", error);
    res.status(500).json({ message: error.message });
  }
});


/* ---------------------------------------------------------
   PATCH CONTACT (TOP-LEVEL ONLY)
--------------------------------------------------------- */

router.patch('/', async (req, res) => {
  try {
    const { error, value } = ContactPatchSchemaJoi.validate(req.body, { abortEarly: false });
    if (error)
      return res.status(400).json({ errors: error.details.map(d => d.message) });

    const contact = await Contact.findOne();
    if (!contact) return res.status(404).json({ message: "Contact not found" });

    // Top-level fields
    if (value.header_section !== undefined) contact.header_section = value.header_section;
    if (value.description_section !== undefined) contact.description_section = value.description_section;

    // Nested: contact_form
    if (value.contact_form) {
      Object.assign(contact.contact_form, value.contact_form);
    }

    // Nested: contact_info (scalar only)
    if (value.contact_info) {
      if (value.contact_info.header !== undefined)
        contact.contact_info.header = value.contact_info.header;

      if (value.contact_info.description !== undefined)
        contact.contact_info.description = value.contact_info.description;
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


/* ---------------------------------------------------------
   GET CONTACT
--------------------------------------------------------- */

router.get('/', async (req, res) => {
  try {
    const contact = await Contact.findOne();
    res.status(200).json({
      success: true,
      message: "Contact fetched successfully",
      data: contact
    });
  } catch (error) {
    console.error("Error fetching contact:", error);
    res.status(500).json({ message: error.message });
  }
});


/* ---------------------------------------------------------
   ADD A NEW contact_info_item WITH ICON
--------------------------------------------------------- */

router.post('/contact_info_item', upload.single('icon'), async (req, res) => {
  try {
    const contact = await Contact.findOne();
    if (!contact) return res.status(404).json({ message: "Contact not found" });

    if (!req.file)
      return res.status(400).json({ message: "Icon image is required" });

    const newItem = {
      icon: `uploads/contact/${req.file.filename}`,
      header: req.body.header,
      description: req.body.description,
      type: req.body.type || "other"
    };

    contact.contact_info.contact_info_item.push(newItem);
    await contact.save();

    res.json(contact.contact_info.contact_info_item);

  } catch (error) {
    console.error("Error creating contact_info_item:", error);
    res.status(500).json({ message: error.message });
  }
});


/* ---------------------------------------------------------
   ADD A NEW contact_info_social_link
--------------------------------------------------------- */

router.post('/contact_info_social_link', async (req, res) => {
  try {
    const contact = await Contact.findOne();
    if (!contact) return res.status(404).json({ message: "Contact not found" });

    contact.contact_info.contact_info_social_link.push(req.body);
    await contact.save();

    res.json(contact.contact_info.contact_info_social_link);

  } catch (error) {
    console.error("Error creating social link:", error);
    res.status(500).json({ message: error.message });
  }
});


/* ---------------------------------------------------------
   PATCH contact_info_item
--------------------------------------------------------- */

router.patch('/contact_info_item/:id', async (req, res) => {
  const contact = await Contact.findOne();
  if (!contact) return res.status(404).json({ message: "Contact not found" });

  const item = contact.contact_info.contact_info_item.id(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });

  Object.assign(item, req.body);
  await contact.save();

  res.json(item);
});


/* ---------------------------------------------------------
   PATCH contact_info_social_link
--------------------------------------------------------- */

router.patch('/contact_info_social_link/:id', async (req, res) => {
  const contact = await Contact.findOne();
  if (!contact) return res.status(404).json({ message: "Contact not found" });

  const item = contact.contact_info.contact_info_social_link.id(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });

  Object.assign(item, req.body);
  await contact.save();

  res.json(item);
});


/* ---------------------------------------------------------
   DELETE contact_info_item
--------------------------------------------------------- */

router.delete('/contact_info_item/:id', async (req, res) => {
  const contact = await Contact.findOne();
  if (!contact) return res.status(404).json({ message: "Contact not found" });

  contact.contact_info.contact_info_item.pull(req.params.id);
  await contact.save();

  res.json({ message: "Deleted successfully" });
});


/* ---------------------------------------------------------
   DELETE contact_info_social_link
--------------------------------------------------------- */

router.delete('/contact_info_social_link/:id', async (req, res) => {
  const contact = await Contact.findOne();
  if (!contact) return res.status(404).json({ message: "Contact not found" });

  contact.contact_info.contact_info_social_link.pull(req.params.id);
  await contact.save();

  res.json({ message: "Deleted successfully" });
});


//  "/contact_info_item/:id/icon",
router.patch(
  "/contact_info_item/:id/icon",
  upload.single("icon"),
  async (req, res) => {
    try {
      const contact = await Contact.findOne();
      if (!contact) return res.status(404).json({ message: "Contact not found" });

      const item = contact.contact_info.contact_info_item.id(req.params.id);
      if (!item) return res.status(404).json({ message: "Item not found" });

      if (!req.file)
        return res.status(400).json({ message: "Icon image is required" });

      item.icon = `uploads/contact/${req.file.filename}`;
      await contact.save();

      res.json({ message: "Icon updated", item });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

router.post("/contact_form", async (req, res) => {
    try{
        const { error, value } = ContactFormDataSchemaJoi.validate(req.body, { abortEarly: false });
        if(error)
            return res.status(400).json({ errors: error.details.map(d => d.message) });

        await ContactFormData.create(value);
        res.status(201).json({message:"Contact form sent successfully"})
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
})
router.patch("/contact_form/:id", async (req, res) => {
    try{
        const { error, value } = ContactFormDataSchemaJoiOptional.validate(req.body, { abortEarly: false });
        if(error)
            return res.status(400).json({ errors: error.details.map(d => d.message) });

        const form = await ContactFormData.findByIdAndUpdate(req.params.id, value, { new: true });
        if(!form) return res.status(404).json({message:"Contact form not found"});
 
        res.status(201).json({message:"Contact form updated successfully"})
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
})
router.get("/contact_form", async (req, res) => {
    try{
        const form = await ContactFormData.find();
        res.status(200).json({message:"Contact form fetched successfully", data:form})
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
})
module.exports = router;
