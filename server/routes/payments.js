import express from 'express';
import db from '../db/db.js';
import { authenticate, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET SUPPORTED PAYMENT METHODS & CONFIG
router.get('/config', (req, res) => {
  const settings = db.getSettings();
  res.json({
    success: true,
    currency: 'DZD',
    supportedLocalGateways: [
      {
        id: 'CIB_SATIM',
        nameAr: 'البطاقة البنكية الجزائرية CIB عبر شبكة SATIM',
        nameFr: 'Carte CIB interbancaire SATIM',
        icon: 'CreditCard',
        status: 'active_sandbox',
        regulatedBy: 'GIE Monétique & Banque d\'Algérie'
      },
      {
        id: 'EDAHABIA',
        nameAr: 'البطاقة الذهبية - بريد الجزائر (Algérie Poste)',
        nameFr: 'Carte Edahabia Algérie Poste',
        icon: 'CreditCard',
        status: 'active_sandbox',
        regulatedBy: 'GIE Monétique'
      },
      {
        id: 'BANK_TRANSFER',
        nameAr: 'التحويل البنكي المباشر (Virement Bancaire)',
        nameFr: 'Virement bancaire direct',
        icon: 'Building2',
        status: 'active',
        rib: '002 00007 0700012345 88 (Banque Nationale d\'Algérie - Agence Biskra)',
        beneficiary: 'SARL KHASHABA GREEN TECH'
      },
      {
        id: 'CASH_ON_DELIVERY',
        nameAr: 'الدفع عند الاستلام بعد المعاينة المباشرة',
        nameFr: 'Paiement à la livraison',
        icon: 'Truck',
        status: 'active_conditional',
        conditions: 'متاح للطلبات التي لا تتجاوز 100,000 دج ولا تشمل تصنيعاً مخصصاً'
      },
      {
        id: 'ADVANCE_DEPOSIT',
        nameAr: 'دفع تسبيق تعاقدي (30%) للوحدات والأكشاك المصنعة',
        nameFr: 'Acompte contractuel (30%) pour préfabriqués',
        icon: 'Coins',
        status: 'active',
        conditions: 'إلزامي للوحدات المخصصة مسبقة الصنع، والباقي عند التسليم'
      }
    ],
    internationalGatewaysNote: 'بوابات الدفع الدولية (Visa/Mastercard/PayPal) موقوفة افتراضياً وتخضع لشروط بنك الجزائر ولوائح الصرف الأجنبي 25-02.',
    isSandbox: settings.enableSandboxPayments
  });
});

// SIMULATE PAYMENT PROCESSING (SANDBOX INTEGRATION)
router.post('/process-sandbox', authenticate, (req, res) => {
  const {
    orderId,
    paymentMethod,
    amountDzd,
    cardNumber,
    cardExpiry,
    otpCode
  } = req.body;

  const order = db.findById('orders', orderId);
  if (!order) {
    return res.status(404).json({ success: false, message: 'الطلب المحدد غير موجود' });
  }

  // Security check: Never store CVV or full card PAN
  const maskedCard = cardNumber ? `**** **** **** ${cardNumber.slice(-4)}` : 'N/A';
  const txnId = `SATIM-TXN-${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}`;

  // Create payment transaction record
  const transaction = db.insert('paymentTransactions', {
    transactionId: txnId,
    orderId: order.id,
    orderNumber: order.orderNumber,
    customerId: req.user.id,
    customerName: req.user.name,
    amountDzd: parseFloat(amountDzd || order.totalAmountDzd),
    currency: 'DZD',
    paymentMethod: paymentMethod || 'CIB_SATIM',
    maskedCard,
    status: 'success_sandbox',
    gatewayResponse: {
      code: '00',
      message: 'Transaction approuvée par le serveur d\'autorisation SATIM/GIE Monétique (Mode Sandbox)',
      authCode: Math.floor(100000 + Math.random() * 900000).toString(),
      timestamp: new Date().toISOString()
    }
  });

  // Update order status
  db.update('orders', order.id, {
    paymentStatus: 'paid_sandbox',
    transactionReference: txnId,
    orderStatus: 'confirmed'
  });

  // Mark timeline
  const timeline = [...order.timeline];
  if (timeline[1]) {
    timeline[1].done = true;
    timeline[1].date = new Date().toISOString();
  }
  db.update('orders', order.id, { timeline });

  logAudit('PAYMENT_PROCESSED_SANDBOX', req, { orderId: order.id, txnId, amountDzd: transaction.amountDzd });

  res.json({
    success: true,
    message: `تم تأكيد الدفع الإلكتروني بنجاح في بيئة الاختبار SATIM Sandbox! المرجع: ${txnId}`,
    transaction
  });
});

// GET TRANSACTION INVOICE
router.get('/invoices/:orderId', authenticate, (req, res) => {
  const order = db.findById('orders', req.params.orderId);
  if (!order) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

  const invoiceNumber = `KH-FAC-${order.orderNumber.replace('KH-ORD-', '')}`;
  res.json({
    success: true,
    invoice: {
      invoiceNumber,
      orderNumber: order.orderNumber,
      issueDate: order.createdAt,
      company: {
        name: 'مؤسسة خشبة لتثمين المخلفات الخشبية واللوجستيك الأخضر',
        legalForm: 'SARL au capital de 10.000.000 DZD',
        rc: '07/00-1289345B21',
        nif: '002107012345678',
        nis: '002107012345001',
        art: '07010023456',
        address: 'المنطقة الصناعية، طولقة، ولاية بسكرة، الجزائر',
        contact: 'contact@khashaba.dz / +213 33 55 66 77'
      },
      client: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.phone,
        address: order.shippingAddress,
        wilaya: order.wilaya
      },
      items: order.items,
      subtotalDzd: order.subtotalDzd,
      shippingFeeDzd: order.shippingFeeDzd,
      vatPercent: 19,
      vatDzd: order.vatDzd,
      totalAmountDzd: order.totalAmountDzd,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      transactionReference: order.transactionReference
    }
  });
});

export default router;
