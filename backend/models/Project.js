const mongoose = require('mongoose');
const { Schema } = mongoose;
const ProjectSchema = new Schema({
  title: String, description: String, link: String
}, { timestamps: true });
module.exports = mongoose.model('Project', ProjectSchema);
