import express from 'express';
import db from '../db/db.js';
import { authenticate, authorizeRoles, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET COLLECTION REQUESTS (Filtered by role: Transporters see assigned/available; Suppliers see their own; Admins see all)
router.get('/requests', authenticate, (req, res) => {
  const user = req.user;
  const { status, wilaya } = req.query;

  let requests = db.find('collectionRequests', r => {
    if (user.role === 'supplier' && r.supplierId !== user.id) return false;
    if (user.role === 'transporter' && r.transporterId !== user.id && r.status !== 'pending') return false;
    if (status && r.status !== status) return false;
    if (wilaya && !r.wilaya.includes(wilaya)) return false;
    return true;
  });

  res.json({ success: true, count: requests.length, requests });
});

// CREATE NEW COLLECTION / PICKUP REQUEST
router.post('/requests', authenticate, (req, res) => {
  const {
    wasteCategory,
    estimatedWeightKg,
    pickupAddress,
    wilaya,
    scheduledDate,
    preferredTime,
    notes,
    beforePhoto
  } = req.body;

  const user = req.user;
  if (!estimatedWeightKg || !pickupAddress) {
    return res.status(400).json({ success: false, message: 'يرجى تحديد الوزن التقديري وعنوان الاستلام' });
  }

  const trackingNumber = `KH-COL-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
  const qrCodeVerification = `QR-COL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // Estimate logistics cost (~ 3.5 DZD per kg + fixed dispatch)
  const estimatedCostDzd = Math.round(parseFloat(estimatedWeightKg) * 3.5 + 2500);

  const newRequest = db.insert('collectionRequests', {
    trackingNumber,
    supplierId: user.id,
    supplierName: user.organizationName || user.name,
    phone: user.phone,
    wilaya: wilaya || user.wilaya || '07 - بسكرة',
    pickupAddress,
    wasteCategory: wasteCategory || 'مخلفات خشبية متنوعة',
    estimatedWeightKg: parseFloat(estimatedWeightKg),
    verifiedWeightKg: null,
    scheduledDate: scheduledDate || new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0],
    preferredTime: preferredTime || '10:00 صباحاً',
    status: 'pending', // pending, assigned, in_transit, weighed, completed, rejected
    transporterId: null,
    transporterName: null,
    assignedVehicle: null,
    estimatedCostDzd,
    qrCodeVerification,
    beforePhoto: beforePhoto || null,
    afterPhoto: null,
    rejectionReason: null,
    notes: notes || ''
  });

  logAudit('COLLECTION_REQUEST_CREATED', req, { requestId: newRequest.id, trackingNumber });

  res.status(201).json({
    success: true,
    message: 'تم تسجيل طلب جمع المخلفات بنجاح وإدراجه في جدول اللوجستيك العكسي!',
    request: newRequest
  });
});

// ASSIGN TRANSPORTER & VEHICLE
router.post('/requests/:id/assign', authenticate, authorizeRoles('admin', 'super_admin', 'transporter'), (req, res) => {
  const { transporterId, assignedVehicle, scheduledDate } = req.body;
  const request = db.findById('collectionRequests', req.params.id);
  if (!request) return res.status(404).json({ success: false, message: 'طلب الجمع غير موجود' });

  const assignedTransporterId = transporterId || req.user.id;
  const transporterUser = db.findById('users', assignedTransporterId);

  const updated = db.update('collectionRequests', req.params.id, {
    transporterId: assignedTransporterId,
    transporterName: transporterUser ? (transporterUser.organizationName || transporterUser.name) : 'الناقل المعتمد',
    assignedVehicle: assignedVehicle || 'شاحنة نقل مخصصة للمخلفات الخشبية',
    scheduledDate: scheduledDate || request.scheduledDate,
    status: 'assigned'
  });

  logAudit('COLLECTION_ASSIGNED', req, { requestId: req.params.id, transporterId: assignedTransporterId });

  res.json({
    success: true,
    message: 'تم إسناد مهمة الجمع وتعيين المركبة اللوجستية بنجاح!',
    request: updated
  });
});

