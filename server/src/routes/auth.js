import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError } from '../middleware.js';

export const auth = Router();

function session(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  return { user: payload, token: jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' }) };
}

function credentials({ email, password } = {}) {
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email');
  if (typeof password !== 'string' || password.length < 6) throw new HttpError(400, 'Password needs 6 or more characters');
  return { email: email.toLowerCase(), password };
}

auth.post('/register', async (req, res) => {
  const { email, password } = credentials(req.body);
  const role = (await User.countDocuments()) === 0 ? 'admin' : 'staff';
  const user = await User.create({ email, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

auth.post('/login', async (req, res) => {
  const { email, password } = credentials(req.body);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
});
