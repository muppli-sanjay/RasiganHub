const Movie = require('../models/Movie');
const Category = require('../models/Category');
const fileSizeFormatter = require('../utils/fileSizeFormatter');
const { saveUpload, removeUpload, signedUrlForKey } = require('../utils/storage');

const getOrderedCategories = async (order) =>
  (await Category.find({ name: { $in: order } })).sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));

exports.homepage = async (req, res) => {
  try {
    const limit = 5;
    const homeGenreOrder = ['Action', 'Comedy', 'Drama', 'Romance', 'Sci-Fi', 'Thriller'];

    const [categories, latest, action, drama, comedy] = await Promise.all([
      getOrderedCategories(homeGenreOrder),
      Movie.find({}).sort({ _id: -1 }).limit(limit),
      Movie.find({ category: 'Action' }).limit(limit),
      Movie.find({ category: 'Drama' }).limit(limit),
      Movie.find({ category: 'Comedy' }).limit(limit)
    ]);

    res.render('index', { title: 'RasiganHub - Home', categories, movies: { latest, action, drama, comedy } });
  } catch (error) {
    console.error('Error fetching homepage data:', error);
    res.status(500).send({ message: error.message || 'Error Occurred' });
  }
};

exports.exploreMovie = async (req, res) => {
  try {
    const { id: movieId } = req.params;
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).send({ message: "Movie not found" });
    }
    const infoSubmitObj = req.flash('infoSubmit'); // Add this to display flash message
    res.render('movie', { title: 'RasiganHub - Movie', movie, infoSubmitObj });
  } catch (error) {
    console.error("Error fetching movie:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.updateMovie = async (req, res) => {
  try {
    const { id: movieId } = req.params;
    const updatedMovie = {
      name: req.body.name,
      category: req.body.category,
      description: req.body.description,
      cast: Array.isArray(req.body.cast) ? req.body.cast : req.body.cast.split(',').map(member => member.trim())
    };

    const result = await Movie.findByIdAndUpdate(movieId, updatedMovie, { new: true });
    if (!result) {
      return res.status(404).send('Movie not found');
    }
    req.flash('infoSubmit', 'Movie updated successfully!');
    res.redirect(`/movie/${movieId}`);
  } catch (error) {
    console.error("Error updating movie:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const { id: movieId } = req.params;
    const result = await Movie.findByIdAndDelete(movieId);
    if (!result) {
      return res.status(404).send('Movie not found');
    }
    // remove the poster file too, unless another movie still uses it
    const stillUsed = await Movie.exists({ image: result.image });
    if (!stillUsed) await removeUpload(result.image);
    req.flash('infoSubmit', 'Movie deleted successfully!');
    res.redirect('/');
  } catch (error) {
    console.error("Error deleting movie:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.searchMovie = async (req, res) => {
  try {
    let searchTerm = req.body.searchTerm;
    let movie = await Movie.find({ $text: { $search: searchTerm, $diacriticSensitive: true } });
    res.render('search', { title: 'RasiganHub - Search', movie });
  } catch (error) {
    console.error("Error searching for movies:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreLatest = async (req, res) => {
  try {
    const limitNumber = 20;
    const movies = await Movie.find({}).sort({ _id: -1 }).limit(limitNumber);
    res.render('explore-latest', { title: 'RasiganHub - Explore Latest', movies });
  } catch (error) {
    console.error("Error fetching latest movies:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreRandom = async (req, res) => {
  try {
    const count = await Movie.countDocuments();
    const random = Math.floor(Math.random() * count);
    const movie = await Movie.findOne().skip(random).exec();
    res.render('explore-random', { title: 'RasiganHub - Explore Random', movie });
  } catch (error) {
    console.error("Error fetching random movie:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreCategories = async (req, res) => {
  try {
    const genreOrder = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy', 'Historical', 'Horror', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Western'];
    const categories = await getOrderedCategories(genreOrder);

    res.render('categories', { title: 'RasiganHub - Categories', categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).send({ message: error.message || 'Error Occurred' });
  }
};

exports.exploreCategoriesById = async (req, res) => {
  try {
    const { id: categoryName } = req.params;
    const limitNumber = 20;
    const categoryById = await Movie.find({ category: categoryName }).limit(limitNumber);
    res.render('categories', { title: 'RasiganHub - Categories', categoryById });
  } catch (error) {
    console.error("Error fetching category by name:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.submitMovie = (req, res) => {
  const infoErrorsObj = req.flash('infoErrors');
  const infoSubmitObj = req.flash('infoSubmit');
  res.render('submit-movie', { title: 'RasiganHub - Submit Movie', infoErrorsObj, infoSubmitObj });
};

exports.submitMovieOnPost = async (req, res) => {
  let savedImage;
  try {
    if (!req.files || !req.files.image) {
      throw new Error('Please choose a poster image.');
    }

    // local folder in development, private Backblaze B2 bucket in production
    savedImage = await saveUpload(req.files.image);

    const newMovie = new Movie({
      name: req.body.name,
      description: req.body.description,
      email: req.body.email,
      cast: Array.isArray(req.body.cast) ? req.body.cast : req.body.cast.split(',').map(actor => actor.trim()),
      category: req.body.category,
      image: savedImage,
      hitCount: req.body.hitCount || 0
    });

    await newMovie.save();

    req.flash('infoSubmit', 'Movie has been added.');
    res.redirect('/submit-movie');
  } catch (error) {
    if (savedImage) await removeUpload(savedImage); // don't leave an orphan poster behind
    req.flash('infoErrors', error.message);
    res.redirect('/submit-movie');
  }
};

// Poster from the private B2 bucket: redirect to a temporary signed URL.
exports.media = async (req, res) => {
  try {
    const url = await signedUrlForKey(req.params[0]);
    if (!url) return res.status(404).send('Not found');
    res.set('Cache-Control', 'public, max-age=3600');
    res.redirect(302, url);
  } catch (error) {
    console.error('Error signing media URL:', error);
    res.status(500).send('Could not load image');
  }
};

exports.getHitCount = async (req, res) => {
  try {
    const movieId = req.params.id;
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ hitCount: movie.hitCount || 0 });
  } catch (error) {
    console.error("Error fetching hit count:", error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.about = (req, res) => {
  const appInfo = {
    name: 'RasiganHub',
    description: "RasiganHub is a movie blog for people who love cinema. Browse films by category, search for a title, explore something random, and read or write reviews, from timeless classics to the latest releases.",
    purpose: "Built to be a friendly home for film fans: a place to find your next watch, revisit old favourites and share what you think about them."
  };

  const nameMeaning = [
    { part: 'Rasigan', text: "A Tamil word for a fan or a true enthusiast: someone who truly enjoys and appreciates the art, here the art of cinema." },
    { part: 'Hub', text: "One central place where movies, categories, reviews and recommendations all meet." }
  ];

  const authors = [
    { name: "Mupplisanjay", role: "Movie enthusiast", bio: "A passionate movie enthusiast with a knack for uncovering hidden cinematic gems." },
    { name: "Santhosh", role: "Action and sci-fi reviewer", bio: "A film buff who loves dissecting action-packed blockbusters and sci-fi epics." }
  ];

  const techStack = [
    'Node.js and Express.js for the server and routing',
    'MongoDB with Mongoose for movies and categories',
    'EJS templates with express-ejs-layouts',
    'Bootstrap 5 and Bootstrap Icons for styling',
    'express-session and connect-flash for sessions and flash messages',
    'express-fileupload for movie poster uploads',
    'method-override for PUT and DELETE from forms'
  ];

  const features = [
    'Browse movies by category',
    'Robust search powered by MongoDB text indexing',
    'Random and latest movie exploration',
    'Submit a movie with a poster image upload',
    'Update and delete existing entries',
    'Live hit count tracking for every movie',
    'Responsive design that works on phones and desktops'
  ];

  res.render('about', {
    title: 'RasiganHub - About',
    appInfo,
    nameMeaning,
    authors,
    techStack,
    features
  });
};

exports.contact = (req, res) => {
  const contacts = [
    {
      name: 'Mupplisanjay P',
      github: 'https://github.com/muppli-sanjay',
      email: 'mupplisanjay03@gmail.com',
      linkedin: 'https://www.linkedin.com/in/mupplisanjay-p03'
    },
    { name: 'Santhosh G', github: 'https://github.com/Santhosh-Gopinath', email: 'santhoshgopinath10@gmail.com', linkedin: 'https://www.linkedin.com/in/santhosh-gopinath-14817335b/' },
  ];
  res.render('contact', { title: 'RasiganHub - Contact', contacts });
};

module.exports = exports;