const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/movieBlog', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));