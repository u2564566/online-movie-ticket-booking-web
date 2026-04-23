const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    genre: [{ type: String }],
    language: { type: String, default: 'English' },
    durationMinutes: { type: Number, default: 120 },
    rating: { type: Number, default: 0, min: 0, max: 10 },
    posterUrl: { type: String, default: '' },
    trailerUrl: { type: String, default: '' },
    releaseDate: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
