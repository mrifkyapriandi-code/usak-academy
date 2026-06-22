// Penyimpanan data sederhana berbasis file JSON (tanpa dependency native).
// Cocok untuk skala kecil-menengah. Untuk skala besar, ganti ke PostgreSQL.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');

const empty = { users: [], quizResults: [], userStats: [], activities: [], _seq: { user: 0, quiz: 0, act: 0 } };
let db = empty;

function load() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      // pastikan semua field ada
      db = { ...empty, ...db, _seq: { ...empty._seq, ...(db._seq || {}) } };
    } else {
      save();
    }
  } catch (e) {
    console.error('Gagal baca data.json, mulai kosong:', e.message);
    db = JSON.parse(JSON.stringify(empty));
  }
}

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

export function initStore() {
  load();
  console.log('✓ Penyimpanan siap (' + path.basename(DATA_FILE) + ')');
}

// ---- USERS ----
export function findUserByEmail(email) {
  return db.users.find(u => u.email.toLowerCase() === String(email).toLowerCase()) || null;
}
export function findUserById(id) {
  return db.users.find(u => u.id === id) || null;
}
export function createUser({ name, email, password, plan = 'Gratis' }) {
  const id = ++db._seq.user;
  const user = { id, name, email, password, plan, created_at: new Date().toISOString() };
  db.users.push(user);
  db.userStats.push({
    user_id: id, total_questions_done: 0, average_score: 0,
    total_tryouts: 0, streak_days: 0, last_activity_at: null
  });
  save();
  return user;
}
export function updateUserName(id, name) {
  const u = findUserById(id);
  if (u) { u.name = name; save(); }
  return u;
}

// ---- STATS ----
export function getStats(userId) {
  return db.userStats.find(s => s.user_id === userId) || null;
}
export function recordQuiz(userId, { quizTitle, score, totalQuestions, durationSeconds }) {
  const percentage = Math.round((score / totalQuestions) * 100);
  const passed = percentage >= 70;
  const qid = ++db._seq.quiz;
  db.quizResults.push({
    id: qid, user_id: userId, quiz_title: quizTitle, score,
    total_questions: totalQuestions, percentage,
    duration_seconds: durationSeconds || 0, passed,
    created_at: new Date().toISOString()
  });

  const s = getStats(userId);
  if (s) {
    const prevTotal = s.total_questions_done || 0;
    const newTotal = prevTotal + totalQuestions;
    s.average_score = Math.round(((s.average_score || 0) * prevTotal + percentage * totalQuestions) / newTotal);
    s.total_questions_done = newTotal;
    s.total_tryouts = (s.total_tryouts || 0) + 1;
    s.last_activity_at = new Date().toISOString();
  }

  const aid = ++db._seq.act;
  db.activities.push({
    id: aid, user_id: userId, activity_type: 'quiz',
    title: quizTitle, score: percentage + '%', created_at: new Date().toISOString()
  });
  save();
  return { id: qid, percentage, passed };
}
export function getHistory(userId, limit = 50) {
  return db.quizResults.filter(r => r.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
}
export function getActivities(userId, limit = 10) {
  return db.activities.filter(a => a.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
}
export function getLeaderboard(limit = 50) {
  return db.userStats
    .filter(s => s.total_tryouts > 0)
    .map(s => {
      const u = findUserById(s.user_id);
      return { id: s.user_id, name: u ? u.name : 'Anonim',
        average_score: s.average_score, total_questions_done: s.total_questions_done,
        total_tryouts: s.total_tryouts };
    })
    .sort((a, b) => b.average_score - a.average_score || b.total_tryouts - a.total_tryouts)
    .slice(0, limit);
}
