import express from 'express';
import { recordQuiz, getHistory, getStats, getActivities, getLeaderboard } from '../store.js';
import { verifyToken } from './auth.js';

const router = express.Router();

router.post('/save', verifyToken, (req, res) => {
  try {
    const { quizTitle, score, totalQuestions, durationSeconds } = req.body;
    if (!quizTitle || score === undefined || !totalQuestions)
      return res.status(400).json({ error: 'Field tidak lengkap' });
    const result = recordQuiz(req.userId, { quizTitle, score, totalQuestions, durationSeconds });
    res.json({ success: true, result });
  } catch (e) {
    console.error('Save quiz error:', e);
    res.status(500).json({ error: 'Gagal menyimpan hasil' });
  }
});

router.get('/history', verifyToken, (req, res) => {
  res.json({ success: true, results: getHistory(req.userId) });
});

router.get('/stats', verifyToken, (req, res) => {
  res.json({ success: true, stats: getStats(req.userId) || {}, recentActivities: getActivities(req.userId) });
});

router.get('/leaderboard', (req, res) => {
  res.json({ success: true, leaderboard: getLeaderboard() });
});

export default router;
