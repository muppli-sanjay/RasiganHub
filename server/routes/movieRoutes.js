const express = require('express'); 
const router = express.Router();
const movieController = require('../controllers/movieController');
const increaseHits = require('../middleware/increasehits');

// App Routes 
router.get('/', movieController.homepage);
router.get('/movie/:id', increaseHits, movieController.exploreMovie);
router.put('/movies/update/:id', movieController.updateMovie); // Changed from /movie/:id to /movies/update/:id
router.delete('/movies/delete/:id', movieController.deleteMovie); // matches the form in updateMovie.ejs
router.post('/search', movieController.searchMovie);
router.get('/explore-latest', movieController.exploreLatest);
router.get('/explore-random', movieController.exploreRandom);
router.get('/categories', movieController.exploreCategories);
router.get('/categories/:id', movieController.exploreCategoriesById);
router.get('/submit-movie', movieController.submitMovie);
router.post('/submit-movie', movieController.submitMovieOnPost);
router.get('/api/movie/:id/hitcount', movieController.getHitCount);
router.get('/media/*', movieController.media); // private B2 posters (redirects to a signed URL)
router.get('/about', movieController.about);
router.get('/contact',movieController.contact)

module.exports = router;