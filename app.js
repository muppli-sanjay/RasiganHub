const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const mongoose = require('mongoose');
const methodOverride = require('method-override');

// Set strict query option for mongoose
mongoose.set('strictQuery', true);

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/movieBlog', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Create an Express application
const app = express();
const port = 5000;

// Middleware setup
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Added to support JSON requests (e.g., PUT from script.js)
app.use(express.static('public'));
app.use(expressLayouts);
app.use(cookieParser('MovieBlogSecure'));
app.use(session({
  secret: 'MovieBlogSecretSession',
  saveUninitialized: true,
  resave: true
}));
app.use(flash());
app.use(fileUpload());
app.use(methodOverride('_method'));

// Set view engine and layout
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');

// Define routes
const movieRoutes = require('./server/routes/movieRoutes.js');
const updateMovieRoutes = require('./server/routes/updateMovieRoutes.js');
app.use('/', movieRoutes);
app.use('/', updateMovieRoutes);

// Start the server
app.listen(port, () => {
  console.log(`Listening to port ${port}`);
  console.log(`Access your app at: http://localhost:${port}`);
});