const mongoose = require('mongoose');
const validator = require('validator');

// --------------------- Project Schema ---------------------
const ProjectSchema = new mongoose.Schema(
  {
    icon: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      required: true,
      validate: {
        validator: (value) =>
          validator.isURL(value, {
            protocols: ['http', 'https'],
            require_protocol: true,
          }),
        message: 'Must be a valid URL',
      },
    },
    techs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tech',
      },
    ],
  },
  { timestamps: true }
);

// ---------------- Project Section Schema -------------------
const ProjectSectionSchema = new mongoose.Schema(
  {
    header_section: {
      type: String,
      required: true,
      trim: true,
    },
    description_section: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const Project = mongoose.model('Project', ProjectSchema);
const ProjectSection = mongoose.model('ProjectSection', ProjectSectionSchema);

module.exports = { Project, ProjectSection };