// UPDATE COLLECTION STATUS & WEIGHING SLIP
router.put('/requests/:id/status', authenticate, (req, res) => {
  const { status, verifiedWeightKg, afterPhoto, rejectionReason } = req.body;
  const request = db.findById('collectionRequests', req.params.id);
  if (!request) return res.status(404).json({ success: false, message: 'طلب الجمع غير موجود' });

  const updates = { status };
  if (verifiedWeightKg) {
    updates.verifiedWeightKg = parseFloat(verifiedWeightKg);
    // Award eco points to supplier for verified weight (2 points per kg)
    const pointsAwarded = Math.round(parseFloat(verifiedWeightKg) * 2);
    const supplier = db.findById('users', request.supplierId);
    if (supplier) {
      db.update('users', supplier.id, {
        ecoPoints: (supplier.ecoPoints || 0) + pointsAwarded
      });
    }

    // Update global platform impact statistics
    const stats = db.getImpactStats();
    db.updateImpactStats({
      totalWasteRecoveredKg: stats.totalWasteRecoveredKg + parseFloat(verifiedWeightKg),
      co2AvoidedTons: parseFloat((stats.co2AvoidedTons + (parseFloat(verifiedWeightKg) * 1.8) / 1000).toFixed(2)),
      collectionsCompletedCount: stats.collectionsCompletedCount + 1
    });
  }

  if (afterPhoto) updates.afterPhoto = afterPhoto;
  if (rejectionReason) updates.rejectionReason = rejectionReason;

  const updated = db.update('collectionRequests', req.params.id, updates);

  logAudit('COLLECTION_STATUS_UPDATED', req, { requestId: req.params.id, status, verifiedWeightKg });

  res.json({
    success: true,
    message: 'تم تحديث حالة عملية الجمع وتسجيل بيانات الوزن!',
    request: updated
  });
});

// VERIFY QR CODE AT HANDOVER POINT (إثبات التسليم عبر رمز QR)
router.post('/verify-qr', authenticate, (req, res) => {
  const { qrCode } = req.body;
  if (!qrCode) return res.status(400).json({ success: false, message: 'رمز QR مطلوب' });

  const request = db.findOne('collectionRequests', r => r.qrCodeVerification === qrCode.trim());
  if (!request) {
    return res.status(404).json({ success: false, message: 'رمز QR غير مطابق لأي شحنة أو عملية جمع مسجلة' });
  }

  // Mark completed
  const updated = db.update('collectionRequests', request.id, {
    status: 'completed',
    handoverConfirmedAt: new Date().toISOString()
  });

  res.json({
    success: true,
    message: `تم التحقق بنجاح وتأكيد استلام الشحنة رقم [${request.trackingNumber}] بالرمز المشفر!`,
    request: updated
  });
});

// ROUTE OPTIMIZATION SUGGESTIONS (تجميع الطلبات وتحسين المسارات)
router.get('/route-optimization', authenticate, (req, res) => {
  const pendingRequests = db.find('collectionRequests', r => r.status === 'pending' || r.status === 'assigned');

  // Group by Wilaya & geographic proximity
  const clusters = {};
  pendingRequests.forEach(reqItem => {
    const key = reqItem.wilaya.slice(0, 2);
    if (!clusters[key]) clusters[key] = [];
    clusters[key].push(reqItem);
  });

  const routes = Object.keys(clusters).map(wCode => {
    const cluster = clusters[wCode];
    const totalWeight = cluster.reduce((sum, r) => sum + (r.verifiedWeightKg || r.estimatedWeightKg), 0);
    const estSavedKm = Math.round(cluster.length * 14.5);
    const estCo2SavedFromRouting = Math.round(estSavedKm * 0.28); // 0.28 kg CO2 per km saved by truck consolidation

    return {
      wilayaCode: wCode,
      regionName: cluster[0].wilaya,
      pickupsCount: cluster.length,
      totalLoadKg: totalWeight,
      recommendedVehicle: totalWeight > 5000 ? 'شاحنة 10 طن مزدوجة المحاور' : 'شاحنة 4.5 طن خفيفة للمدن',
      optimizedStops: cluster.map(c => ({
        id: c.id,
        trackingNumber: c.trackingNumber,
        address: c.pickupAddress,
        weightKg: c.estimatedWeightKg
      })),
      efficiencyGain: {
        estKmSaved: estSavedKm,
        co2SavedKg: estCo2SavedFromRouting
      }
    };
  });

  res.json({ success: true, routes });
});

export default router;
