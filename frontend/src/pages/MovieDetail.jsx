import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);

  useEffect(() => {
    api.get(`/movies/${id}`).then((r) => setMovie(r.data)).catch(() => {});
    api.get(`/showtimes?movie=${id}`).then((r) => setShowtimes(r.data)).catch(() => {});
  }, [id]);

  if (!movie) return <p>Loading…</p>;

  return (
    <div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        <img
          src={movie.posterUrl || 'https://via.placeholder.com/300x450?text=No+Poster'}
          alt={movie.title}
          style={{ width: 260, borderRadius: 12 }}
        />
        <div style={{ flex: 1 }}>
          <h1>{movie.title}</h1>
          <div className="row">
            {(movie.genre || []).map((g) => (
              <span key={g} className="badge">{g}</span>
            ))}
            <span className="badge">{movie.durationMinutes} min</span>
            <span className="badge">⭐ {movie.rating}</span>
          </div>
          <p style={{ marginTop: 16 }}>{movie.description}</p>
        </div>
      </div>

      <h2 style={{ marginTop: 32 }}>Available Showtimes</h2>
      {showtimes.length === 0 && <p>No showtimes scheduled yet.</p>}
      <div className="grid">
        {showtimes.map((s) => (
          <div key={s._id} className="card">
            <div style={{ fontWeight: 700 }}>{s.theater}</div>
            <div className="meta">{s.screen}</div>
            <div style={{ margin: '8px 0' }}>
              {new Date(s.startsAt).toLocaleString()}
            </div>
            <div className="badge">₹{s.pricePerSeat} / seat</div>
            <div style={{ marginTop: 12 }}>
              <Link className="btn" to={`/book/${s._id}`}>Select Seats</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
