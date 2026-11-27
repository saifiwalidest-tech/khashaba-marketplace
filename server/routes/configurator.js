import express from 'express';
import db from '../db/db.js';
import { authenticate, logAudit } from '../middleware/auth.js';

const router = express.Router();

// UNIT TYPES & PRICING RULES
const CONFIG_PRICING_RULES = {
  unitTypes: {
    kiosk: { nameAr: 'كشك تجاري ذكي', basePriceDzd: 350000, minArea: 6, maxArea: 25 },
    cabin: { nameAr: 'كبينة صحراوية إيكولوجية', basePriceDzd: 580000, minArea: 12, maxArea: 50 },
    storage: { nameAr: 'مستودع تخزين خفيف وسريع', basePriceDzd: 420000, minArea: 15, maxArea: 80 },
    studio: { nameAr: 'استوديو حدائقي / مكتب عمل مستدام', basePriceDzd: 490000, minArea: 9, maxArea: 35 }
  },
  panelRatesPerM2: {
    ecoboard_18: { nameAr: 'ألواح EcoBoard 18mm القياسية', rateDzd: 2200 },
    ecoboard_22: { nameAr: 'ألواح EcoBoard 22mm فائقة المتانة', rateDzd: 2900 },
    acoustic_double: { nameAr: 'ألواح مزدوجة عازلة للصوت والحرارة', rateDzd: 3800 }
  },
  structureRatesPerM2: {
    treated_wood: { nameAr: 'هيكل خشبي معالج بالزيوت الطبيعية', rateDzd: 4500 },
    galvanized_hybrid: { nameAr: 'هيكل هجين فولاذ مجلفن + خشب صلب', rateDzd: 6200 }
  },
  insulationRatesPerM2: {
    none: { nameAr: 'بدون عزل إضافي', rateDzd: 0 },
    wood_fiber: { nameAr: 'عازل ألياف الخشب المسترجع (EcoFiber)', rateDzd: 1800 },
    desert_thermal: { nameAr: 'حاجز حراري صحراوي متعدد الطبقات للزيبان', rateDzd: 2600 }
  },
  openings: {
    doorCostDzd: 25000, // per door
    windowCostDzd: 18000 // per double-glazed window
  },
  roofOptions: {
    flat: { nameAr: 'سقف مستو عصري مقاوم للأتربة', costPerM2Dzd: 2500 },
    sloped: { nameAr: 'سقف مائل لتصريف مياه الأمطار', costPerM2Dzd: 3200 },
    solar_ready: { nameAr: 'سقف مهيأ ومقوى لتركيب ألواح الطاقة الشمسية', costPerM2Dzd: 4100 }
  },
  addons: {
    electricalWiring: { nameAr: 'تجهيزات كهربائية كاملة بمقابس وإضاءة LED', costDzd: 45000 },
    solarLightingKit: { nameAr: 'طاقم إنارة شمسية مستقل مع بطارية', costDzd: 85000 },
    acPreInstall: { nameAr: 'تجهيز مسبق لشبكة التكييف الهوائي', costDzd: 28000 },
    thermalFlooring: { nameAr: 'أرضيات خشبية مركبة عازلة للرطوبة', costPerM2Dzd: 2400 }
  }
};

// GET CONFIGURATOR OPTIONS
router.get('/options', (req, res) => {
  res.json({
    success: true,
    options: CONFIG_PRICING_RULES,
    vatRate: 0.19,
    hubLocation: 'بسكرة - Biskra Hub'
  });
});

