import express from 'express';
import db from '../db/db.js';
import { authenticate, authorizeRoles, logAudit } from '../middleware/auth.js';

const router = express.Router();

const DEFAULT_STAGES = [
  '1. جمع المخلفات واستلامها وتفريغها',
  '2. الفرز والتصنيف اليدوي والآلي',
  '3. إزالة الشوائب والمعادن بالفصل المغناطيسي',
  '4. الطحن وتوحيد حجم الحبيبات',
  '5. التجفيف وضبط نسبة الرطوبة عند 8%-10%',
  '6. إضافة المادة الرابطة النباتية البيئية',
  '7. التشكيل والكبس الهيدروليكي الحراري عند 180°م',
  '8. التبريد والتثبيت والتقطيع حسب المقاسات',
  '9. الاختبارات الميكانيكية والمعايرة المخبرية',
  '10. التصنيع والتجميع والتغليف النهائي والترميز بالـ QR للشحن'
];

// GET ALL PRODUCTION ORDERS
router.get('/orders', authenticate, (req, res) => {
  const orders = db.find('productionOrders');
  res.json({ success: true, count: orders.length, orders });
});

// CREATE NEW PRODUCTION BATCH ORDER
router.post('/orders', authenticate, authorizeRoles('manufacturer', 'admin', 'super_admin'), (req, res) => {
  const {
    productName,
    targetQuantityUnits,
    wasteConsumedKg,
    wasteSourceBatchIds,
    notes
  } = req.body;

  if (!productName || !targetQuantityUnits) {
    return res.status(400).json({ success: false, message: 'يرجى تحديد اسم المنتج والكمية المستهدفة' });
  }

  const batchNumber = `BATCH-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}-${Math.floor(100 + Math.random() * 900)}`;

  const stages = DEFAULT_STAGES.map((stName, idx) => ({
    nameAr: stName,
    status: idx === 0 ? 'in_progress' : 'pending',
    completedAt: null
  }));

  const newOrder = db.insert('productionOrders', {
    batchNumber,
    productName,
    targetQuantityUnits: parseInt(targetQuantityUnits),
    completedQuantityUnits: 0,
    wasteConsumedKg: wasteConsumedKg ? parseFloat(wasteConsumedKg) : 0,
    wasteSourceBatchIds: wasteSourceBatchIds || ['WST-LOT-BISKRA-07'],
    startDate: new Date().toISOString().split('T')[0],
    completionDate: null,
    currentStageIndex: 0,
    stages,
    lossRatePercent: 0,
    qcApprovalStatus: 'pending', // pending, in_testing, passed, rejected
    qcInspectorId: null,
    notes: notes || ''
  });

  logAudit('PRODUCTION_ORDER_CREATED', req, { batchNumber, targetQuantityUnits });

  res.status(201).json({
    success: true,
    message: `تم إنشاء أمر الإنتاج ودفعة التصنيع رقم [${batchNumber}] بنجاح وتفعيل مسار المراحل العشر!`,
    order: newOrder
  });
});

// UPDATE PRODUCTION STAGE
router.put('/orders/:id/advance-stage', authenticate, authorizeRoles('manufacturer', 'qc', 'admin', 'super_admin'), (req, res) => {
  const order = db.findById('productionOrders', req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'أمر الإنتاج غير موجود' });

  const { stageIndex, status, completedQuantityUnits, lossRatePercent, notes } = req.body;

  const currentIdx = stageIndex !== undefined ? parseInt(stageIndex) : order.currentStageIndex;
  const stages = [...order.stages];

  if (stages[currentIdx]) {
    stages[currentIdx].status = status || 'done';
    if (status === 'done') {
      stages[currentIdx].completedAt = new Date().toISOString();
      if (currentIdx + 1 < stages.length) {
        stages[currentIdx + 1].status = 'in_progress';
      }
    }
  }

  const isAllDone = stages.every(s => s.status === 'done');
  const updates = {
    stages,
    currentStageIndex: Math.min(stages.length - 1, currentIdx + (status === 'done' ? 1 : 0)),
    completionDate: isAllDone ? new Date().toISOString().split('T')[0] : order.completionDate
  };

  if (completedQuantityUnits !== undefined) updates.completedQuantityUnits = parseInt(completedQuantityUnits);
  if (lossRatePercent !== undefined) updates.lossRatePercent = parseFloat(lossRatePercent);
  if (notes) updates.notes = notes;

  const updated = db.update('productionOrders', req.params.id, updates);

  // If completed, update platform stats
  if (isAllDone) {
    const stats = db.getImpactStats();
    db.updateImpactStats({
      productsManufacturedCount: stats.productsManufacturedCount + (updated.completedQuantityUnits || 0)
    });
  }

  res.json({
    success: true,
    message: 'تم تحديث مرحلة الإنتاج وسجل التتبع بنجاح!',
    order: updated
  });
});

