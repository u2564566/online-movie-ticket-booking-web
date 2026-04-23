const router = require('express').Router();
const {
  createBooking,
  confirmBooking,
  myBookings,
  cancelBooking,
} = require('../controllers/booking.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, createBooking);
router.get('/mine', protect, myBookings);
router.put('/:id/confirm', protect, confirmBooking);
router.delete('/:id', protect, cancelBooking);

module.exports = router;
