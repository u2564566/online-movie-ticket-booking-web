import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);

  const load = () => {
    api.get('/bookings/mine').then((r) => setBookings(r.data)).catch(() => {});
  };

  useEffect(load, []);

  const cancel = async (id) => {
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <div>
      <h1>My Bookings</h1>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      {bookings.map((b) => (
        <div key={b._id} className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ margin: 0 }}>{b.showtime?.movie?.title}</h3>
              <div className="meta">
                {b.showtime?.theater} ·{' '}
                {b.showtime?.startsAt && new Date(b.showtime.startsAt).toLocaleString()}
              </div>
              <div style={{ marginTop: 8 }}>
                Seats: <strong>{b.seats.join(', ')}</strong>
              </div>
              <div>Total: ₹{b.totalPrice}</div>
              <div className="row" style={{ marginTop: 8 }}>
                <span className="badge">{b.status}</span>
                {b.tokenIds?.length > 0 && (
                  <span className="badge">NFT IDs: {b.tokenIds.join(', ')}</span>
                )}
                {b.txHash && (
                  <span className="badge" title={b.txHash}>
                    tx: {b.txHash.slice(0, 10)}…
                  </span>
                )}
              </div>
            </div>
            {b.status !== 'cancelled' && (
              <button className="btn danger" onClick={() => cancel(b._id)}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
