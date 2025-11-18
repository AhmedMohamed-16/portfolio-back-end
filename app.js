const express= require('express')
const app = express()
const port = 3000
const mongoose =require ('mongoose'); 
const homeRoute=require('./routes/home.route')
const aboutRoute=require('./routes/about.route')
const projectRoute=require('./routes/project.route')
const skillRoute=require('./routes/skill.route')
const contactRoute=require('./routes/contact.route')
const footerRoute=require('./routes/footer.route')
mongoose.connect('mongodb://localhost:27017/portfolio')
const cors = require("cors");
const path = require('path');
app.use(cors({
  origin: "http://localhost:4200",
  methods: "GET,POST,PUT,DELETE,PATCH",
  credentials: true
}));

app.use(express.static(path.join(__dirname, '')));

app.use(express.json())
app.use('/home',homeRoute)
app.use('/about',aboutRoute)
app.use('/project',projectRoute)
app.use('/skill',skillRoute)
app.use('/contact',contactRoute)
app.use('/footer',footerRoute)

app.listen(port,()=>{
    console.log(`app listening on port ${port}`)
})