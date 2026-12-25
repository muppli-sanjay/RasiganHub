require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const { posterSrc } = require('./server/utils/storage');

// Set strict query option for mongoose
mongoose.set('strictQuery', true);

// MongoDB Connection (set MONGO_URI in production, e.g. a MongoDB Atlas connection string)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/movieBlog';
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Create an Express application
const app = express();
const port = process.env.PORT || 5000; // hosts like Render provide PORT
const secret = process.env.SESSION_SECRET || 'MovieBlogSecretSession';

// Health check for the loading page (kept above the session middleware)
app.get('/health', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*'); // lets the static site read the reply
  res.set('Cache-Control', 'no-store');
  const ok = mongoose.connection.readyState === 1; // 1 = database connected
  res.status(ok ? 200 : 503).json({ ok });
});

// Middleware setup
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Added to support JSON requests (e.g., PUT from script.js)
app.use(express.static('public'));
app.use(expressLayouts);
app.use(cookieParser(secret));
app.use(session({
  secret,
  saveUninitialized: true,
  resave: true
}));
app.use(flash());
app.use(fileUpload({
  limits: { fileSize: 5 * 1024 * 1024 }, // posters up to 5 MB
  abortOnLimit: true,
  responseOnLimit: 'The poster image is too large (maximum 5 MB).'
}));
app.use(methodOverride('_method'));

// Set view engine and layout
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');

// Available in every view: <%= posterSrc(movie.image) %>
app.locals.posterSrc = posterSrc;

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
