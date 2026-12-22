# Cheran Webinars – Client

React + Vite front end for the Cheran Webinar Certificate API (`server/`).

```bash
npm install
npm run dev        # http://localhost:5173
```

`.env` → `VITE_API_URL=http://localhost:5000/api` (server `CLIENT_URL` must be `http://localhost:5173`).

| Route | Who | What |
|---|---|---|
| `/` | public | Animated landing page, webinar list |
| `/register?webinar=<id>` | students | Register for a webinar |
| `/check-in/:token` | students | Target of the attendance QR code |
| `/verify/:certificateId` | public | Verify a certificate |
| `/login` | admin | Admin sign in (credentials from server `.env`) |
| `/admin` | admin | Overview, Webinars (+QR), Students, Certificates |
