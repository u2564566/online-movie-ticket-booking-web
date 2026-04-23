const asyncHandler = require('express-async-handler');
const Showtime = require('../models/Showtime');

const listShowtimes = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.movie) filter.movie = req.query.movie;
  const showtimes = await Showtime.find(filter).populate('movie').sort({ startsAt: 1 });
  res.json(showtimes);
});

const getShowtime = asyncHandler(async (req, res) => {
  const showtime = await Showtime.findById(req.params.id).populate('movie');
  if (!showtime) {
    res.status(404);
    throw new Error('Showtime not found');
  }
  res.json(showtime);
});

const createShowtime = asyncHandler(async (req, res) => {
  const showtime = await Showtime.create(req.body);
  res.status(201).json(showtime);
});

const updateShowtime = asyncHandler(async (req, res) => {
  const showtime = await Showtime.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!showtime) {
    res.status(404);
    throw new Error('Showtime not found');
  }
  res.json(showtime);
});

const deleteShowtime = asyncHandler(async (req, res) => {
  const showtime = await Showtime.findByIdAndDelete(req.params.id);
  if (!showtime) {
    res.status(404);
    throw new Error('Showtime not found');
  }
  res.json({ message: 'Showtime deleted' });
});

module.exports = { listShowtimes, getShowtime, createShowtime, updateShowtime, deleteShowtime };
