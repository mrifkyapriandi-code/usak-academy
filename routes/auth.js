import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByEmail, findUserById, createUser } from '../store.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'usak_academy_secret_key_2025';

export function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Semua field wajib diisi' });
    if (password.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter' });
    if (findUserByEmail(email)) return res.status(400).json({ error: 'Email sudah terdaftar' });

    const hashed = await bcrypt.hash(password, 10);
    const user = createUser({ name, email, password: hashed });
    const token = jwt.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      success: true, token,
      user: { id: user.id, name: user.name, email: user.email, plan: user.plan }
    });
  } catch (e) {
    console.error('Register error:', e);
    res.status(500).json({ error: 'Registrasi gagal' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email dan password wajib diisi' });

    const user = findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Email atau password salah' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Email atau password salah' });

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.json({
      success: true, token,
      user: { id: user.id, name: user.name, email: user.email, plan: user.plan }
    });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Login gagal' });
  }
});

router.get('/me', verifyToken, (req, res) => {
  const user = findUserById(req.userId);
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } });
});

export default router;
