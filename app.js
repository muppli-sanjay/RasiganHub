require('dotenv').config();

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const path = require('path');
const { posterSrc } = require('./server/utils/storage');

// Mongoose configuration
mongoose.set('strictQuery', true);

// Environment configuration
const app = express();
const port = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

const MONGO_URI = process.env.MONGO_URI ||
  (isProduction ? null : 'mongodb://localhost:27017/movieBlog');

const SESSION_SECRET = process.env.SESSION_SECRET ||
  (isProduction ? null : 'MovieBlogDevelopmentSecret');

// Validate production configuration
if (!MONGO_URI) {
  console.error('MONGO_URI is required in production.');
  process.exit(1);
}

if (!SESSION_SECRET) {
  console.error('SESSION_SECRET is required in production.');
  process.exit(1);
}

// Trust the hosting platform's reverse proxy
if (isProduction) {
  app.set('trust proxy', 1);
}

// MongoDB connection diagnostics
mongoose.connection.on('connected', () => {
  console.log('MongoDB connection established.');
});

mongoose.connection.on('disconnected', () => {
  console.error('MongoDB disconnected.');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected.');
});

mongoose.connection.on('error', err => {
  console.error('MongoDB runtime error:', err.message);
});

// Shared MongoDB connection promise
console.log('Connecting to MongoDB...');

const clientPromise = mongoose.connect(MONGO_URI, {
  maxPoolSize: 10
})
  .then(() => {
    console.log('MongoDB Connected');
    console.log('Database:', mongoose.connection.name);

    return mongoose.connection.getClient();
  });

// Health check (before session middleware)
app.get('/health', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cache-Control', 'no-store');

  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    ok: connected,
    status: connected ? 'OK' : 'Database disconnected'
  });
});

// Middleware setup
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.use(expressLayouts);

app.use(cookieParser(SESSION_SECRET));

// MongoDB-backed session storage
app.use(session({
  name: 'rasiganhub.sid',
  secret: SESSION_SECRET,
  saveUninitialized: false,
  resave: false,

  store: MongoStore.create({
    clientPromise,
    ttl: 24 * 60 * 60,
    autoRemove: 'native'
  }),

  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax'
  }
}));

app.use(flash());

// File upload configuration
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/',
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  abortOnLimit: true,
  responseOnLimit: 'The poster image is too large (maximum 5 MB).'
}));

app.use(methodOverride('_method'));

// View engine and layout
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');

// Available in every EJS view
app.locals.posterSrc = posterSrc;

// Application routes
const movieRoutes = require('./server/routes/movieRoutes.js');
const updateMovieRoutes = require('./server/routes/updateMovieRoutes.js');

app.use('/', movieRoutes);
app.use('/', updateMovieRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).send('Something went wrong on the server.');
});

// Start HTTP server immediately
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Listening on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('HTTP server is ready.');
});

// Handle initial MongoDB connection failure
clientPromise.catch(err => {
  console.error('================================');
  console.error('MongoDB Initial Connection Failed');
  console.error(err);
  console.error('================================');

  // Exit so the host can restart the failed application
  process.exit(1);
});
