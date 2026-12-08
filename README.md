# Museo

A minimal, full-stack art ranking web app where users vote between pairs of uploaded artworks using an Elo rating system.

**Live Site:** [https://museo-sage-pi.vercel.app/](https://museo-sage-pi.vercel.app/)

## Features

- **Elo Matchmaking (`/`):** Pairs artworks with similar Elo ratings (starting within a 100-point window and expanding dynamically if needed).
- **Top 10 Leaderboard (`/top`):** Displays the highest-rated artworks ranked by Elo.
- **Image Upload & Watermarking (`/upload`):** Resizes uploads to a max width of 1000px, normalizes orientation with Sharp, and applies an automatic `© <uploader>` watermark before storing in Supabase Storage.
- **Vote Abuse Protection:** Combines per-minute IP rate limiting (`express-rate-limit`) with a 20-vote / 24-hour cap tracked via SHA-256 hashed IPs.

## Tech Stack

- **Frontend:** React, Vite, React Router (deployed on Vercel)
- **Backend:** Node.js, Express 5, Multer, Sharp (deployed on Render)
- **Database & Storage:** Supabase (PostgreSQL + Storage bucket)

## Project Structure

```text
museo/
├── backend/
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Vote.jsx
    │   │   ├── Top.jsx
    │   │   └── Upload.jsx
    │   ├── App.jsx
    │   └── config.js
    └── package.json
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/match` | Returns two artworks matched by similar Elo rating |
| `POST` | `/vote` | Records a vote and updates Elo ratings for winner & loser |
| `POST` | `/upload` | Processes, watermarks, and uploads a new artwork |
| `GET` | `/top` | Returns the top 10 artworks ordered by Elo |
| `GET` | `/images` | Returns all artworks |

## Running Locally

### Prerequisites
- Node.js
- A Supabase project with:
  - A public storage bucket named `arts`
  - An `images` table (`id`, `title`, `filename`, `uploader`, `elo`, `times_rated`)
  - A `vote_log` table (`ip_hash`, `created_at`)

### 1. Backend
```bash
cd backend
npm install
```

Create a `backend/.env` file:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
PORT=3000
```

Start the server:
```bash
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

> Note: Update [`frontend/src/config.js`](frontend/src/config.js) if you want the frontend to point to your local backend instead of the deployed API.