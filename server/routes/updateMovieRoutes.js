const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

// GET route for updating a movie
router.get('/movies/update/:id', (req, res) => {
  const requestedId = req.params.id;
  Movie.findById(requestedId, (err, movie) => {
    if (!err && movie) {
      res.render('updateMovie', { movie });
    } else {
      res.status(404).send('Movie not found');
    }
  });
});

module.exports = router;