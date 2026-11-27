import express from 'express';
import db from '../db/db.js';
import { authenticate, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET ALL RFQS
router.get('/', (req, res) => {
  const { category, wilaya, status } = req.query;
  const rfqs = db.find('rfqs', r => {
    if (category && r.category !== category) return false;
    if (wilaya && !r.deliveryWilaya.includes(wilaya)) return false;
    if (status && r.status !== status) return false;
    return true;
  });

  res.json({ success: true, count: rfqs.length, rfqs });
});

// GET SINGLE RFQ WITH OFFERS
router.get('/:id', authenticate, (req, res) => {
  const rfq = db.findById('rfqs', req.params.id);
  if (!rfq) return res.status(404).json({ success: false, message: 'طلب عرض السعر غير موجود' });

  // Only requester or admin can view all bids
  const user = req.user;
  let offers = [];
  if (user.id === rfq.requesterId || user.role === 'admin' || user.role === 'super_admin') {
    offers = db.find('offers', o => o.rfqId === req.params.id);
  } else {
    // Other bidders only see their own bid
    offers = db.find('offers', o => o.rfqId === req.params.id && o.bidderId === user.id);
  }

  res.json({ success: true, rfq, offers });
});

// CREATE NEW RFQ (B2B)
router.post('/', authenticate, (req, res) => {
  const {
    title,
    category,
    targetQuantity,
    estimatedBudgetDzd,
    deadlineDate,
    deliveryWilaya,
    technicalSpecs,
    attachments
  } = req.body;

  if (!title || !targetQuantity || !technicalSpecs) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال عنوان الطلب، الكمية المستهدفة، ودفتر الشروط والمواصفات' });
  }

  const user = req.user;
  const rfqNumber = `KH-RFQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  const newRfq = db.insert('rfqs', {
    rfqNumber,
    requesterId: user.id,
    requesterName: user.organizationName || user.name,
    title,
    category: category || 'ألواح الخشب المركب',
    targetQuantity: parseInt(targetQuantity),
    estimatedBudgetDzd: estimatedBudgetDzd ? parseFloat(estimatedBudgetDzd) : 0,
    deadlineDate: deadlineDate || new Date(Date.now() + 20 * 24 * 3600 * 1000).toISOString().split('T')[0],
    deliveryWilaya: deliveryWilaya || user.wilaya || '07 - بسكرة',
    technicalSpecs,
    status: 'open', // open, evaluating, awarded, closed
    offersCount: 0,
    attachments: attachments || []
  });

  logAudit('RFQ_CREATED', req, { rfqNumber, title });

  res.status(201).json({
    success: true,
    message: `تم نشر طلب استدراج العروض B2B برقم [${rfqNumber}] وفتح باب استقبال عروض المصنعين والموردين!`,
    rfq: newRfq
  });
});

// SUBMIT BID / OFFER FOR AN RFQ
router.post('/:id/offers', authenticate, (req, res) => {
  const rfq = db.findById('rfqs', req.params.id);
  if (!rfq) return res.status(404).json({ success: false, message: 'طلب عرض السعر غير موجود' });

  if (rfq.status !== 'open') {
    return res.status(400).json({ success: false, message: 'هذا الطلب مغلق أو قيد التقييم ولا يستقبل عروضاً جديدة' });
  }

  const { proposedPriceDzd, proposedDeliveryDays, notes } = req.body;
  if (!proposedPriceDzd) {
    return res.status(400).json({ success: false, message: 'يرجى تحديد السعر الإجمالي المقترح بالدينار الجزائري' });
  }

  const bidder = req.user;
  const newOffer = db.insert('offers', {
    rfqId: rfq.id,
    bidderId: bidder.id,
    bidderName: bidder.organizationName || bidder.name,
    bidderPhone: bidder.phone,
    bidderWilaya: bidder.wilaya,
    proposedPriceDzd: parseFloat(proposedPriceDzd),
    proposedDeliveryDays: parseInt(proposedDeliveryDays || 15),
    notes: notes || '',
    status: 'under_review'
  });

  // Increment offers count
  const allOffers = db.find('offers', o => o.rfqId === rfq.id);
  db.update('rfqs', rfq.id, { offersCount: allOffers.length });

  res.status(201).json({
    success: true,
    message: 'تم إرسال عرضك التجاري والتقني بنجاح إلى صاحب الطلب للمراجعة والمقارنة!',
    offer: newOffer
  });
});

// AWARD OFFER (اختيار وترسية العرض الفائز)
router.post('/:id/award', authenticate, (req, res) => {
  const rfq = db.findById('rfqs', req.params.id);
  if (!rfq) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

  if (rfq.requesterId !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'غير مصرح لك بترسية هذا الطلب' });
  }

  const { offerId } = req.body;
  const offer = db.findById('offers', offerId);
  if (!offer) return res.status(404).json({ success: false, message: 'العرض المحدد غير موجود' });

  // Update offer and RFQ status
  db.update('offers', offer.id, { status: 'awarded' });
  db.update('rfqs', rfq.id, { status: 'awarded', winningOfferId: offer.id });

  res.json({
    success: true,
    message: `تمت ترسية الصفقة بنجاح على المورد/المصنع [${offer.bidderName}]!`,
    awardedOffer: offer
  });
});

export default router;
