import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { parseEther } from 'ethers';
import api from '../api/client';
import SeatSelector from '../components/SeatSelector.jsx';
import { useWeb3 } from '../context/Web3Context.jsx';

export default function Booking() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const { account, contract, citContract } = useWeb3();

  const [showtime, setShowtime] = useState(null);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/showtimes/${showtimeId}`).then((r) => setShowtime(r.data));
  }, [showtimeId]);

  if (!showtime) return <p>Loading…</p>;

  const toggle = (seatId) => {
    setSelected((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const totalPrice = selected.length * showtime.pricePerSeat;
  const citPerSeat = showtime.pricePerSeat; // 250 CIT per seat

  const book = async () => {
    if (selected.length === 0) return toast.error('Select at least one seat');
    setBusy(true);
    try {
      const { data: booking } = await api.post('/bookings', {
        showtimeId,
        seats: selected,
        walletAddress: account || undefined,
      });

      let txHash = '';
      let tokenIds = [];

      if (contract && citContract && account) {
        const totalCit = citPerSeat * selected.length;
        // Approve CIT spending
        const approveTx = await citContract.approve(contract.target, totalCit);
        await approveTx.wait();
        // Small delay to ensure nonce update
        await new Promise(resolve => setTimeout(resolve, 100));
        toast.success('CIT approved for spending');

        const tokenUri = `data:application/json,${encodeURIComponent(
          JSON.stringify({
            name: `${showtime.movie.title} Ticket`,
            description: `Seats: ${selected.join(', ')}`,
            bookingId: booking._id,
          })
        )}`;
        const tx = await contract.mintBatch(account, showtime._id, selected, citPerSeat, tokenUri);
        const receipt = await tx.wait();
        txHash = receipt.hash;
        tokenIds = receipt.logs
          .map((log) => {
            try {
              return contract.interface.parseLog(log);
            } catch {
              return null;
            }
          })
          .filter((ev) => ev && ev.name === 'TicketMinted')
          .map((ev) => ev.args.tokenId.toString());
        toast.success('Tickets minted on-chain!');
      } else {
        toast('No wallet connected — booking saved off-chain only.', { icon: 'ℹ️' });
      }

      await api.put(`/bookings/${booking._id}/confirm`, { txHash, tokenIds });
      toast.success('Booking confirmed!');
      navigate('/my-bookings');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || err.message || 'Booking failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1>{showtime.movie?.title}</h1>
      <div className="meta">
        {showtime.theater} · {showtime.screen} ·{' '}
        {new Date(showtime.startsAt).toLocaleString()}
      </div>

      <SeatSelector
        rows={showtime.totalRows}
        cols={showtime.seatsPerRow}
        booked={showtime.bookedSeats}
        selected={selected}
        onToggle={toggle}
      />

      <div className="card" style={{ marginTop: 24 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div>Seats: {selected.join(', ') || '—'}</div>
            <div>Total: ₹{totalPrice} (+ {selected.length * citPerSeat} CIT)</div>
          </div>
          <div className="row">
            <button className="btn" onClick={book} disabled={busy || selected.length === 0}>
              {busy ? 'Processing…' : 'Book Tickets'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
