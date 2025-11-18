const express=require('express')
const router=express.Router()
const {Skills,SkillItem}=require('../models/skills.model')
const Joi=require('joi')

const SkillItemSchema = Joi.object({
  name: Joi.string().trim().required(),
  experience_years: Joi.number().required(),
  progress_percent: Joi.number().min(0).max(100).required(),
});

const SkillSchema = Joi.object({
  header_section: Joi.string().trim(),
  description_section: Joi.string().trim(),
  name: Joi.string().trim().required(),
  skillItems: Joi.array().items(SkillItemSchema).optional(),
});
const SkillItemSchemaUpdate = Joi.object({ 
  name: Joi.string().trim(),
  experience_years: Joi.number(),
  progress_percent: Joi.number().min(0).max(100),
});  

const SkillSchemaUpdate = Joi.object({
  name: Joi.string().trim(),
  skillItems: Joi.array().items(SkillItemSchemaUpdate),
}).min(1);   // Must send at least one value to update

 
router.post('/', async (req, res) => {
  try {
   
    const { error, value } = SkillSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        message: 'Validation failed',
        details: error.details.map((d) => d.message),
      });
    }

    const { name, skillItems , header_section, description_section } = value;

    
    const skill = await Skills.create({ name,header_section, description_section });

    
    if (skillItems && skillItems.length > 0) {
      const createdItems = await Promise.all(
        skillItems.map(async (item) => {
          const newItem = await SkillItem.create({
            ...item,
            skill: skill._id,
          });
          return newItem._id;
        })
      );

      skill.items = createdItems;
      await skill.save();
    }

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill,
    });
  } catch (error) {
    console.error('Error creating skill:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.patch('/:id', async (req, res) => {
    
  try {
  const  {error,value}=SkillSchemaUpdate.validate(req.body, { abortEarly: false })
  if(error){
    return res.status(400).json({
      message: 'Validation failed',
      details: error.details.map((d) => d.message),
    });
  }
  
  const {id}=req.params
  const Skill = await Skills.findById(id);
  if (!Skill) return res.status(404).json({ message: 'Skill not found.' });
      // 🧠 Optional: Update items if provided
      if (value.skillItems ) {
        await SkillItem.deleteMany({ skill: id }); 
        const newSkillItems = await Promise.all(
          value.skillItems.map(async(item) => await SkillItem.create({ ...item, skill: id }))
        ); 
        value.items = newSkillItems.map((t) => t._id);
      }
     
      const { skillItems, ...updatedData } = value;

      const skill = await Skills.findByIdAndUpdate(id, updatedData, { new: true });
  
    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill,
    });
  } catch (error) {
    console.error('Error updating skill:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
})
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const skill = await Skills.findById(id).populate('items');
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }
    res.status(200).json({
      success: true,
      data: skill,
    });
  } catch (error) {
    console.error('Error fetching skill:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
})
router.get('',async (req,res)=>{
  try{
   const skills=await Skills.find({}).populate('items')
   res.status(200).json({success:true,message:'Skills fetched successfully',data:skills});

  }catch(error){
    console.error('Error fetching skills:', error);
    res.status(500).json({ message: error.message });
  }
})

router.delete('/:id',async (req,res)=>{
  try{
       const {id} =req.params
       const skill=await Skills.findByIdAndDelete(id)
       if(!skill) return res.status(404).json({success:false,message:'Skill not found'})
       res.status(200).json({success:true,message:'Skill deleted successfully',data:skill});
  }catch(error){
    console.error('Error deleting skill:', error);
    res.status(500).json({ message: error.message });
  }
})
///skill items
router.get('/:id/items',async (req,res)=>{
  try{
const {id}=req.params
const items= await SkillItem.find({skill:id})
 
if(items.length==0) return res.status(404).json({success:false,message:'Skill items not found'})
res.status(200).json({success:true,message:'Skill items fetched successfully',data:items});

}catch(error){
  console.error('Error fetching skill items:', error);
  res.status(500).json({ message: error.message });
}
})
///
router.get('/item/:id',async (req,res)=>{
  try{
const {id}=req.params
const item= await SkillItem.findById(id)
 
if(!item) return res.status(404).json({success:false,message:'Skill item not found'})
res.status(200).json({success:true,message:'Skill item fetched successfully',data:item});

}catch(error){
  console.error('Error fetching skill item:', error);
  res.status(500).json({ message: error.message });
}
})

//
router.patch('/item/:id',async (req,res)=>{
  try{
const {id}=req.params
const item= await SkillItem.findById(id)

if(!item) return res.status(404).json({success:false,message:'Skill item not found'})

const {error,value}=SkillItemSchemaUpdate.validate(req.body,{abortEarly:false})
if(error){
  return res.status(400).json({
    message: 'Validation failed',
    details: error.details.map((d) => d.message),
  });
}
console.log(value)  
const itemUpdated=await SkillItem.findByIdAndUpdate(id,value,{new:true})
res.status(200).json({success:true,message:'Skill item updated successfully',data:itemUpdated});

}catch(error){
  console.error('Error updated skill item:', error);
  res.status(500).json({ message: error.message });
}
})

///
router.post('/:id/item',async (req,res)=>{
  try{
    const {id}=req.params
const skill= await Skills.findById(id)

if(!skill) return res.status(404).json({success:false,message:'Skill  not found'})

const {error,value}=SkillItemSchema.validate(req.body,{abortEarly:false})
if(error){
  return res.status(400).json({
    message: 'Validation failed',
    details: error.details.map((d) => d.message),
  });
} 
const itemCreated=await SkillItem.create({...value,skill:skill._id})
console.log(itemCreated)
  skill.items.push(itemCreated._id)
  await skill.save()
res.status(200).json({success:true,message:'Skill item created successfully',data:itemCreated});

}catch(error){
  console.error('Error created skill item:', error);
  res.status(500).json({ message: error.message });
}
})
///
router.delete('/item/:id',async (req,res)=>{
  try{
    const {id}=req.params
    const item=await SkillItem.findByIdAndDelete(id)
    if(!item) return res.status(404).json({success:false,message:'Skill item not found'})
      const skill=await Skills.findById(item.skill)
    skill.items.shift(item._id)
    await skill.save()
    // Remove the skill item from the Skill
    res.status(200).json({success:true,message:'Skill item deleted successfully',data:item});
  }catch(error){
    console.error('Error deleting skill item:', error);
    res.status(500).json({ message: error.message });
  }
})
module.exports=router