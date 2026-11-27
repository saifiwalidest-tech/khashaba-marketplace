import express from 'express';
import db from '../db/db.js';
import { authenticate, authorizeRoles, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET CENTRAL ADMIN KPI & METRICS
router.get('/stats', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const users = db.find('users');
  const listings = db.find('wasteListings');
  const products = db.find('products');
  const orders = db.find('orders');
  const collections = db.find('collectionRequests');
  const verifications = db.find('professionalVerifications');
  const auditLogs = db.find('auditLogs');
  const impact = db.getImpactStats();

  const totalGmvDzd = orders.reduce((sum, o) => sum + (o.totalAmountDzd || 0), 0);
  const totalCommissionDzd = Math.round(totalGmvDzd * 0.05);

  const pendingVerifs = verifications.filter(v => v.status === 'pending');

  res.json({
    success: true,
    kpis: {
      totalUsers: users.length,
      usersByRole: {
        suppliers: users.filter(u => u.roles && u.roles.includes('supplier')).length,
        manufacturers: users.filter(u => u.roles && u.roles.includes('manufacturer')).length,
        transporters: users.filter(u => u.roles && u.roles.includes('transporter')).length,
        customers: users.filter(u => u.role === 'customer' || u.role === 'business_customer').length,
        admins: users.filter(u => u.role === 'admin' || u.role === 'super_admin').length
      },
      wasteListingsCount: listings.length,
      productsCount: products.length,
      ordersCount: orders.length,
      collectionsCount: collections.length,
      pendingVerificationsCount: pendingVerifs.length,
      totalGmvDzd,
      totalCommissionDzd,
      totalWasteDivertedKg: impact.totalWasteRecoveredKg,
      co2AvoidedTons: impact.co2AvoidedTons,
      recentAuditLogsCount: auditLogs.length
    }
  });
});

// GET ALL USERS FOR RBAC MANAGEMENT
router.get('/users', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const users = db.find('users').map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    roles: u.roles,
    organizationName: u.organizationName,
    wilaya: u.wilaya,
    isEmailVerified: u.isEmailVerified,
    isVerifiedPro: u.isVerifiedPro,
    commercialRegister: u.commercialRegister,
    ecoPoints: u.ecoPoints,
    membershipTier: u.membershipTier,
    createdAt: u.createdAt
  }));
  res.json({ success: true, count: users.length, users });
});

// UPDATE USER ROLES & STATUS
router.put('/users/:id', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const user = db.findById('users', req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'المستخدم غير موجود' });

  const { role, roles, isVerifiedPro, isEmailVerified } = req.body;
  const updates = {};
  if (role) updates.role = role;
  if (roles) updates.roles = roles;
  if (isVerifiedPro !== undefined) updates.isVerifiedPro = Boolean(isVerifiedPro);
  if (isEmailVerified !== undefined) updates.isEmailVerified = Boolean(isEmailVerified);

  const updated = db.update('users', req.params.id, updates);
  logAudit('ADMIN_USER_UPDATED', req, { targetUserId: req.params.id, updates });

  res.json({ success: true, message: 'تم تحديث صلاحيات وحالة المستخدم بنجاح!', user: updated });
});

// GET PENDING PROFESSIONAL VERIFICATIONS
router.get('/verifications', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const verifs = db.find('professionalVerifications');
  res.json({ success: true, verifications: verifs });
});

// APPROVE / REJECT PROFESSIONAL VERIFICATION (السجل التجاري والـ NIF)
router.post('/verifications/:id/decision', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const { decision, notes } = req.body; // 'approved' or 'rejected'
  const verif = db.findById('professionalVerifications', req.params.id);
  if (!verif) return res.status(404).json({ success: false, message: 'طلب التوثيق غير موجود' });

  const isApproved = decision === 'approved';
  db.update('professionalVerifications', req.params.id, {
    status: isApproved ? 'approved' : 'rejected',
    reviewedBy: req.user.name,
    reviewedAt: new Date().toISOString(),
    notes: notes || ''
  });

  // Update target user pro status
  db.update('users', verif.userId, {
    isVerifiedPro: isApproved,
    proVerificationStatus: isApproved ? 'approved' : 'rejected'
  });

  logAudit('PRO_VERIFICATION_DECISION', req, { verifId: req.params.id, decision });

  res.json({
    success: true,
    message: isApproved
      ? 'تم اعتماد التوثيق المهني للمؤسسة بنجاح ومنح شارة المورد/البائع الموثق!'
      : 'تم رفض طلب التوثيق وإشعار المؤسسة بالملاحظات لتصحيح الملف.'
  });
});

// GET AUDIT LOGS
router.get('/audit-logs', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  const logs = db.find('auditLogs');
  res.json({ success: true, count: logs.length, logs: logs.slice(-50).reverse() });
});

// GET & UPDATE PLATFORM SETTINGS
router.get('/settings', authenticate, authorizeRoles('admin', 'super_admin'), (req, res) => {
  res.json({ success: true, settings: db.getSettings() });
});

router.put('/settings', authenticate, authorizeRoles('super_admin'), (req, res) => {
  const updated = db.updateSettings(req.body);
  logAudit('PLATFORM_SETTINGS_UPDATED', req, req.body);
  res.json({ success: true, message: 'تم حفظ إعدادات المنصة بنجاح!', settings: updated });
});

export default router;
