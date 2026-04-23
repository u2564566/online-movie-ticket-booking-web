const asyncHandler = require('express-async-handler');
const Movie = require('../models/Movie');

const listMovies = asyncHandler(async (_req, res) => {
  const movies = await Movie.find({ isActive: true }).sort({ releaseDate: -1 });
  res.json(movies);
});

const getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    res.status(404);
    throw new Error('Movie not found');
  }
  res.json(movie);
});

const createMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.create(req.body);
  res.status(201).json(movie);
});

const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!movie) {
    res.status(404);
    throw new Error('Movie not found');
  }
  res.json(movie);
});

const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) {
    res.status(404);
    throw new Error('Movie not found');
  }
  res.json({ message: 'Movie deleted' });
});

module.exports = { listMovies, getMovie, createMovie, updateMovie, deleteMovie };
