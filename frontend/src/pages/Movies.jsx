import { useEffect, useState } from 'react';
import api from '../api/client';
import MovieCard from '../components/MovieCard.jsx';

export default function Movies() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    api.get('/movies').then((r) => setMovies(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <h1>All Movies</h1>
      <div className="grid">
        {movies.map((m) => (
          <MovieCard key={m._id} movie={m} />
        ))}
      </div>
    </>
  );
}
