const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const Joi = require('joi');

const createMulter = require('../config/multer');
const { Project, ProjectSection } = require('../models/project.model');
const { Tech } = require('../models/about.model');

const upload = createMulter('project');

// ======================= JOI VALIDATION =======================
const projectSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  link: Joi.string().uri().required(),
  techs: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim()).required(),
    Joi.string().trim().required()
  ),
});

const projectSectionSchema = Joi.object({
  header_section: Joi.string().trim(),
  description_section: Joi.string().trim(),
});

// ======================= HELPERS =======================
function parseTechs(input) {
  if (!input) return [];
  if (typeof input === 'string') {
    try {
      return JSON.parse(input);
    } catch {
      return input.split(',').map((t) => t.trim());
    }
  }
  return input;
}

function deleteFileIfExists(filePath) {
  if (!filePath) return;
  const fullPath = path.join(__dirname, '..', filePath);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
}

// ======================= CREATE PROJECT =======================
router.post('/', upload.single('icon'), async (req, res) => {
  try {
    let { title, description, link, techs, header_section, description_section } = req.body;

    techs = parseTechs(techs);
    let sectionValidation;
  if(header_section || description_section)
     sectionValidation = projectSectionSchema.validate({
      header_section,
      description_section,
    });

    const bodyValidation = projectSchema.validate({
      title,
      description,
      link,
      techs,
    });

    if (sectionValidation?.error || bodyValidation.error) {
      return res.status(400).json({
        message:
          sectionValidation.error?.details[0].message ||
          bodyValidation.error?.details[0].message,
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Project icon image is required.' });
    }

    // Save Section
    let section;
    if(sectionValidation)
     section = await ProjectSection.findOneAndUpdate(
      {},
      { header_section, description_section },
      { new: true, upsert: true }
    );

    // Create Project
    const project = await Project.create({
      icon: `/uploads/project/${req.file.filename}`,
      title,
      description,
      link,
    });

    // Save Techs
    const techDocs = await Promise.all(
      techs.map((name) =>
        Tech.create({ name: name.trim(), project: project._id })
      )
    );

    project.techs = techDocs.map((t) => t._id);
    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: {
        project,
        section,
        techs: techDocs,
      },
    });
  } catch (error) {
    console.error('Create Project Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ======================= UPDATE PROJECT =======================
router.patch('/:id', upload.single('icon'), async (req, res) => {
  try {
    const { id } = req.params;
    let { title, description, link, techs } = req.body;

    techs = techs ? parseTechs(techs) : null;

    // const sectionValidation = projectSectionSchema.validate({
    //   header_section,
    //   description_section,
    // });

    // if (sectionValidation.error) {
    //   return res.status(400).json({
    //     message: sectionValidation.error.details[0].message,
    //   });
    // }

    // const section = await ProjectSection.findOneAndUpdate(
    //   {},
    //   { header_section, description_section },
    //   { new: true, upsert: true }
    // );

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    // Replace old image
    if (req.file) {
      deleteFileIfExists(project.icon);
      project.icon = `/uploads/project/${req.file.filename}`;
    }

    if (title) project.title = title.trim();
    if (description) project.description = description.trim();
    if (link) project.link = link.trim();

    // Update techs
    if (Array.isArray(techs)) {
      await Tech.deleteMany({ project: id });
      const newTechs = await Promise.all(
        techs.map((name) =>
          Tech.create({ name: name.trim(), project: id })
        )
      );
      project.techs = newTechs.map((t) => t._id);
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project updated.',
      data: { project },
    });
  } catch (error) {
    console.error('Update Project Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ======================= GET ALL PROJECTS =======================
router.get('/', async (req, res) => {
  try {
    const section = await ProjectSection.findOne({});
    const projects = await Project.find();

    const projectsWithTechs = await Promise.all(
      projects.map(async (project) => ({
        ...project.toObject(),
        techs: await Tech.find({ project: project._id }),
      }))
    );

    res.status(200).json({
      success: true,
      section,
      projects: projectsWithTechs,
    });
  } catch (error) {
    console.error('Get Projects Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ======================= GET ONE PROJECT =======================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const techs = await Tech.find({ project: id });

    res.status(200).json({
      success: true,
      data: { ...project.toObject(), techs },
    });
  } catch (error) {
    console.error('Get Project Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ======================= DELETE PROJECT =======================
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);

    if (!project) return res.status(404).json({ message: 'Project not found.' });

    deleteFileIfExists(project.icon);
    await Tech.deleteMany({ project: id });
    await Project.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Project and techs deleted.',
    });
  } catch (error) {
    console.error('Delete Project Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ======================= CREATE TECH FOR PROJECT =======================
router.post('/:project_id/techs', async (req, res) => {
  try {
    const { name } = req.body;
    const { project_id } = req.params;

    if (!name?.trim()) return res.status(400).json({ message: 'Tech name is required.' });

    const project = await Project.findById(project_id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const tech = await Tech.create({ name: name.trim(), project: project_id });

    res.status(201).json({
      success: true,
      message: 'Tech created.',
      data: tech,
    });
  } catch (error) {
    console.error('Create Tech Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
