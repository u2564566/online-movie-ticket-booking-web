const router = require('express').Router();
const {
  listMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movie.controller');
const { protect, admin } = require('../middleware/auth.middleware');

router.get('/', listMovies);
router.get('/:id', getMovie);
router.post('/', protect, admin, createMovie);
router.put('/:id', protect, admin, updateMovie);
router.delete('/:id', protect, admin, deleteMovie);

module.exports = router;
