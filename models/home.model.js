const mongoose =require ('mongoose'); 

const HomeSchema=new mongoose.Schema({
 logo:{type: String,  required: true,trim: true,uppercase: true,   minlength: 3,
    maxlength: 30, },
 header:{type:String,  required: true,trim: true,capitalize: true, minlength: 3,
    set: function(value) {
          if (typeof value === 'string') {
            return value.split(' ')
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                        .join(' ');
          }
          return value;
        }},
 tagline:{type:String,  required: true,trim: true,capitalize: true, minlength: 3,},
 project_section:{type: String,  required: true,trim: true,capitalize: true, minlength: 3},
 contact_section:{type: String,  required: true,trim: true,capitalize: true, minlength: 3},},
 {timestamps:true})

 const Home = mongoose.model('home',HomeSchema);
 module.exports=Home