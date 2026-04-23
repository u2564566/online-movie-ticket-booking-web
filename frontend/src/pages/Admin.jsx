import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

const emptyMovie = {
  title: '',
  description: '',
  genre: '',
  language: 'English',
  durationMinutes: 120,
  rating: 0,
  posterUrl: '',
  releaseDate: '',
  isActive: true,
};

const emptyShowtime = {
  movie: '',
  theater: '',
  screen: 'Screen 1',
  startsAt: '',
  pricePerSeat: 250,
  totalRows: 8,
  seatsPerRow: 10,
};

const toDatetimeLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function Admin() {
  const [movies, setMovies] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [movieForm, setMovieForm] = useState(emptyMovie);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [showtimeForm, setShowtimeForm] = useState(emptyShowtime);
  const [editingShowtimeId, setEditingShowtimeId] = useState(null);

  const load = async () => {
    const [m, s] = await Promise.all([api.get('/movies'), api.get('/showtimes')]);
    setMovies(m.data);
    setShowtimes(s.data);
  };

  useEffect(() => {
    load().catch(() => toast.error('Failed to load data'));
  }, []);

  const resetMovieForm = () => {
    setMovieForm(emptyMovie);
    setEditingMovieId(null);
  };

  const resetShowtimeForm = () => {
    setShowtimeForm(emptyShowtime);
    setEditingShowtimeId(null);
  };

  const submitMovie = async (e) => {
    e.preventDefault();
    const payload = {
      ...movieForm,
      genre: movieForm.genre
        ? movieForm.genre.split(',').map((g) => g.trim()).filter(Boolean)
        : [],
      durationMinutes: Number(movieForm.durationMinutes) || 0,
      rating: Number(movieForm.rating) || 0,
      releaseDate: movieForm.releaseDate || undefined,
    };
    try {
      if (editingMovieId) {
        await api.put(`/movies/${editingMovieId}`, payload);
        toast.success('Movie updated');
      } else {
        await api.post('/movies', payload);
        toast.success('Movie created');
      }
      resetMovieForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const editMovie = (m) => {
    setEditingMovieId(m._id);
    setMovieForm({
      title: m.title || '',
      description: m.description || '',
      genre: Array.isArray(m.genre) ? m.genre.join(', ') : '',
      language: m.language || 'English',
      durationMinutes: m.durationMinutes || 0,
      rating: m.rating || 0,
      posterUrl: m.posterUrl || '',
      releaseDate: m.releaseDate ? m.releaseDate.slice(0, 10) : '',
      isActive: m.isActive !== false,
    });
  };

  const removeMovie = async (id) => {
    if (!confirm('Delete this movie?')) return;
    try {
      await api.delete(`/movies/${id}`);
      toast.success('Movie deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const submitShowtime = async (e) => {
    e.preventDefault();
    const payload = {
      ...showtimeForm,
      pricePerSeat: Number(showtimeForm.pricePerSeat) || 0,
      totalRows: Number(showtimeForm.totalRows) || 0,
      seatsPerRow: Number(showtimeForm.seatsPerRow) || 0,
      startsAt: showtimeForm.startsAt ? new Date(showtimeForm.startsAt).toISOString() : undefined,
    };
    try {
      if (editingShowtimeId) {
        await api.put(`/showtimes/${editingShowtimeId}`, payload);
        toast.success('Showtime updated');
      } else {
        await api.post('/showtimes', payload);
        toast.success('Showtime created');
      }
      resetShowtimeForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const editShowtime = (s) => {
    setEditingShowtimeId(s._id);
    setShowtimeForm({
      movie: s.movie?._id || s.movie || '',
      theater: s.theater || '',
      screen: s.screen || 'Screen 1',
      startsAt: toDatetimeLocal(s.startsAt),
      pricePerSeat: s.pricePerSeat || 0,
      totalRows: s.totalRows || 8,
      seatsPerRow: s.seatsPerRow || 10,
    });
  };

  const removeShowtime = async (id) => {
    if (!confirm('Delete this showtime?')) return;
    try {
      await api.delete(`/showtimes/${id}`);
      toast.success('Showtime deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h1>Admin</h1>

      <section className="card">
        <h2>{editingMovieId ? 'Edit Movie' : 'New Movie'}</h2>
        <form onSubmit={submitMovie} className="admin-form">
          <input
            placeholder="Title"
            value={movieForm.title}
            onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
            required
          />
          <input
            placeholder="Genre (comma separated)"
            value={movieForm.genre}
            onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
          />
          <input
            placeholder="Language"
            value={movieForm.language}
            onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })}
          />
          <input
            type="number"
            placeholder="Duration (min)"
            value={movieForm.durationMinutes}
            onChange={(e) => setMovieForm({ ...movieForm, durationMinutes: e.target.value })}
          />
          <input
            type="number"
            step="0.1"
            placeholder="Rating 0–10"
            value={movieForm.rating}
            onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
          />
          <input
            placeholder="Poster URL"
            value={movieForm.posterUrl}
            onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })}
          />
          <input
            type="date"
            value={movieForm.releaseDate}
            onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
          />
          <textarea
            placeholder="Description"
            value={movieForm.description}
            onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
            rows={3}
          />
          <label className="row">
            <input
              type="checkbox"
              checked={movieForm.isActive}
              onChange={(e) => setMovieForm({ ...movieForm, isActive: e.target.checked })}
            />
            <span style={{ marginLeft: 8 }}>Active</span>
          </label>
          <div className="row">
            <button className="btn" type="submit">{editingMovieId ? 'Update' : 'Create'}</button>
            {editingMovieId && (
              <button type="button" className="btn secondary" onClick={resetMovieForm}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Movies ({movies.length})</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Language</th>
              <th>Duration</th>
              <th>Rating</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {movies.map((m) => (
              <tr key={m._id}>
                <td>{m.title}</td>
                <td>{m.language}</td>
                <td>{m.durationMinutes} min</td>
                <td>{m.rating}</td>
                <td>{m.isActive ? 'Yes' : 'No'}</td>
                <td className="row">
                  <button className="btn secondary" onClick={() => editMovie(m)}>Edit</button>
                  <button className="btn danger" onClick={() => removeMovie(m._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>{editingShowtimeId ? 'Edit Showtime' : 'New Showtime'}</h2>
        <form onSubmit={submitShowtime} className="admin-form">
          <select
            value={showtimeForm.movie}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, movie: e.target.value })}
            required
          >
            <option value="">-- Select movie --</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>{m.title}</option>
            ))}
          </select>
          <input
            placeholder="Theater"
            value={showtimeForm.theater}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, theater: e.target.value })}
            required
          />
          <input
            placeholder="Screen"
            value={showtimeForm.screen}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, screen: e.target.value })}
          />
          <input
            type="datetime-local"
            value={showtimeForm.startsAt}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, startsAt: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Price per seat"
            value={showtimeForm.pricePerSeat}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, pricePerSeat: e.target.value })}
          />
          <input
            type="number"
            placeholder="Rows"
            value={showtimeForm.totalRows}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, totalRows: e.target.value })}
          />
          <input
            type="number"
            placeholder="Seats per row"
            value={showtimeForm.seatsPerRow}
            onChange={(e) => setShowtimeForm({ ...showtimeForm, seatsPerRow: e.target.value })}
          />
          <div className="row">
            <button className="btn" type="submit">{editingShowtimeId ? 'Update' : 'Create'}</button>
            {editingShowtimeId && (
              <button type="button" className="btn secondary" onClick={resetShowtimeForm}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Showtimes ({showtimes.length})</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Movie</th>
              <th>Theater</th>
              <th>Screen</th>
              <th>Starts</th>
              <th>Price</th>
              <th>Seats</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {showtimes.map((s) => (
              <tr key={s._id}>
                <td>{s.movie?.title || '—'}</td>
                <td>{s.theater}</td>
                <td>{s.screen}</td>
                <td>{new Date(s.startsAt).toLocaleString()}</td>
                <td>₹{s.pricePerSeat}</td>
                <td>{s.totalRows}×{s.seatsPerRow}</td>
                <td className="row">
                  <button className="btn secondary" onClick={() => editShowtime(s)}>Edit</button>
                  <button className="btn danger" onClick={() => removeShowtime(s._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
