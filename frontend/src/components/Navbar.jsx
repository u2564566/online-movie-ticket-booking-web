import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useWeb3 } from '../context/Web3Context.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { account } = useWeb3();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="brand">CineChain</Link>
      <nav className="row">
        <Link to="/movies">Movies</Link>
        {user && <Link to="/my-bookings">My Bookings</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {account && (
          <span className="badge">{account.slice(0, 6)}…{account.slice(-4)}</span>
        )}
        {user ? (
          <>
            <span className="badge">{user.name}</span>
            <button
              className="btn danger"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
