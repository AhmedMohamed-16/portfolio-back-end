const mongoose= require('mongoose');
const SkillsSchema=new mongoose.Schema({
    header_section:{type: String, trim: true,capitalize: true, minlength: 3,},
    description_section:{type: String, trim: true},
    name:{type: String, required: true, trim: true,},
    items:[{type: mongoose.Schema.Types.ObjectId, ref: 'skillItem'}]
})
const SkillItemSchema=new mongoose.Schema({
    name:{type: String, required: [true, 'The "name" for Item skill field is required.'], trim: true,
        set: function(value) {
          if (typeof value === 'string') {
            return value.split(' ')
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                        .join(' ');
          }
          return value;
        }},
    experience_years:{type: Number, required: [ true, 'The "experience_years" for Item skill field is required.']},
    progress_percent:{type: Number, required: [ true, 'The "progress_percent" for Item skill field is required.']},
    skill:{type: mongoose.Schema.Types.ObjectId, ref: 'skills',required: true}

})

const Skills=mongoose.model('skills',SkillsSchema);
const SkillItem=mongoose.model('skillItem',SkillItemSchema);
module.exports={
    Skills:Skills,
    SkillItem:SkillItem
}