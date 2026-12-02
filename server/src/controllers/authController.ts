import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { CONFIG } from '../config/index.js';
import prisma from '../lib/prisma.js';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const { name, email, password } = parsed.data;

      const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (existing) {
        res.status(409).json({ error: 'User with this email already exists.' });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          password: hashedPassword,
          role: UserRole.USER
        },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      });

      const token = jwt.sign({ id: user.id, email: user.email }, CONFIG.JWT_SECRET, {
        expiresIn: '7d'
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: CONFIG.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      res.status(201).json({ user, token });
    } catch (err: any) {
      console.error('Registration error:', err);
      const msg = !process.env.DATABASE_URL
        ? 'Database is not configured on this server (missing DATABASE_URL).'
        : 'Internal server error during registration.';
      res.status(500).json({ error: msg });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const { email, password } = parsed.data;

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const matches = await bcrypt.compare(password, user.password);
      if (!matches) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = jwt.sign({ id: user.id, email: user.email }, CONFIG.JWT_SECRET, {
        expiresIn: '7d'
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: CONFIG.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      };

      res.json({ user: safeUser, token });
    } catch (err: any) {
      console.error('Login error:', err);
      const msg = !process.env.DATABASE_URL
        ? 'Database is not configured on this server (missing DATABASE_URL).'
        : 'Internal server error during login.';
      res.status(500).json({ error: msg });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie('token', {
      httpOnly: true,
      secure: CONFIG.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
      sameSite: 'lax'
    });
    res.json({ message: 'Logged out successfully.' });
  }

  static async me(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              progress: true,
              preparationPlans: true
            }
          }
        }
      });

      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }

      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch current user profile.' });
    }
  }
}

