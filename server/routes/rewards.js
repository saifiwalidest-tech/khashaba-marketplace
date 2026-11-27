import express from 'express';
import db from '../db/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

function getTier(points) {
  if (points >= 5000) return 'رائد الاقتصاد الدائري';
  if (points >= 3000) return 'شريك ذهبي';
  if (points >= 1500) return 'شريك فضي';
  if (points >= 500) return 'شريك بيئي';
  return 'عضو أخضر';
}

// GET REWARDS CATALOG & USER STATUS
router.get('/my-points', authenticate, (req, res) => {
  const user = req.user;
  const points = user.ecoPoints || 0;
  const currentTier = getTier(points);

  const tiers = [
    { name: 'عضو أخضر', minPoints: 0, perks: 'الوصول للسوق وتتبع العمليات' },
    { name: 'شريك بيئي', minPoints: 500, perks: 'خصم 5% على منتجات الكبس + أولوية الجمع' },
    { name: 'شريك فضي', minPoints: 1500, perks: 'خصم 10% + شارة التوثيق الفضية + فحص مخبري مجاني' },
    { name: 'شريك ذهبي', minPoints: 3000, perks: 'خصم 15% + شحن مجاني لشحنة واحدة شهرياً' },
    { name: 'رائد الاقتصاد الدائري', minPoints: 5000, perks: 'خصم 20% + عضوية المجلس الاستشاري للابتكار البيئي' }
  ];

  const catalog = db.find('ecoRewardsCatalog');

  res.json({
    success: true,
    userPoints: points,
    currentTier,
    tiers,
    catalog
  });
});

// REDEEM POINTS FOR REWARD
router.post('/redeem', authenticate, (req, res) => {
  const { rewardId } = req.body;
  const reward = db.findById('ecoRewardsCatalog', rewardId);
  if (!reward) return res.status(404).json({ success: false, message: 'المكافأة غير موجودة' });

  const user = req.user;
  if ((user.ecoPoints || 0) < reward.pointsCost) {
    return res.status(400).json({
      success: false,
      message: `رصيد نقاطك (${user.ecoPoints || 0}) غير كافٍ لاستبدال هذه المكافأة التي تتطلب (${reward.pointsCost}) نقطة.`
    });
  }

  const remainingPoints = (user.ecoPoints || 0) - reward.pointsCost;
  db.update('users', user.id, {
    ecoPoints: remainingPoints,
    membershipTier: getTier(remainingPoints)
  });

  const voucherCode = `KH-VOUCHER-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  res.json({
    success: true,
    message: `تهانينا! تم استبدال المكافأة [${reward.title}] بنجاح وتوليد قسيمة الاستفادة!`,
    voucherCode,
    remainingPoints
  });
});

// CIRCULAR LEADERBOARD (لوحة شرف المساهمين في التدوير)
router.get('/leaderboard', (req, res) => {
  const users = db.find('users', u => (u.ecoPoints || 0) > 0);
  const leaderboard = users
    .map(u => ({
      name: u.organizationName || u.name,
      wilaya: u.wilaya,
      points: u.ecoPoints || 0,
      tier: getTier(u.ecoPoints || 0)
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);

  res.json({ success: true, leaderboard });
});

export default router;
