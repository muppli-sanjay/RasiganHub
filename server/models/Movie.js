const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const movieSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  email: { type: String, required: true },
  cast: { type: [String], required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  hitCount: { type: Number, default: 0 }
});

movieSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Movie', movieSchema);