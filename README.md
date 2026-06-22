# USAK Academy — Localhost (Siap Deploy)

Frontend + Backend jadi satu, berjalan di **satu port**. Tidak butuh build tools,
tidak ada dependency native — cukup Node.js.

## Jalankan di Localhost

```bash
npm install
npm start
```

Buka browser: **http://localhost:3001**

Frontend dan API dilayani dari URL yang sama, jadi tidak ada masalah CORS.
Data tersimpan di file `data.json` (dibuat otomatis).

## Struktur

```
backend/
├── server.js          → Express: melayani frontend + API
├── store.js           → Penyimpanan data (file JSON, tanpa DB native)
├── routes/
│   ├── auth.js        → register / login / me (JWT + bcrypt)
│   └── quiz.js        → simpan hasil / history / stats / leaderboard
├── public/
│   └── index.html     → Frontend (USAK Academy)
├── package.json
├── Procfile           → untuk Heroku/Railway
├── .env.example
└── data.json          → dibuat otomatis (jangan commit)
```

## API

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | /api/auth/register | - |
| POST | /api/auth/login | - |
| GET  | /api/auth/me | token |
| POST | /api/quiz/save | token |
| GET  | /api/quiz/history | token |
| GET  | /api/quiz/stats | token |
| GET  | /api/quiz/leaderboard | - |
| GET  | /api/health | - |

## Deploy

### Railway / Render (paling mudah)
1. Push folder ini ke GitHub.
2. Buat service baru, arahkan ke repo.
3. Build command: `npm install` · Start command: `npm start`.
4. Set env var `JWT_SECRET` (string acak panjang).
5. Selesai — frontend & API langsung jalan di domain yang diberikan.

### Heroku
```bash
heroku create usak-academy
heroku config:set JWT_SECRET=string_acak_panjang
git push heroku main
```
(`Procfile` sudah disediakan.)

## Catatan
- Frontend memakai path `/api` (relatif), jadi otomatis menyesuaikan domain — tidak perlu ubah kode saat deploy.
- `data.json` cocok untuk skala kecil-menengah. Jika perlu skala besar / multi-instance, ganti `store.js` ke PostgreSQL.
- Ganti `JWT_SECRET` sebelum produksi.
