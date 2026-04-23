require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');
const Showtime = require('./models/Showtime');
const User = require('./models/User');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Promise.all([Movie.deleteMany({}), Showtime.deleteMany({})]);

  const movies = await Movie.insertMany([
    {
      title: 'Interstellar',
      description: 'A team of explorers travel through a wormhole in space.',
      genre: ['Sci-Fi', 'Drama'],
      language: 'English',
      durationMinutes: 169,
      rating: 8.6,
      posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
      releaseDate: new Date('2014-11-07'),
    },
    {
      title: 'Inception',
      description: 'A thief who enters the dreams of others.',
      genre: ['Action', 'Sci-Fi'],
      language: 'English',
      durationMinutes: 148,
      rating: 8.8,
      posterUrl: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
      releaseDate: new Date('2010-07-16'),
    },
    {
      title: 'Dune: Part Two',
      description: 'Paul Atreides unites with the Fremen.',
      genre: ['Sci-Fi', 'Adventure'],
      language: 'English',
      durationMinutes: 166,
      rating: 8.5,
      posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
      releaseDate: new Date('2024-03-01'),
    },
  ]);

  const now = Date.now();
  const showtimes = [];
  for (const movie of movies) {
    for (let i = 1; i <= 3; i++) {
      showtimes.push({
        movie: movie._id,
        theater: 'CineWorld Mumbai',
        screen: `Screen ${i}`,
        startsAt: new Date(now + i * 24 * 3600 * 1000),
        pricePerSeat: 250,
        totalRows: 8,
        seatsPerRow: 10,
        bookedSeats: [],
      });
    }
  }
  await Showtime.insertMany(showtimes);

  const adminEmail = 'admin@demo.com';
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: 'admin123',
      role: 'admin',
    });
    console.log('Admin user created: admin@demo.com / admin123');
  }

  console.log(`Inserted ${movies.length} movies and ${showtimes.length} showtimes.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
