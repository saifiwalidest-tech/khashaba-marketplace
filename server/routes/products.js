import express from 'express';
import db from '../db/db.js';
import { authenticate, authorizeRoles, logAudit } from '../middleware/auth.js';

const router = express.Router();

// GET ALL PRODUCTS
router.get('/', (req, res) => {
  const { categoryId, maxPrice, minRecycledPercent, search } = req.query;

  let products = db.find('products', p => {
    if (categoryId && p.categoryId !== categoryId) return false;
    if (maxPrice && p.priceDzd > parseFloat(maxPrice)) return false;
    if (minRecycledPercent && p.recycledWoodPercent < parseFloat(minRecycledPercent)) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchSeller = p.sellerName.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchSeller) return false;
    }
    return true;
  });

  res.json({ success: true, count: products.length, products });
});

// GET PRODUCT CATEGORIES
router.get('/categories', (req, res) => {
  const categories = db.find('productCategories');
  res.json({ success: true, categories });
});

// GET SINGLE PRODUCT WITH LAB SPECS & REVIEWS
router.get('/:id', (req, res) => {
  const product = db.findById('products', req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
  }

  const reviews = db.find('reviews', r => r.productId === req.params.id);
  const seller = db.findById('users', product.sellerId);

  res.json({
    success: true,
    product,
    seller: seller ? {
      id: seller.id,
      name: seller.organizationName || seller.name,
      wilaya: seller.wilaya,
      isVerifiedPro: seller.isVerifiedPro,
      membershipTier: seller.membershipTier
    } : null,
    reviews
  });
});

// CREATE NEW PRODUCT
router.post('/', authenticate, authorizeRoles('manufacturer', 'vendor', 'super_admin'), (req, res) => {
  const {
    title,
    categoryId,
    categoryName,
    priceDzd,
    dimensions,
    weightKg,
    recycledWoodPercent,
    stockQuantity,
    minOrderQuantity,
    densityKgM3,
    flexuralStrengthMpa,
    moistureAbsorptionPercent,
    fireBehavior,
    formaldehydeClass,
    warrantyYears,
    leadTimeDays,
    isCustomizable,
    isCertifiedLab,
    labTestReportUrl,
    description,
    images
  } = req.body;

  if (!title || !priceDzd || !categoryId) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال اسم المنتج، السعر، والتصنيف' });
  }

  // Safety/Legal rule: Cannot claim fire/moisture certified without actual lab test documentation
  const isLabVerified = Boolean(isCertifiedLab && labTestReportUrl);

  const newProduct = db.insert('products', {
    title,
    categoryId,
    categoryName: categoryName || 'منتجات خشبية مستدامة',
    sellerId: req.user.id,
    sellerName: req.user.organizationName || req.user.name,
    priceDzd: parseFloat(priceDzd),
    dimensions: dimensions || 'حسب الطلب',
    weightKg: weightKg ? parseFloat(weightKg) : 0,
    recycledWoodPercent: recycledWoodPercent ? parseFloat(recycledWoodPercent) : 85,
    stockQuantity: stockQuantity ? parseInt(stockQuantity) : 10,
    minOrderQuantity: minOrderQuantity ? parseInt(minOrderQuantity) : 1,
    densityKgM3: densityKgM3 ? parseFloat(densityKgM3) : 650,
    flexuralStrengthMpa: flexuralStrengthMpa ? parseFloat(flexuralStrengthMpa) : 14,
    moistureAbsorptionPercent: moistureAbsorptionPercent ? parseFloat(moistureAbsorptionPercent) : 8.0,
    fireBehavior: fireBehavior || 'معالجة قياسية',
    formaldehydeClass: formaldehydeClass || 'E0 (مطابق للسلامة البيئية)',
    warrantyYears: warrantyYears ? parseInt(warrantyYears) : 2,
    leadTimeDays: leadTimeDays ? parseInt(leadTimeDays) : 3,
    isCustomizable: Boolean(isCustomizable),
    isCertifiedLab: isLabVerified,
    labTestReportUrl: labTestReportUrl || null,
    description: description || '',
    images: images && images.length ? images : ['https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700'],
    rating: 5.0,
    reviewsCount: 1
  });

  logAudit('PRODUCT_CREATED', req, { productId: newProduct.id, priceDzd });

  res.status(201).json({
    success: true,
    message: 'تمت إضافة المنتج بنجاح إلى سوق المنتجات المستدامة!',
    product: newProduct
  });
});

// ADD PRODUCT REVIEW
router.post('/:id/reviews', authenticate, (req, res) => {
  const { rating, comment } = req.body;
  const product = db.findById('products', req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'المنتج غير موجود' });

  const review = db.insert('reviews', {
    productId: req.params.id,
    userId: req.user.id,
    userName: req.user.name,
    rating: Math.min(5, Math.max(1, parseInt(rating || 5))),
    comment: comment || '',
    verifiedPurchase: true
  });

  // Recalculate average rating
  const allReviews = db.find('reviews', r => r.productId === req.params.id);
  const avgRating = (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1);
  db.update('products', product.id, {
    rating: parseFloat(avgRating),
    reviewsCount: allReviews.length
  });

  res.status(201).json({ success: true, message: 'شكراً لمشاركتك التقييم الموثق!', review });
});

export default router;
