const Movie = require('../models/Movie');

const increaseHits = async (req, res, next) => {
  try {
    const movieId = req.params.id;
    const movie = await Movie.findById(movieId);
    if (movie) {
      movie.hitCount = (movie.hitCount || 0) + 1;
      await movie.save();
    }
    next();
  } catch (error) {
    console.error("Error increasing hit count:", error);
    next(error);
  }
};

module.exports = increaseHits;