const express = require('express'); 
const router = express.Router();
const movieController = require('../controllers/movieController');
const increaseHits = require('../middleware/increaseHits');

// App Routes 
router.get('/', movieController.homepage);
router.get('/movie/:id', increaseHits, movieController.exploreMovie);
router.put('/movies/update/:id', movieController.updateMovie); // Changed from /movie/:id to /movies/update/:id
router.delete('/movie/:id', movieController.deleteMovie); // Kept as is for now, can adjust if needed
router.post('/search', movieController.searchMovie);
router.get('/explore-latest', movieController.exploreLatest);
router.get('/explore-random', movieController.exploreRandom);
router.get('/categories', movieController.exploreCategories);
router.get('/categories/:id', movieController.exploreCategoriesById);
router.get('/submit-movie', movieController.submitMovie);
router.post('/submit-movie', movieController.submitMovieOnPost);
router.get('/api/movie/:id/hitcount', movieController.getHitCount);
router.get('/about', movieController.about);
router.get('/contact',movieController.contact)

module.exports = router;