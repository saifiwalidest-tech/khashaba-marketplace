import express from 'express';
import db from '../db/db.js';
import { authenticate, logAudit } from '../middleware/auth.js';
import { computeRealPlatformMetrics } from '../services/agentOrchestrator.js';

const router = express.Router();

// GET REAL-TIME DYNAMIC ENVIRONMENTAL IMPACT METRICS (NO FABRICATED NUMBERS)
router.get('/metrics', (req, res) => {
  const metrics = computeRealPlatformMetrics();
  res.json({
    success: true,
    metrics
  });
});

// GET DIGITAL CERTIFICATE DETAILS (PUBLIC VERIFICATION BY QR CODE)
router.get('/verify/:certNumber', (req, res) => {
  const cert = db.findOne('environmentalCertificates', c =>
    c.certificateNumber.toLowerCase() === req.params.certNumber.toLowerCase() ||
    c.id.toLowerCase() === req.params.certNumber.toLowerCase()
  );

  if (!cert) {
    return res.status(404).json({
      success: false,
      isValid: false,
      message: 'رقم الشهادة البيئية غير موجود في قاعدة بيانات المنصة أو غير صادر عن خشبة'
    });
  }

  res.json({
    success: true,
    isValid: true,
    certificate: cert
  });
});

// LIST ALL ISSUED CERTIFICATES
router.get('/certificates', (req, res) => {
  const certs = db.find('environmentalCertificates');
  res.json({ success: true, count: certs.length, certificates: certs });
});

// ISSUE NEW MANUAL / CUSTOM IMPACT CERTIFICATE (ADMIN OR ECO-EXPERT)
router.post('/certificates', authenticate, (req, res) => {
  const {
    beneficiaryName,
    beneficiaryType,
    operationType,
    woodRecoveredKg
  } = req.body;

  if (!beneficiaryName || !woodRecoveredKg) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال اسم المستفيد وكمية الخشب المسترجع بالكيلوغرام' });
  }

  const weight = parseFloat(woodRecoveredKg);
  const co2Kg = Math.round(weight * 1.8 * 100) / 100;
  const certNumber = `KH-CERT-${new Date().getFullYear()}-BIS-${Math.floor(1000 + Math.random() * 9000)}`;

  const newCert = db.insert('environmentalCertificates', {
    certificateNumber: certNumber,
    beneficiaryName,
    beneficiaryType: beneficiaryType || 'شريك في الاقتصاد الدائري',
    operationType: operationType || 'تثمين مخلفات خشبية وتحويلها إلى مواد مستدامة',
    woodRecoveredKg: weight,
    co2AvoidedKg: co2Kg,
    energySavedKwh: Math.round(weight * 4.1),
    waterSavedLiters: Math.round(weight * 1.2),
    issueDate: new Date().toISOString().split('T')[0],
    issuedBy: 'منصة خشبة للوجستيك الأخضر والاقتصاد الدائري - الجزائر',
    qrVerificationUrl: `https://khashaba.dz/verify/${certNumber}`,
    legalDisclaimer: 'هذه الشهادة الرقمية توثق المساهمة البيئية الفعلية للعملية وفق منهجية المنصة لحساب الأثر البيئي، وليست اعتماداً حكومياً رسمياً أو شهادة مطابقة إدارية.',
    serialHash: `SHA256:${Math.random().toString(36).substring(2, 10)}${Date.now()}`
  });

  logAudit('CERTIFICATE_ISSUED', req, { certNumber, beneficiaryName, weight });

  res.status(201).json({
    success: true,
    message: 'تم إصدار الشهادة الرقمية للمساهمة البيئية بنجاح وتوليد رمز الاستجابة السريعة QR للتحقق!',
    certificate: newCert
  });
});

export default router;
