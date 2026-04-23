# CineChain — Online Movie Ticket Booking

Full-stack movie ticket booking application with blockchain-backed NFT tickets.

- **Frontend**: React (Vite) + React Router + ethers.js + axios
- **Backend**: Node.js + Express + Mongoose (MongoDB Atlas) + JWT auth
- **Blockchain**: Hardhat + Solidity 0.8.24 + OpenZeppelin ERC-721

```
new-project/
├── frontend/     Vite React app (port 5173)
├── backend/      Express REST API (port 5000)
└── blockchain/   Hardhat project with MovieTicket NFT
```

---

## 1. Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (URI provided below)
- MetaMask browser extension for on-chain ticket minting

## 2. Setup — Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and replace <db_password> with your actual Atlas password
npm run seed         # optional: inserts sample movies + admin user
npm run dev
```

API runs at `http://localhost:5000/api`. Seed creates an admin user:
`admin@demo.com` / `admin123`.

### Atlas URI

The URI is pre-configured in `.env.example`. Just swap `<db_password>` for the real password:

```
mongodb://suman:YOUR_PASSWORD@ac-gaj2up3-shard-00-00.omafsav.mongodb.net:27017,...
```

### Endpoints

| Method | Path                        | Auth  | Description              |
| ------ | --------------------------- | ----- | ------------------------ |
| POST   | /api/auth/register          | —     | Create account           |
| POST   | /api/auth/login             | —     | Login                    |
| GET    | /api/auth/me                | user  | Get current user         |
| PUT    | /api/auth/wallet            | user  | Save wallet address      |
| GET    | /api/movies                 | —     | List movies              |
| GET    | /api/movies/:id             | —     | Get movie                |
| POST   | /api/movies                 | admin | Create movie             |
| GET    | /api/showtimes?movie=:id    | —     | List showtimes           |
| GET    | /api/showtimes/:id          | —     | Get showtime             |
| POST   | /api/showtimes              | admin | Create showtime          |
| POST   | /api/bookings               | user  | Book seats (pending)     |
| PUT    | /api/bookings/:id/confirm   | user  | Confirm with tx hash     |
| GET    | /api/bookings/mine          | user  | My bookings              |
| DELETE | /api/bookings/:id           | user  | Cancel booking           |

## 3. Setup — Blockchain

```bash
cd blockchain
npm install
cp .env.example .env   # only needed for Sepolia deploys

# Start a local Hardhat node in one terminal
npx hardhat node

# In another terminal, deploy the contract
npm run deploy:localhost
```

The deploy script writes the contract address + ABI to
`frontend/src/contracts/MovieTicket.json`, so the frontend picks it up automatically.

Run tests:

```bash
npm test
```

For Sepolia deployment, set `SEPOLIA_RPC_URL` and `PRIVATE_KEY` in `.env`, then:

```bash
npm run deploy:sepolia
```

## 4. Setup — Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### MetaMask Configuration for Local Hardhat

1. Add network: `http://127.0.0.1:8545`, chainId `31337`, currency `ETH`.
2. Import a Hardhat account private key (printed when you ran `npx hardhat node`).

## 5. End-to-end Flow

1. Start Mongo-connected backend → `cd backend && npm run dev`
2. Start Hardhat node → `cd blockchain && npx hardhat node`
3. Deploy contract → `cd blockchain && npm run deploy:localhost`
4. Start frontend → `cd frontend && npm run dev`
5. In browser: register → connect MetaMask → pick a movie → select seats → Book.
   - The backend reserves the seats.
   - The contract mints one NFT per seat.
   - The booking is marked `confirmed` with the transaction hash and token IDs.

## Notes

- The backend uses Mongoose transactions for seat booking, which require a replica set — MongoDB Atlas meets that requirement by default.
- The frontend gracefully falls back to off-chain-only booking if MetaMask is not available.
- Admin-only endpoints require `role: 'admin'` on the user — promote a user manually in Atlas or via the seed script.
