const Movie = require('../models/Movie');
const Category = require('../models/Category');
const fileSizeFormatter = require('../utils/fileSizeFormatter');

exports.homepage = async (req, res) => {
  try {
    const limitNumber = 5;
    const categories = await Category.find({}).limit(limitNumber);
    const latest = await Movie.find({}).sort({ _id: -1 }).limit(limitNumber);
    const action = await Movie.find({ category: 'Action' }).limit(limitNumber);
    const drama = await Movie.find({ category: 'Drama' }).limit(limitNumber);
    const comedy = await Movie.find({ category: 'Comedy' }).limit(limitNumber);

    const movies = { latest, action, drama, comedy };

    res.render('index', { title: 'Movie Blog - Home', categories, movies });
  } catch (error) {
    console.error("Error fetching homepage data:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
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
    res.render('movie', { title: 'Movie Blog - Movie', movie, infoSubmitObj });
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
    res.render('search', { title: 'Movie Blog - Search', movie });
  } catch (error) {
    console.error("Error searching for movies:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreLatest = async (req, res) => {
  try {
    const limitNumber = 20;
    const movies = await Movie.find({}).sort({ _id: -1 }).limit(limitNumber);
    res.render('explore-latest', { title: 'Movie Blog - Explore Latest', movies });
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
    res.render('explore-random', { title: 'Movie Blog - Explore Random', movie });
  } catch (error) {
    console.error("Error fetching random movie:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreCategories = async (req, res) => {
  try {
    const limitNumber = 20;
    const categories = await Category.find({}).limit(limitNumber);
    res.render('categories', { title: 'Movie Blog - Categories', categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.exploreCategoriesById = async (req, res) => {
  try {
    const { id: categoryName } = req.params;
    const limitNumber = 20;
    const categoryById = await Movie.find({ category: categoryName }).limit(limitNumber);
    res.render('categories', { title: 'Movie Blog - Categories', categoryById });
  } catch (error) {
    console.error("Error fetching category by name:", error);
    res.status(500).send({ message: error.message || "Error Occurred" });
  }
};

exports.submitMovie = (req, res) => {
  const infoErrorsObj = req.flash('infoErrors');
  const infoSubmitObj = req.flash('infoSubmit');
  res.render('submit-movie', { title: 'Movie Blog - Submit Movie', infoErrorsObj, infoSubmitObj });
};

exports.submitMovieOnPost = async (req, res) => {
  try {
    let imageUploadFile;
    let uploadPath;
    let newImageName;

    if (!req.files || Object.keys(req.files).length === 0) {
      console.log('No Files were uploaded.');
      return res.status(400).send('No files were uploaded.');
    }

    imageUploadFile = req.files.image;
    newImageName = Date.now() + imageUploadFile.name;
    uploadPath = require('path').resolve('./') + '/public/uploads/' + newImageName;

    imageUploadFile.mv(uploadPath, function (err) {
      if (err) return res.status(500).send(err);
    });

    const newMovie = new Movie({
      name: req.body.name,
      description: req.body.description,
      email: req.body.email,
      cast: Array.isArray(req.body.cast) ? req.body.cast : req.body.cast.split(',').map(actor => actor.trim()),
      category: req.body.category,
      image: newImageName,
      hitCount: req.body.hitCount || 0
    });

    await newMovie.save();

    req.flash('infoSubmit', 'Movie has been added.');
    res.redirect('/submit-movie');
  } catch (error) {
    req.flash('infoErrors', error.message);
    res.redirect('/submit-movie');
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
  const authors = [
    { name: "Mupplisanjay", bio: "A passionate movie enthusiast with a knack for uncovering hidden cinematic gems." },
    { name: "Santhosh", bio: "A film buff who loves dissecting action-packed blockbusters and sci-fi epics." },
    { name: "Nithish", bio: "A drama and comedy lover, always ready to share heartfelt reviews and witty insights." }
  ];

  const blogInfo = {
    description: "Movie Blog is a platform dedicated to movie lovers everywhere. Whether you're into heart-pounding action, thought-provoking dramas, laugh-out-loud comedies, or mind-bending sci-fi, we’ve got something for you. Our mission is to provide detailed reviews, insightful recommendations, and a space for enthusiasts to share their own movie experiences. From timeless classics to the latest releases, we explore it all with passion and curiosity.",
    purpose: "Our goal is to create a community where film fans can discover new movies, revisit old favorites, and engage with content that celebrates the art of cinema."
  };

  const projectInfo = {
    description: "This Movie Blog project is a full-stack web application built with Node.js, Express.js, and MongoDB. It features a dynamic, user-friendly interface powered by EJS templating and Bootstrap for styling. Users can browse movies by category, search for specific titles, submit their own reviews, and update or delete existing entries. The project includes real-time hit count tracking, file uploads for movie posters, and a responsive design that works across devices.",
    techStack: "Built with Node.js, Express.js, MongoDB (Mongoose), EJS, Bootstrap 5, JavaScript with middleware for session management (express-session), flash messages (connect-flash),file uploads (express-fileupload).",
    features: "Movie submission with image upload, Category browsing, Random movie exploration, Robust search functionality powered by MongoDB’s text indexing."
  };

  res.render('about', { 
    title: 'Movie Blog - About the Authors', 
    authors, 
    blogInfo, 
    projectInfo 
  });
};

exports.contact = (req, res) => {
  const contactDetails = [
    {
      name: "Mupplisanjay",
      instagram: "https://instagram.com/mupplisanjay",
      email: "mupplisanjay@example.com",
      linkedin: "https://linkedin.com/in/mupplisanjay"
    },
    {
      name: "Santhosh",
      instagram: "https://instagram.com/santhoshfilms",
      email: "santhosh@example.com",
      linkedin: "https://linkedin.com/in/santhosh"
    },
    {
      name: "Nithish",
      instagram: "https://instagram.com/nithishmovies",
      email: "nithish@example.com",
      linkedin: "https://linkedin.com/in/nithish"
    }
  ];
  res.render('contact', { title: 'Movie Blog - Contact Us', contactDetails });
};

module.exports = exports;