// RECORD QUALITY TEST RESULTS (مراقبة الجودة وفحوصات المخبر)
router.post('/quality-tests', authenticate, authorizeRoles('qc', 'admin', 'super_admin'), (req, res) => {
  const {
    batchNumber,
    productId,
    densityMeasuredKgM3,
    flexuralStrengthMeasuredMpa,
    moistureAbsorption24hPercent,
    thicknessSwellingPercent,
    formaldehydeEmissionMg100g,
    fireReactionClass,
    labCertificatePdf,
    finalVerdict
  } = req.body;

  if (!batchNumber) {
    return res.status(400).json({ success: false, message: 'رقم الدفعة مطلوب لتوثيق فحص الجودة' });
  }

  const inspector = req.user;
  const isConforming = !finalVerdict || !finalVerdict.includes('مرفوض');

  const testRecord = db.insert('qualityTests', {
    batchNumber,
    productId: productId || null,
    inspectorName: inspector.name,
    inspectorOrganization: inspector.organizationName || 'مخبر مراقبة الجودة والبيئة',
    testDate: new Date().toISOString().split('T')[0],
    densityMeasuredKgM3: parseFloat(densityMeasuredKgM3 || 680),
    densityStandard: '650 - 720 Kg/m³ (مطابقة IANOR)',
    flexuralStrengthMeasuredMpa: parseFloat(flexuralStrengthMeasuredMpa || 16.5),
    flexuralStandard: '≥ 15 MPa (مطابقة)',
    moistureAbsorption24hPercent: parseFloat(moistureAbsorption24hPercent || 8.0),
    moistureStandard: '≤ 12% (مطابقة)',
    thicknessSwellingPercent: parseFloat(thicknessSwellingPercent || 4.5),
    thicknessSwellingStandard: '≤ 10%',
    formaldehydeEmissionMg100g: parseFloat(formaldehydeEmissionMg100g || 1.1),
    formaldehydeStandard: '≤ 2.0 (تصنيف E0 بيئي فائق الأمان)',
    fireReactionClass: fireReactionClass || 'Class C-s2,d0',
    labCertificatePdf: labCertificatePdf || `/reports/LAB-${batchNumber}.pdf`,
    finalVerdict: finalVerdict || (isConforming ? 'معتمد ومطابق للمعايير التقنية (Conforme)' : 'مرفوض')
  });

  // Update related production order status
  const order = db.findOne('productionOrders', o => o.batchNumber === batchNumber);
  if (order) {
    db.update('productionOrders', order.id, {
      qcApprovalStatus: isConforming ? 'passed' : 'rejected',
      qcInspectorId: inspector.id
    });
  }

  logAudit('QUALITY_TEST_RECORDED', req, { batchNumber, isConforming });

  res.status(201).json({
    success: true,
    message: isConforming
      ? 'تم اعتماد نتائج الاختبارات المخبرية وتأكيد مطابقة الدفعة لمعايير السلامة والمتانة!'
      : 'تم تسجيل نتائج الاختبار وتسجيل عدم المطابقة مع تجميد الدفعة.',
    testRecord
  });
});

// GET QUALITY TESTS FOR A BATCH
router.get('/quality-tests/:batchNumber', (req, res) => {
  const tests = db.find('qualityTests', t => t.batchNumber === req.params.batchNumber);
  res.json({ success: true, tests });
});

export default router;
