import { Link } from 'react-router-dom';

export default function MovieCard({ movie }) {
  return (
    <div className="movie-card">
      <img
        src={movie.posterUrl || 'https://via.placeholder.com/300x450?text=No+Poster'}
        alt={movie.title}
      />
      <div className="body">
        <h3>{movie.title}</h3>
        <div className="meta">
          {(movie.genre || []).join(', ')} · {movie.language} · ⭐ {movie.rating}
        </div>
        <div className="actions">
          <Link className="btn" to={`/movies/${movie._id}`}>View Showtimes</Link>
        </div>
      </div>
    </div>
  );
}
