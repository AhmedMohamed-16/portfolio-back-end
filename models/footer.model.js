const mongoose =require ('mongoose'); 
const validator = require('validator');
const FooterSchema=new mongoose.Schema({
 description:{type: String,  required: true,trim: true},
links:[{
      _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    url:{
        type: String,
        required: true,
        validate: {
            validator: (value) => {
                if (value.startsWith('mailto:')) return true; // allow mailto links
                return validator.isURL(value, {
                protocols: ['http', 'https'],
                require_protocol: true,
                });
            },
            message: 'Must be a valid URL (http/https or mailto)',
            }
,
      },
      name:{type: String,  required: true,trim: true}
}]
})

 const Footer = mongoose.model('footer',FooterSchema);
 module.exports=Footer