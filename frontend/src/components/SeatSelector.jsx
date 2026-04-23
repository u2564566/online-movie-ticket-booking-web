export default function SeatSelector({ rows, cols, booked = [], selected = [], onToggle }) {
  const rowLabels = Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i));
  return (
    <div>
      <div className="screen" />
      <div className="seat-grid">
        {rowLabels.map((r) => (
          <div key={r} className="seat-row">
            {Array.from({ length: cols }, (_, c) => {
              const seatId = `${r}${c + 1}`;
              const isBooked = booked.includes(seatId);
              const isSelected = selected.includes(seatId);
              return (
                <div
                  key={seatId}
                  className={`seat ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => !isBooked && onToggle(seatId)}
                >
                  {seatId}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
