const mongoose = require('mongoose');
const logSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true }, 
  password: { type: String, min: 6, max: 20, require: true},
  avatar: { type: String }
});

module.exports = mongoose.model('User', logSchema)