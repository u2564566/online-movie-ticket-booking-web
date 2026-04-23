import { useEffect, useState } from 'react';
import api from '../api/client';
import MovieCard from '../components/MovieCard.jsx';

export default function Home() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    api.get('/movies').then((r) => setMovies(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <h1>Book Movie Tickets on the Blockchain</h1>
        <p>Every ticket is a verifiable NFT. No scalpers, no fakes.</p>
      </section>
      <h2>Now Showing</h2>
      <div className="grid">
        {movies.map((m) => (
          <MovieCard key={m._id} movie={m} />
        ))}
      </div>
    </>
  );
}
