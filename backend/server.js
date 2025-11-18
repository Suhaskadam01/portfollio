/* server.js */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const User = require('./models/User');
const Message = require('./models/Message');
const Project = require('./models/Project');
const Counter = require('./models/Counter');

const app = express();
app.use(express.json());
app.use(cors());
app.use('/public', express.static(path.join(__dirname, 'public')));

const auth = async (req,res,next)=>{
  const token = req.headers.authorization && req.headers.authorization.split(' ')[1];
  if(!token) return res.status(401).json({ error: 'No token' });
  try{
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.user = data; next();
  }catch(e){ return res.status(401).json({ error: 'Invalid token' }); }
};

app.post('/api/auth/register', async (req,res)=>{
  try{
    const { name, email, password } = req.body;
    if(!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    const exists = await User.findOne({ email });
    if(exists) return res.status(400).json({ error: 'User exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hash });
    await user.save();
    res.json({ message: 'Registered' });
  }catch(e){ res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/auth/login', async (req,res)=>{
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  }catch(e){ res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/contact', async (req,res)=>{
  try{
    const { name, email, subject, message } = req.body;
    if(!name || !email || !message) return res.status(400).json({ error: 'Missing fields' });
    const m = new Message({ name, email, subject, message });
    await m.save();
    if(process.env.SMTP_HOST){
      const nodemailer = require('nodemailer');
      try{
        const transport = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT||587),
          secure: process.env.SMTP_SECURE==='true',
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transport.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
          subject: 'Portfolio Contact: ' + (subject || 'New message'),
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`
        });
      }catch(err){
        console.log('Email failed', err.message);
      }
    }
    res.json({ message: 'Saved' });
  }catch(e){ res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/projects', async (req,res)=>{
  const projects = await Project.find().sort({ createdAt: -1 });
  res.json({ projects });
});

app.post('/api/projects', auth, async (req,res)=>{
  try{
    const { title, description, link } = req.body;
    if(!title || !link) return res.status(400).json({ error: 'Missing fields' });
    const p = new Project({ title, description, link });
    await p.save();
    res.json({ message: 'Added', project: p });
  }catch(e){ res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/resume/download', async (req,res)=>{
  try{
    const key = 'resume_downloads';
    let counter = await Counter.findOne({ key });
    if(!counter){ counter = new Counter({ key, count: 0 }); }
    counter.count += 1;
    await counter.save();
    res.json({ count: counter.count });
  }catch(e){ res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/health', (req,res)=> res.json({ ok:true }));

const PORT = process.env.PORT || 3000;
async function start(){
  try{
    if(process.env.MONGO_URI) await mongoose.connect(process.env.MONGO_URI);
    app.listen(PORT, ()=> console.log('Server started on', PORT));
  }catch(e){ console.error('DB connect error', e.message); process.exit(1); }
}
start();