// CALCULATE ESTIMATE & PRICE BREAKDOWN
router.post('/calculate', (req, res) => {
  const {
    unitType = 'kiosk',
    length = 4.0,
    width = 3.0,
    height = 2.8,
    panelType = 'ecoboard_18',
    structureType = 'treated_wood',
    insulationType = 'wood_fiber',
    doorsCount = 1,
    windowsCount = 2,
    roofType = 'flat',
    selectedAddons = [],
    deliveryWilaya = '07 - بسكرة',
    includeInstallation = true
  } = req.body;

  const areaM2 = Math.round(parseFloat(length) * parseFloat(width) * 100) / 100;
  const wallAreaM2 = Math.round(2 * (parseFloat(length) + parseFloat(width)) * parseFloat(height) * 100) / 100;

  // Base unit cost
  const unitConfig = CONFIG_PRICING_RULES.unitTypes[unitType] || CONFIG_PRICING_RULES.unitTypes.kiosk;
  const basePrice = unitConfig.basePriceDzd;

  // Walls & panels cost
  const panelRate = (CONFIG_PRICING_RULES.panelRatesPerM2[panelType] || CONFIG_PRICING_RULES.panelRatesPerM2.ecoboard_18).rateDzd;
  const panelsCost = Math.round(wallAreaM2 * panelRate);

  // Structure cost
  const structureRate = (CONFIG_PRICING_RULES.structureRatesPerM2[structureType] || CONFIG_PRICING_RULES.structureRatesPerM2.treated_wood).rateDzd;
  const structureCost = Math.round(areaM2 * structureRate);

  // Insulation cost
  const insulationRate = (CONFIG_PRICING_RULES.insulationRatesPerM2[insulationType] || CONFIG_PRICING_RULES.insulationRatesPerM2.none).rateDzd;
  const insulationCost = Math.round(wallAreaM2 * insulationRate);

  // Openings cost
  const doorsCost = parseInt(doorsCount) * CONFIG_PRICING_RULES.openings.doorCostDzd;
  const windowsCost = parseInt(windowsCount) * CONFIG_PRICING_RULES.openings.windowCostDzd;

  // Roof cost
  const roofRate = (CONFIG_PRICING_RULES.roofOptions[roofType] || CONFIG_PRICING_RULES.roofOptions.flat).costPerM2Dzd;
  const roofCost = Math.round(areaM2 * roofRate);

  // Addons cost
  let addonsCost = 0;
  const breakdownAddons = [];
  selectedAddons.forEach(addonKey => {
    const addon = CONFIG_PRICING_RULES.addons[addonKey];
    if (addon) {
      const itemCost = addon.costPerM2Dzd ? Math.round(addon.costPerM2Dzd * areaM2) : addon.costDzd;
      addonsCost += itemCost;
      breakdownAddons.push({ key: addonKey, nameAr: addon.nameAr, costDzd: itemCost });
    }
  });

  // Installation
  const installationCost = includeInstallation ? Math.round(areaM2 * 3500) : 0;

  // Shipping from Biskra hub
  const isBiskra = deliveryWilaya.includes('07');
  const isNeighbor = deliveryWilaya.includes('05') || deliveryWilaya.includes('30') || deliveryWilaya.includes('28');
  let shippingCost = isBiskra ? 25000 : (isNeighbor ? 45000 : 75000);

  // Subtotal
  const subtotal = basePrice + panelsCost + structureCost + insulationCost + doorsCost + windowsCost + roofCost + addonsCost + installationCost + shippingCost;

  // 5% Circular Economy Platform Eco-Discount
  const ecoDiscount = Math.round(subtotal * 0.05);
  const taxableAmount = subtotal - ecoDiscount;
  const vatAmount = Math.round(taxableAmount * 0.19);
  const totalAmountDzd = taxableAmount + vatAmount;

  // Environmental metric: estimated wood waste diverted in kg
  const estimatedDivertedWoodKg = Math.round(wallAreaM2 * 14 + areaM2 * 18);
  const co2AvoidedKg = Math.round(estimatedDivertedWoodKg * 1.8);

  res.json({
    success: true,
    calculation: {
      dimensions: { length, width, height, areaM2, wallAreaM2 },
      costs: {
        basePrice,
        panelsCost,
        structureCost,
        insulationCost,
        doorsCost,
        windowsCost,
        roofCost,
        addonsCost,
        installationCost,
        shippingCost,
        subtotal,
        ecoDiscount,
        vatAmount,
        totalAmountDzd
      },
      environmentalFootprint: {
        estimatedDivertedWoodKg,
        co2AvoidedKg,
        treesPreservedEquivalent: Math.round(co2AvoidedKg / 22)
      },
      breakdownAddons,
      disclaimer: 'هذا السعر تقديري أولي قابل للتأكيد النهائي بعد دراسة المخطط الهندسي ومعاينة موقع التركيب.'
    }
  });
});

// GENERATE & SAVE OFFICIAL QUOTATION (عرض سعر رسمي)
router.post('/save-quotation', authenticate, (req, res) => {
  const { configuration, calculation, clientNotes, referenceBlueprintUrl } = req.body;
  const user = req.user;

  const quoteNumber = `KH-QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newQuotation = db.insert('quotations', {
    quoteNumber,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userPhone: user.phone,
    userOrganization: user.organizationName,
    configuration,
    calculation,
    clientNotes: clientNotes || '',
    referenceBlueprintUrl: referenceBlueprintUrl || null,
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'draft', // draft, submitted, approved, converted_to_order
    qrVerifyCode: `VERIFY-QUOTE-${quoteNumber}`
  });

  logAudit('QUOTATION_CREATED', req, { quoteNumber, totalDzd: calculation?.costs?.totalAmountDzd });

  res.status(201).json({
    success: true,
    message: 'تم حفظ عرض السعر الرسمي وتوليد المستند بنجاح!',
    quotation: newQuotation
  });
});

// GET USER QUOTATIONS
router.get('/my-quotations', authenticate, (req, res) => {
  const quotations = db.find('quotations', q => q.userId === req.user.id);
  res.json({ success: true, quotations });
});

export default router;
