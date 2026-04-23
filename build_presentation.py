"""Generate CineChain project presentation as .pptx."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

BG = RGBColor(0x0F, 0x10, 0x20)
CARD = RGBColor(0x17, 0x18, 0x33)
ACCENT = RGBColor(0x58, 0x65, 0xF2)
TEXT = RGBColor(0xEA, 0xEA, 0xF0)
MUTED = RGBColor(0xCF, 0xD2, 0xFF)
BORDER = RGBColor(0x2A, 0x2C, 0x56)

W, H = Inches(13.333), Inches(7.5)

prs = Presentation()
prs.slide_width = W
prs.slide_height = H

BLANK = prs.slide_layouts[6]


def fill(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color


def no_line(shape):
    shape.line.fill.background()


def add_rect(slide, x, y, w, h, color, rounded=False):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, x, y, w, h)
    fill(shape, color)
    no_line(shape)
    if rounded:
        shape.adjustments[0] = 0.08
    return shape


def add_text(slide, x, y, w, h, text, *, size=18, bold=False, color=TEXT,
             align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.05)
    tf.margin_top = tf.margin_bottom = Inches(0.02)
    tf.vertical_anchor = anchor
    lines = text.split("\n") if isinstance(text, str) else list(text)
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        run = p.add_run()
        run.text = line
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.color.rgb = color
        run.font.name = "Segoe UI"
    return tb


def add_bullets(slide, x, y, w, h, bullets, *, size=16, color=TEXT):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.05)
    for i, b in enumerate(bullets):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.space_after = Pt(6)
        run = p.add_run()
        run.text = f"•  {b}"
        run.font.size = Pt(size)
        run.font.color.rgb = color
        run.font.name = "Segoe UI"
    return tb


def new_slide(title=None, subtitle=None):
    s = prs.slides.add_slide(BLANK)
    add_rect(s, 0, 0, W, H, BG)
    add_rect(s, 0, 0, W, Inches(0.12), ACCENT)
    if title:
        add_text(s, Inches(0.6), Inches(0.35), Inches(12), Inches(0.7),
                 title, size=32, bold=True, color=TEXT)
    if subtitle:
        add_text(s, Inches(0.6), Inches(1.0), Inches(12), Inches(0.5),
                 subtitle, size=16, color=MUTED)
    return s


def card(slide, x, y, w, h, *, title=None, bullets=None, body=None):
    c = add_rect(slide, x, y, w, h, CARD, rounded=True)
    c.line.color.rgb = BORDER
    c.line.width = Pt(0.75)
    inner_x = x + Inches(0.25)
    inner_w = w - Inches(0.5)
    cy = y + Inches(0.2)
    if title:
        add_text(slide, inner_x, cy, inner_w, Inches(0.5), title,
                 size=18, bold=True, color=ACCENT)
        cy += Inches(0.55)
    if body:
        add_text(slide, inner_x, cy, inner_w, h - (cy - y) - Inches(0.2),
                 body, size=14, color=TEXT)
    if bullets:
        add_bullets(slide, inner_x, cy, inner_w, h - (cy - y) - Inches(0.2),
                    bullets, size=14)


# ---------- Slide 1: Title ----------
s = prs.slides.add_slide(BLANK)
add_rect(s, 0, 0, W, H, BG)
# Decorative accent band
add_rect(s, 0, Inches(2.9), W, Inches(1.7), CARD)
add_rect(s, 0, Inches(2.9), W, Inches(0.05), ACCENT)
add_text(s, Inches(0.8), Inches(3.1), Inches(11.7), Inches(0.8),
         "CineChain", size=56, bold=True, color=TEXT)
add_text(s, Inches(0.8), Inches(3.95), Inches(11.7), Inches(0.6),
         "Online Movie Ticket Booking with NFT Tickets", size=22, color=MUTED)
add_text(s, Inches(0.8), Inches(6.7), Inches(11.7), Inches(0.4),
         "React · Node/Express · MongoDB · Solidity · Hardhat",
         size=14, color=MUTED)

# ---------- Slide 2: Problem ----------
s = new_slide("The Problem", "Why another ticket booking app?")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(5.3),
     title="Traditional booking",
     bullets=[
         "Tickets are plain database rows",
         "No transferable proof of ownership",
         "Scalping & fake-ticket fraud",
         "Centralized venues control all history",
         "Users have no collectible asset",
     ])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(5.3),
     title="CineChain's take",
     bullets=[
         "Each seat = one ERC-721 NFT",
         "Ownership verifiable on-chain",
         "Ticket can be shown, transferred, kept",
         "Seat reservation still fast (off-chain)",
         "Mint only on confirmed booking",
     ])

# ---------- Slide 3: Architecture ----------
s = new_slide("Architecture", "Three services, one flow")

# Frontend box
card(s, Inches(0.6), Inches(2.0), Inches(3.8), Inches(4.5),
     title="Frontend", bullets=[
         "React + Vite",
         "React Router",
         "ethers.js v6",
         "axios (JWT header)",
         "Port 5173 / 5174",
     ])
# Backend box
card(s, Inches(4.8), Inches(2.0), Inches(3.8), Inches(4.5),
     title="Backend", bullets=[
         "Node.js + Express",
         "Mongoose (Atlas)",
         "JWT auth",
         "Seat-booking txn",
         "Port 5000",
     ])
# Chain box
card(s, Inches(9.0), Inches(2.0), Inches(3.8), Inches(4.5),
     title="Blockchain", bullets=[
         "Hardhat local node",
         "Solidity 0.8.24",
         "OpenZeppelin ERC-721",
         "MovieTicket contract",
         "Port 8545 / chainId 31337",
     ])

# Arrows-ish labels
add_text(s, Inches(4.4), Inches(4.0), Inches(0.4), Inches(0.4), "→",
         size=28, bold=True, color=ACCENT, align=PP_ALIGN.CENTER)
add_text(s, Inches(8.6), Inches(4.0), Inches(0.4), Inches(0.4), "→",
         size=28, bold=True, color=ACCENT, align=PP_ALIGN.CENTER)

add_text(s, Inches(0.6), Inches(6.7), Inches(12), Inches(0.4),
         "REST API over HTTP · JSON-RPC to chain · ethers.Contract from browser",
         size=13, color=MUTED, align=PP_ALIGN.CENTER)

# ---------- Slide 4: Tech Stack ----------
s = new_slide("Tech Stack")
card(s, Inches(0.6), Inches(1.8), Inches(4), Inches(5.3),
     title="Frontend",
     bullets=[
         "React 18",
         "Vite dev server",
         "React Router v6",
         "ethers 6.x",
         "axios + React Hot Toast",
         "Plain CSS (dark theme)",
     ])
card(s, Inches(4.8), Inches(1.8), Inches(4), Inches(5.3),
     title="Backend",
     bullets=[
         "Express 4",
         "Mongoose 8",
         "bcryptjs, jsonwebtoken",
         "express-async-handler",
         "dotenv, cors, morgan",
         "nodemon (dev)",
     ])
card(s, Inches(9.0), Inches(1.8), Inches(3.8), Inches(5.3),
     title="Blockchain",
     bullets=[
         "Hardhat 2.22",
         "Solidity 0.8.24 (Cancun)",
         "@openzeppelin/contracts 5",
         "hardhat-toolbox (tests)",
         "ERC-721 + enumerable",
     ])

# ---------- Slide 5: Data model ----------
s = new_slide("Data Model", "MongoDB collections")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(2.5),
     title="User",
     bullets=["name, email (unique), password hash",
              "role: 'user' | 'admin'",
              "walletAddress (optional)"])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(2.5),
     title="Movie",
     bullets=["title, description, genre[], language",
              "durationMinutes, rating, posterUrl",
              "releaseDate, isActive"])
card(s, Inches(0.6), Inches(4.5), Inches(6), Inches(2.5),
     title="Showtime",
     bullets=["movie ref, theater, screen, startsAt",
              "pricePerSeat, totalRows, seatsPerRow",
              "bookedSeats[] (seat ids)"])
card(s, Inches(6.8), Inches(4.5), Inches(6), Inches(2.5),
     title="Booking",
     bullets=["user, showtime, seats[], total",
              "status: pending | confirmed | cancelled",
              "txHash, tokenIds[]  (on confirm)"])

# ---------- Slide 6: Booking Flow ----------
s = new_slide("End-to-End Booking Flow")

steps = [
    ("1", "User picks seats", "Frontend loads showtime; SeatSelector filters booked seats."),
    ("2", "POST /bookings", "Backend starts a Mongoose transaction, validates seats, pushes into bookedSeats, creates pending Booking."),
    ("3", "Mint NFT", "Frontend calls MovieTicket.mintBatch(to, showtime, seats, uri) on Hardhat node via ethers.js."),
    ("4", "PUT /bookings/:id/confirm", "Backend stores txHash and parsed tokenIds; marks booking confirmed."),
    ("5", "My Bookings", "User sees seat + token ID; NFT is in their wallet."),
]
sy = Inches(1.8)
for idx, (n, title, body) in enumerate(steps):
    y = sy + Inches(idx * 1.05)
    # number badge
    badge = add_rect(s, Inches(0.6), y, Inches(0.8), Inches(0.8), ACCENT, rounded=True)
    badge.adjustments[0] = 0.5
    add_text(s, Inches(0.6), y, Inches(0.8), Inches(0.8), n,
             size=22, bold=True, color=TEXT, align=PP_ALIGN.CENTER,
             anchor=MSO_ANCHOR.MIDDLE)
    # title + body
    add_text(s, Inches(1.7), y + Inches(0.0), Inches(11), Inches(0.4),
             title, size=16, bold=True, color=TEXT)
    add_text(s, Inches(1.7), y + Inches(0.4), Inches(11), Inches(0.5),
             body, size=12, color=MUTED)

# ---------- Slide 7: Smart Contract ----------
s = new_slide("MovieTicket Contract", "ERC-721 NFTs, one per seat")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(5.3),
     title="Storage",
     bullets=[
         "tokenURIs: tokenId → metadata JSON URI",
         "ticketShowtime: tokenId → showtime id",
         "ticketSeat: tokenId → seat id",
         "Ownable: only owner can mint",
     ])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(5.3),
     title="mintBatch()",
     bullets=[
         "Accepts (to, showtime, seats[], uri, value)",
         "Loops seats[]; _safeMint per seat",
         "Emits TicketMinted(tokenId, owner, showtime, seat)",
         "Optional ETH payable (0.001 ETH per seat default)",
     ])

# ---------- Slide 8: Authentication ----------
s = new_slide("Authentication", "JWT + role-based access")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(5.3),
     title="Login/Register",
     bullets=[
         "POST /auth/register, /auth/login",
         "bcrypt password hash",
         "JWT signed for 7 days",
         "Stored in localStorage; axios interceptor adds header",
     ])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(5.3),
     title="Middleware",
     bullets=[
         "protect — verify JWT, load req.user",
         "admin — checks req.user.role === 'admin'",
         "Seed creates admin@demo.com (role: admin)",
         "Admin-only: create/update/delete movies + showtimes",
     ])

# ---------- Slide 9: Admin Panel ----------
s = new_slide("Admin Panel", "Full-hand UI for movies and showtimes")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(5.3),
     title="Movies",
     bullets=[
         "Create: title, genre, language, duration, rating",
         "Edit any movie in-place",
         "Toggle isActive flag",
         "Delete (with confirm)",
     ])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(5.3),
     title="Showtimes",
     bullets=[
         "Movie dropdown + theater/screen",
         "datetime-local picker for startsAt",
         "Price, rows, seats/row configurable",
         "Delete or edit any row",
     ])
add_text(s, Inches(0.6), Inches(6.95), Inches(12), Inches(0.4),
         "Route /admin, gated by AdminRoute (role === 'admin'). Link appears in navbar only for admins.",
         size=12, color=MUTED, align=PP_ALIGN.CENTER)

# ---------- Slide 10: Dev Loop ----------
s = new_slide("Developer Experience", "Three terminals, one flow")
add_rect(s, Inches(0.6), Inches(1.8), Inches(12.1), Inches(5.0), CARD, rounded=True)
code = (
    "# terminal 1 — local chain\n"
    "cd blockchain && npx hardhat node\n\n"
    "# terminal 2 — deploy contract (writes ABI to frontend)\n"
    "cd blockchain && npm run deploy:localhost\n\n"
    "# terminal 3 — backend (connects to Mongo Atlas)\n"
    "cd backend && npm run dev\n\n"
    "# terminal 4 — frontend\n"
    "cd frontend && npm run dev\n\n"
    "# seed sample data + admin user\n"
    "cd backend && npm run seed\n"
)
tb = add_text(s, Inches(0.9), Inches(2.0), Inches(11.6), Inches(4.8), code,
              size=15, color=TEXT)
for p in tb.text_frame.paragraphs:
    for run in p.runs:
        run.font.name = "Consolas"

# ---------- Slide 11: Challenges ----------
s = new_slide("Challenges Solved")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(2.5),
     title="`@` in Mongo password",
     body="Atlas password contained '@'. URI parser split at wrong '@'. Fix: URL-encode as %40 (or drop special chars).")
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(2.5),
     title="OpenZeppelin `mcopy`",
     body="OZ v5 uses the Cancun `mcopy` opcode. Hardhat defaulted to Paris EVM. Fix: evmVersion: 'cancun' in solidity settings.")
card(s, Inches(0.6), Inches(4.5), Inches(6), Inches(2.5),
     title="Port 5173 in use",
     body="Vite fell back to 5174; broke CORS against CLIENT_ORIGIN=5173. Fix: updated CLIENT_ORIGIN in backend .env.")
card(s, Inches(6.8), Inches(4.5), Inches(6), Inches(2.5),
     title="No MetaMask in dev",
     body="Removed MetaMask dependency. Frontend now signs with a Hardhat test private key via JsonRpcProvider + Wallet.")

# ---------- Slide 12: Future / Thanks ----------
s = new_slide("What's Next?")
card(s, Inches(0.6), Inches(1.8), Inches(6), Inches(5.3),
     title="Roadmap",
     bullets=[
         "Deploy contract to Sepolia testnet",
         "QR-code verifiable tickets at venue",
         "Secondary market (transfer NFTs)",
         "Seat availability over WebSocket",
         "Payment gateway (Stripe / UPI)",
     ])
card(s, Inches(6.8), Inches(1.8), Inches(6), Inches(5.3),
     title="Lessons",
     bullets=[
         "Mongo transactions need replica set (Atlas handles it)",
         "Keep ABI in one source of truth (frontend/contracts)",
         "Separate off-chain reservation from on-chain mint",
         "Make chain + DB optional fallback-friendly",
     ])

# Final slide — Thanks
s = prs.slides.add_slide(BLANK)
add_rect(s, 0, 0, W, H, BG)
add_rect(s, 0, Inches(3.0), W, Inches(1.5), CARD)
add_rect(s, 0, Inches(3.0), W, Inches(0.05), ACCENT)
add_text(s, Inches(0.8), Inches(3.2), Inches(11.7), Inches(0.8),
         "Thank You", size=52, bold=True, color=TEXT)
add_text(s, Inches(0.8), Inches(4.0), Inches(11.7), Inches(0.5),
         "Demo: http://localhost:5174   ·   admin@demo.com / admin123",
         size=16, color=MUTED)

out = "D:/new-project/CineChain-Presentation.pptx"
prs.save(out)
print("Saved:", out, "slides:", len(prs.slides.__iter__.__self__.__dict__.get('_sldIdLst', [])) or len(prs.slides._sldIdLst))
