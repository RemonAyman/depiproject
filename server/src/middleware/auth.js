import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
    if (!token) return res.status(401).json({ message: 'يلزم تسجيل الدخول' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.sub);
    if (!req.user) return res.status(401).json({ message: 'الحساب غير موجود' });
    next();
  } catch {
    return res.status(401).json({ message: 'جلسة الدخول غير صالحة' });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(payload.sub);
    }
  } catch {
    req.user = null;
  }
  next();
}

export const ownerOnly = (req, res, next) =>
  req.user?.role === 'owner'
    ? next()
    : res.status(403).json({ message: 'الصلاحية لصاحب الملعب فقط' });

export const adminOnly = (req, res, next) =>
  req.user?.role === 'admin'
    ? next()
    : res.status(403).json({ message: 'الصلاحية لإدارة المنصة فقط' });

export const ownerOrAdmin = (req, res, next) =>
  ['owner', 'admin'].includes(req.user?.role)
    ? next()
    : res.status(403).json({ message: 'الصلاحية لصاحب الملعب فقط' });
