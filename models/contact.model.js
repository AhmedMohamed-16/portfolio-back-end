const mongoose=require('mongoose')
const validator = require('validator');

// const ContactSchema=new mongoose.Schema({
//     header:{type:String,required:true,trim:true},
//     description:{type:String,required:true,trim:true},
//     contact_form:{type: mongoose.Schema.Types.ObjectId, ref: 'contactForm'},
//     contact_info:{type: mongoose.Schema.Types.ObjectId, ref: 'contactInfo'}
// },{
//     capped: { size: 1024, max: 1 },   
// })
// const ContactFormSchema=new mongoose.Schema({
//       name:{type:String,required:true,trim:true},
//     email:{type:String,required:true,trim:true,email:true} ,
//     project_type:{type:String,required:true,trim:true},
//     message:{type:String,required:true,trim:true},
//     send_message:{type:String,required:true,trim:true},
// },{
//     capped: { size: 1024, max: 1 }, 
// })
// const ContactInfoSchema=new mongoose.Schema({
//       header:{type:String,required:true,trim:true},
//     description:{type:String,required:true,trim:true,email:true},
//     contact_info_item:[{type: mongoose.Schema.Types.ObjectId, ref: 'contactInfoItem'}],
//     contact_info_social_link:[{type: mongoose.Schema.Types.ObjectId, ref: 'contactInfoSocialLink'}]
// },{
//     capped: { size: 1024, max: 1 },  
// })
// const ContactInfoItemSchema=new mongoose.Schema({
//     icon:{type:String,required:true,trim:true},
//     header:{type:String,required:true,trim:true},
//     description:{type:String,required:true,trim:true,email:true},
//     type:{type: String,
//         enum: {
//         values: ['email', 'phone','other'], // More detailed enum definition with custom message
//         message: '{VALUE} is not a valid type' // Custom error message for invalid values
//         },
//         required: true,
//       default: 'other' }
// })
// const ContactInfoSocialLinkSchema=new mongoose.Schema({
//     link: {
//           type: String,
//           required: [true, 'Social link is required'],
//           validate: {
//             validator: (value) =>
//               validator.isURL(value, {
//                 protocols: ['http', 'https'],
//                 require_tld: true,
//                 require_protocol: true,
//               }),
//             message: 'Must be a valid URL (http/https)',
//           },
//         },
//     svg:{type:String,required:true,trim:true}
// })

const ContactFormDataSchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,email:true,
        unique: true,   lowercase: true,   
        match: [/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/, 'Please fill a valid email address']},
    project_type:{type:String,required:true,trim:true},
    message:{type:String,required:true,trim:true},
    
})
const ContactSchema = new mongoose.Schema({
  header_section: { type: String, required: true },
  description_section: { type: String, required: true },
  contact_form: {
    name: String,
    email: String,
    project_type: String,
    message: String,
    send_message: String
  },
  contact_info: {
    header: String,
    description: String,
    contact_info_item: [
      {
        icon: String,
        header: String,
        description: String,
        type: { type: String, enum: ["email","phone","other"], default: "other" }
      }
    ],
    contact_info_social_link: [
      { link: {
          type: String,
          required: [true, 'Social link is required'],
          validate: {
            validator: (value) =>
              validator.isURL(value, {
                protocols: ['http', 'https'],
                require_tld: true,
                require_protocol: true,
              }),
            message: 'Must be a valid URL (http/https)',
          },
        }
        , svg: String }
    ]
  }
}, { capped: { size: 1024, max: 1 } });


   // Create the model and ensure it's a capped collection with max: 1
    const Contact = mongoose.model('contact', ContactSchema);
    // const ContactForm = mongoose.model('contactForm', ContactFormSchema);
    // const ContactInfo = mongoose.model('ContactInfo', ContactInfoSchema);
    // const ContactInfoItem = mongoose.model('contactInfoItem', ContactInfoItemSchema);
    // const ContactInfoSocialLink = mongoose.model('contactInfoSocialLink', ContactInfoSocialLinkSchema);
    const ContactFormData = mongoose.model('contactFormData', ContactFormDataSchema);

    module.exports={
        Contact:Contact,
        // ContactForm:ContactForm,
        // ContactInfo:ContactInfo,
        // ContactInfoItem:ContactInfoItem,
        // ContactInfoSocialLink:ContactInfoSocialLink,
        ContactFormData:ContactFormData
    }