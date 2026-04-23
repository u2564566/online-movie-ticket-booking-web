const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');

const createBooking = asyncHandler(async (req, res) => {
  const { showtimeId, seats, walletAddress } = req.body;
  if (!showtimeId || !Array.isArray(seats) || seats.length === 0) {
    res.status(400);
    throw new Error('showtimeId and seats[] are required');
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const showtime = await Showtime.findById(showtimeId).session(session);
    if (!showtime) {
      res.status(404);
      throw new Error('Showtime not found');
    }
    const conflict = seats.some((s) => showtime.bookedSeats.includes(s));
    if (conflict) {
      res.status(409);
      throw new Error('One or more seats are already booked');
    }

    showtime.bookedSeats.push(...seats);
    await showtime.save({ session });

    const booking = await Booking.create(
      [
        {
          user: req.user._id,
          showtime: showtime._id,
          seats,
          totalPrice: seats.length * showtime.pricePerSeat,
          status: 'pending',
          walletAddress: walletAddress || req.user.walletAddress || '',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    res.status(201).json(booking[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
});

const confirmBooking = asyncHandler(async (req, res) => {
  const { txHash, tokenIds } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not your booking');
  }
  booking.status = 'confirmed';
  if (txHash) booking.txHash = txHash;
  if (Array.isArray(tokenIds)) booking.tokenIds = tokenIds.map(String);
  await booking.save();
  res.json(booking);
});

const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate({ path: 'showtime', populate: { path: 'movie' } })
    .sort({ createdAt: -1 });
  res.json(bookings);
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not your booking');
  }
  if (booking.status === 'cancelled') {
    return res.json(booking);
  }
  const showtime = await Showtime.findById(booking.showtime);
  if (showtime) {
    showtime.bookedSeats = showtime.bookedSeats.filter((s) => !booking.seats.includes(s));
    await showtime.save();
  }
  booking.status = 'cancelled';
  await booking.save();
  res.json(booking);
});

module.exports = { createBooking, confirmBooking, myBookings, cancelBooking };
