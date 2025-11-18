const mongooes=require('mongoose'); 

const AboutSchema=new mongooes.Schema({
  header_section:{type: String,  required: true,trim: true,capitalize: true, minlength: 3},
    description_section:{type: String,  required: true},
    img:{type: String,  required: true},
    header:{type: String,  required: true,set: function(value) {
        if (typeof value === 'string') {
          return value.split(' ')
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                      .join(' ');
        }
        return value;
    }},
    content:{type: String,  required: true},
    
})
const About=mongooes.model('about',AboutSchema);


const mongoose = require('mongoose');

// 🧱 Tech Schema
const TechSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tech name is required'],
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project'
    },
  },
  { timestamps: true }
);

const Tech = mongoose.model('Tech', TechSchema);
module.exports = Tech;

module.exports={
    About: About,
    Tech:Tech}
