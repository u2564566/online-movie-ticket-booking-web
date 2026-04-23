const router = require('express').Router();
const {
  listShowtimes,
  getShowtime,
  createShowtime,
  updateShowtime,
  deleteShowtime,
} = require('../controllers/showtime.controller');
const { protect, admin } = require('../middleware/auth.middleware');

router.get('/', listShowtimes);
router.get('/:id', getShowtime);
router.post('/', protect, admin, createShowtime);
router.put('/:id', protect, admin, updateShowtime);
router.delete('/:id', protect, admin, deleteShowtime);

module.exports = router;
