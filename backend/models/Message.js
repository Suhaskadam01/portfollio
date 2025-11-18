const mongoose = require('mongoose');
const { Schema } = mongoose;
const MessageSchema = new Schema({
  name: String, email: String, subject: String, message: String
}, { timestamps: true });
module.exports = mongoose.model('Message', MessageSchema);
