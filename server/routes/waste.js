import express from 'express';
import db from '../db/db.js';
import { authenticate, authorizeRoles, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET ALL WASTE LISTINGS WITH FILTERS
router.get('/', (req, res) => {
  const { categoryId, wilaya, maxMoisture, minQuantity, maxPrice, isQuarantine, search } = req.query;

  let listings = db.find('wasteListings', item => {
    if (categoryId && item.categoryId !== categoryId) return false;
    if (wilaya && !item.wilaya.toLowerCase().includes(wilaya.toLowerCase())) return false;
    if (maxMoisture && item.moisturePercent > parseFloat(maxMoisture)) return false;
    if (minQuantity && item.quantityKg < parseFloat(minQuantity)) return false;
    if (maxPrice && item.priceDzd > parseFloat(maxPrice)) return false;
    if (isQuarantine !== undefined) {
      const qVal = isQuarantine === 'true';
      if (item.isQuarantineTreated !== qVal) return false;
    }
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchCat = item.categoryName.toLowerCase().includes(q);
      const matchWilaya = item.wilaya.toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchWilaya) return false;
    }
    return true;
  });

  res.json({
    success: true,
    count: listings.length,
    listings
  });
});

// GET WASTE CATEGORIES
router.get('/categories', (req, res) => {
  const categories = db.find('wasteCategories');
  res.json({ success: true, categories });
});

// GET SINGLE LISTING DETAILS
router.get('/:id', (req, res) => {
  const listing = db.findById('wasteListings', req.params.id);
  if (!listing) {
    return res.status(404).json({ success: false, message: 'عرض المخلفات غير موجود' });
  }

  // Find supplier info
  const supplier = db.findById('users', listing.supplierId);

  res.json({
    success: true,
    listing,
    supplier: supplier ? {
      name: supplier.name,
      organization: supplier.organizationName,
      wilaya: supplier.wilaya,
      isVerifiedPro: supplier.isVerifiedPro,
      membershipTier: supplier.membershipTier
    } : null
  });
});

// CREATE NEW WASTE LISTING
router.post('/', authenticate, (req, res) => {
  const {
    title,
    categoryId,
    quantityKg,
    unit,
    priceDzd,
    isFreeDonation,
    isNegotiable,
    moisturePercent,
    cleanlinessRating,
    impurityStatus,
    isQuarantineTreated,
    source,
    frequency,
    pickupTerms,
    wilaya,
    commune,
    photos,
    coordinates
  } = req.body;

  if (!title || !categoryId || !quantityKg) {
    return res.status(400).json({ success: false, message: 'يرجى استيفاء الحقول الإلزامية: العنوان، الفئة، والكمية' });
  }

  const category = db.findById('wasteCategories', categoryId);
  const user = req.user;

  // Law 01-19 & safety rule: chemically treated/painted wood must be placed into quarantine zone
  const isTreated = isQuarantineTreated || (category && category.isHazardous);

  const newListing = db.insert('wasteListings', {
    title,
    categoryId,
    categoryName: category ? category.nameAr : 'مخلفات خشبية عامة',
    supplierId: user.id,
    supplierName: user.organizationName || user.name,
    wilaya: wilaya || user.wilaya || '07 - بسكرة',
    commune: commune || 'بسكرة',
    quantityKg: parseFloat(quantityKg),
    unit: unit || 'kg',
    priceDzd: isFreeDonation ? 0 : parseFloat(priceDzd || 0),
    isFreeDonation: Boolean(isFreeDonation),
    isNegotiable: Boolean(isNegotiable),
    moisturePercent: moisturePercent ? parseFloat(moisturePercent) : 12.0,
    cleanlinessRating: cleanlinessRating || 'نظيفة ومفروزة',
    impurityStatus: impurityStatus || 'خالية من المعادن',
    isQuarantineTreated: Boolean(isTreated),
    source: source || 'مخلفات ورشة نجارة',
    frequency: frequency || 'دفعة منتظمة',
    availableDate: new Date().toISOString().split('T')[0],
    status: 'available',
    pickupTerms: pickupTerms || 'الاستلام في مقر المورد أو الشحن عبر أسطول خشبة',
    photos: photos && photos.length ? photos : ['https://images.unsplash.com/photo-1546484475-7f7bd55792da?w=600'],
    coordinates: coordinates || { lat: 34.8504, lng: 5.7281 }
  });

  // Reward points for listing clean waste
  const addedPoints = isTreated ? 10 : 25;
  db.update('users', user.id, {
    ecoPoints: (user.ecoPoints || 0) + addedPoints
  });

  logAudit('WASTE_LISTING_CREATED', req, { listingId: newListing.id, quantityKg, isTreated });

  res.status(201).json({
    success: true,
    message: isTreated
      ? 'تم تسجيل العرض في منطقة العزل والمراقبة البيئية للتحقق من سلامة المعالجة وفق القانون 01-19.'
      : 'تم نشر عرض المخلفات بنجاح وإضافته إلى السوق ومطابقته الذكية مع المصانع!',
    listing: newListing,
    ecoPointsEarned: addedPoints
  });
});

