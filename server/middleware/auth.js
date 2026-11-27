import jwt from 'jsonwebtoken';
import db from '../db/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'khashaba_algeria_green_secret_key_2026';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'مطلوب تسجيل الدخول للوصول إلى هذا الإجراء' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.findById('users', decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'المستخدم غير موجود' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'جلسة الدخول غير صالحة أو منتهية الصلاحية' });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'غير مصرح' });
    }

    const userRoles = req.user.roles || [req.user.role];
    const hasRole = allowedRoles.some(r => userRoles.includes(r) || req.user.role === 'super_admin');

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: `ليس لديك الصلاحيات الكافية لإتمام هذا الإجراء. الأدوار المطلوبة: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
}

export function logAudit(action, req, details = {}) {
  try {
    db.insert('auditLogs', {
      action,
      userId: req.user ? req.user.id : 'anonymous',
      userEmail: req.user ? req.user.email : null,
      ip: req.ip || req.connection.remoteAddress,
      details,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

export { JWT_SECRET };
