const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    theater: { type: String, required: true },
    screen: { type: String, default: 'Screen 1' },
    startsAt: { type: Date, required: true },
    pricePerSeat: { type: Number, required: true, min: 0 },
    totalRows: { type: Number, default: 8 },
    seatsPerRow: { type: Number, default: 10 },
    bookedSeats: [{ type: String }],
  },
  { timestamps: true }
);

showtimeSchema.virtual('totalSeats').get(function () {
  return this.totalRows * this.seatsPerRow;
});

showtimeSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Showtime', showtimeSchema);