// SMART MATCHING ALGORITHM (العرض والطلب)
// Matches demand requests with waste supply based on Wilaya distance, moisture quality, price & transport logistics
router.post('/smart-match', (req, res) => {
  const { targetCategory, maxMoisture, minQuantityKg, buyerWilaya } = req.body;

  const allAvailable = db.find('wasteListings', l => l.status === 'available' && !l.isQuarantineTreated);

  const scoredMatches = allAvailable.map(item => {
    let score = 100;

    // Category match
    if (targetCategory && item.categoryId === targetCategory) {
      score += 50;
    }

    // Moisture tolerance
    if (maxMoisture && item.moisturePercent <= parseFloat(maxMoisture)) {
      score += 25;
    } else if (maxMoisture) {
      score -= Math.abs(item.moisturePercent - parseFloat(maxMoisture)) * 5;
    }

    // Proximity / Wilaya matching (Hub Biskra priority)
    const isSameWilaya = buyerWilaya && item.wilaya.includes(buyerWilaya.slice(0, 2));
    const isBiskraHub = item.wilaya.includes('07');
    if (isSameWilaya) {
      score += 40;
    } else if (isBiskraHub) {
      score += 20;
    }

    // Quantity sufficiency
    if (minQuantityKg && item.quantityKg >= parseFloat(minQuantityKg)) {
      score += 30;
    }

    // Estimated logistics cost (approx 8 DZD/km/ton)
    const estDistanceKm = isSameWilaya ? 25 : (isBiskraHub ? 120 : 280);
    const estTransportCostDzd = Math.round((item.quantityKg / 1000) * estDistanceKm * 18);
    const co2SavedTons = ((item.quantityKg * 1.8) / 1000).toFixed(2);

    return {
      listing: item,
      compatibilityScore: Math.min(100, Math.max(10, Math.round(score / 2))),
      estDistanceKm,
      estTransportCostDzd,
      co2SavedTons
    };
  });

  scoredMatches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  res.json({
    success: true,
    totalEvaluated: allAvailable.length,
    matches: scoredMatches.slice(0, 6)
  });
});

// UPDATE LISTING
router.put('/:id', authenticate, (req, res) => {
  const listing = db.findById('wasteListings', req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: 'العرض غير موجود' });

  if (listing.supplierId !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'غير مصرح لك بتعديل هذا العرض' });
  }

  const updated = db.update('wasteListings', req.params.id, req.body);
  res.json({ success: true, listing: updated });
});

// DELETE LISTING
router.delete('/:id', authenticate, (req, res) => {
  const listing = db.findById('wasteListings', req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: 'العرض غير موجود' });

  if (listing.supplierId !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'غير مصرح لك بحذف هذا العرض' });
  }

  db.delete('wasteListings', req.params.id);
  res.json({ success: true, message: 'تم حذف العرض بنجاح' });
});

export default router;
