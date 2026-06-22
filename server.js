import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initStore } from './store.js';
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quiz.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// === API ROUTES ===
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'USAK Academy Backend is running' });
});

// === SERVE FRONTEND ===
// File HTML diletakkan di folder /public
const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR));

// Semua route non-API → kirim index.html (single page app)
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// === START ===
async function startServer() {
  try {
    
    initStore();

    app.listen(PORT, () => {
      console.log(`\n🚀 USAK Academy berjalan di: http://localhost:${PORT}`);
      console.log(`   Frontend  → http://localhost:${PORT}/`);
      console.log(`   API       → http://localhost:${PORT}/api`);
      console.log(`   Health    → http://localhost:${PORT}/api/health\n`);
      console.log(`Tekan Ctrl+C untuk berhenti.\n`);
    });
  } catch (error) {
    console.error('Gagal start server:', error);
    process.exit(1);
  }
}

startServer();
