import express from 'express';
import db from '../db/db.js';
import { authenticate, logAudit } from '../middleware/auth.js';

const router = express.Router();

const DEFAULT_TIMELINE = [
  { status: 'order_placed', title: 'تم استلام الطلب وتأكيد المواصفات', done: true },
  { status: 'payment_confirmed', title: 'تأكيد الدفع الإلكتروني أو التسبيق التعاقدي', done: false },
  { status: 'preparation', title: 'تحضير المواد الخشبية الأولية والفرز', done: false },
  { status: 'manufacturing', title: 'عمليات التصنيع والكبس والمعالجة', done: false },
  { status: 'qc_inspection', title: 'مراقبة الجودة وفحص السلامة المخبري', done: false },
  { status: 'ready_for_dispatch', title: 'اكتمال التصنيع والتغليف وجاهزية الشحن', done: false },
  { status: 'shipped', title: 'الشحن على متن أسطول النقل اللوجستي', done: false },
  { status: 'delivered', title: 'التسليم والتوقيع على إثبات الاستلام بالـ QR', done: false },
  { status: 'completed', title: 'إغلاق الطلب وإصدار شهادة المساهمة البيئية', done: false }
];

// GET USER ORDERS
router.get('/', authenticate, (req, res) => {
  const user = req.user;
  const orders = (user.role === 'admin' || user.role === 'super_admin')
    ? db.find('orders')
    : db.find('orders', o => o.customerId === user.id);

  res.json({ success: true, count: orders.length, orders });
});

// GET ORDER BY ID OR TRACKING NUMBER (Supports Public Tracking)
router.get('/track/:query', (req, res) => {
  const q = req.params.query.trim().toUpperCase();
  const order = db.findOne('orders', o => o.id === q || o.orderNumber === q);

  if (!order) {
    return res.status(404).json({ success: false, message: 'رقم الطلب غير موجود أو غير صالح' });
  }

  res.json({
    success: true,
    order: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt,
      wilaya: order.wilaya,
      items: order.items,
      totalAmountDzd: order.totalAmountDzd,
      timeline: order.timeline,
      woodRecoveredKgEquivalent: order.woodRecoveredKgEquivalent,
      ecoPointsEarned: order.ecoPointsEarned
    }
  });
});

// CREATE NEW ORDER (CHECKOUT)
router.post('/checkout', authenticate, (req, res) => {
  const {
    items,
    shippingAddress,
    wilaya,
    phone,
    paymentMethod,
    isAdvancePayment,
    notes
  } = req.body;

  const user = req.user;
  if (!items || !items.length) {
    return res.status(400).json({ success: false, message: 'سلة المشتريات فارغة' });
  }

  const orderNumber = `KH-ORD-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  let subtotalDzd = 0;
  let totalWoodKg = 0;

  const processedItems = items.map(item => {
    const itemTotal = item.unitPriceDzd * item.quantity;
    subtotalDzd += itemTotal;
    totalWoodKg += (item.weightKg || 30) * item.quantity;
    return {
      productId: item.productId,
      title: item.title,
      quantity: item.quantity,
      unitPriceDzd: item.unitPriceDzd,
      totalDzd: itemTotal
    };
  });

  const isBiskra = (wilaya || user.wilaya || '').includes('07');
  const shippingFeeDzd = isBiskra ? 6000 : 18000;
  const vatDzd = Math.round((subtotalDzd + shippingFeeDzd) * 0.19);
  const totalAmountDzd = subtotalDzd + shippingFeeDzd + vatDzd;

  const timeline = DEFAULT_TIMELINE.map((t, idx) => ({
    ...t,
    date: idx === 0 ? new Date().toISOString() : null,
    done: idx === 0
  }));

  const newOrder = db.insert('orders', {
    orderNumber,
    customerId: user.id,
    customerName: user.organizationName || user.name,
    customerEmail: user.email,
    phone: phone || user.phone,
    wilaya: wilaya || user.wilaya || '07 - بسكرة',
    shippingAddress: shippingAddress || user.address || 'بسكرة',
    items: processedItems,
    subtotalDzd,
    shippingFeeDzd,
    vatDzd,
    totalAmountDzd,
    paymentMethod: paymentMethod || 'CIB_SATIM',
    paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'pending_delivery' : 'pending',
    isAdvancePayment: Boolean(isAdvancePayment),
    orderStatus: 'confirmed',
    timeline,
    woodRecoveredKgEquivalent: Math.round(totalWoodKg),
    ecoPointsEarned: Math.round(totalAmountDzd / 1000) * 10,
    notes: notes || ''
  });

  logAudit('ORDER_CREATED', req, { orderNumber, totalAmountDzd, paymentMethod });

  res.status(201).json({
    success: true,
    message: `تم تسجيل طلبك بنجاح برقم التتبع [${orderNumber}]! يمكنك متابعة مراحل الإنتاج والشحن مباشرة.`,
    order: newOrder
  });
});

// UPDATE ORDER TIMELINE STATUS
router.put('/:id/timeline', authenticate, (req, res) => {
  const order = db.findById('orders', req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

  const { statusIndex, newOrderStatus, note } = req.body;
  const timeline = [...order.timeline];

  if (timeline[statusIndex]) {
    timeline[statusIndex].done = true;
    timeline[statusIndex].date = new Date().toISOString();
  }

  const updates = {
    timeline,
    orderStatus: newOrderStatus || order.orderStatus
  };

  // If order is completed, auto-issue environmental contribution certificate!
  if (newOrderStatus === 'completed') {
    const certNum = `KH-CERT-${new Date().getFullYear()}-BIS-${Math.floor(1000 + Math.random() * 9000)}`;
    const co2Kg = Math.round(order.woodRecoveredKgEquivalent * 1.8);

    db.insert('environmentalCertificates', {
      certificateNumber: certNum,
      beneficiaryName: order.customerName,
      beneficiaryType: 'عميل شريك في الاقتصاد الدائري',
      operationType: `تنفيذ الطلب رقم ${order.orderNumber}`,
      woodRecoveredKg: order.woodRecoveredKgEquivalent,
      co2AvoidedKg: co2Kg,
      energySavedKwh: Math.round(order.woodRecoveredKgEquivalent * 4.1),
      waterSavedLiters: Math.round(order.woodRecoveredKgEquivalent * 1.2),
      issueDate: new Date().toISOString().split('T')[0],
      issuedBy: 'منصة خشبة للوجستيك الأخضر والاقتصاد الدائري',
      qrVerificationUrl: `https://khashaba.dz/verify/${certNum}`,
      legalDisclaimer: 'شهادة مساهمة بيئية رقمية تثبت تثمين الخشب وتجنب الانبعاثات وفق معادلات المنصة المعتمدة.',
      serialHash: `SHA256:${Math.random().toString(36).substring(2)}${Date.now()}`
    });
  }

  const updated = db.update('orders', req.params.id, updates);

  res.json({
    success: true,
    message: 'تم تحديث الجدول الزمني وحالة الشحن بنجاح!',
    order: updated
  });
});

export default router;
