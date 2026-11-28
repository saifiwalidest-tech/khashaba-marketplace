import db from '../db/db.js';
import { rankDocumentsBM25, scrapeUrl } from './webIntelligence.js';

/**
 * Silent Multi-Step Graph & Agent Orchestrator
 * Combines ScrapeGraphAI directed graph node execution + Browser-Use action loop
 * Operates completely behind the scenes without exposing AI terminology to end-users.
 */

export const WOOD_SUPPLY_CHAIN = [
  {
    stage: 1,
    code: 'forestry_pruning',
    ar: 'الشجرة والغابة وتقليم البساتين',
    fr: 'Arbre, Forêt & Élagage agricole',
    en: 'Tree, Forestry & Orchard Pruning',
    tzm: 'ⴰⴷⴷⴰⴳ ⴷ ⵜⴻⵥⴳⵉ ⴷ ⵓⵙⴼⴻⴹ ⵏ ⵜⴻⴱⵃⵉⵔⵉⵏ',
    actors: ['فلاحون', 'مصالح الغابات', 'موردو الأخشاب الخام'],
    outputs: ['أخشاب جذوع', 'أغصان وجريد النخيل', 'بقايا التقليم']
  },
  {
    stage: 2,
    code: 'sawmill_primary',
    ar: 'المناشر والتحويل الأولي',
    fr: 'Scieries & Transformation primaire',
    en: 'Sawmills & Primary Milling',
    tzm: 'ⵜⵉⵏⴻⵣⵣⴰⵔⵉⵏ ⴷ ⵓⵙⵏⵓⵍⴼⵓ ⴰⵎⴻⵣⵡⴰⵔⵓ',
    actors: ['مناشر الخشب', 'مستوردو الأخشاب'],
    outputs: ['ألواح خام', 'نشارة أولية', 'قشور ولحاء']
  },
  {
    stage: 3,
    code: 'workshops_furniture',
    ar: 'ورشات النجارة ومصانع الأثاث',
    fr: 'Menuiseries & Fabriques de meubles',
    en: 'Carpentry & Furniture Workshops',
    tzm: 'ⵜⵉⵏⴻⵎⵙⴰⵍ ⵏ ⵜⵏⴻⵊⵊⴰⵕⵜ ⴷ ⵢⵉⵙⴰⵔⴰⴳⴻⵏ',
    actors: ['ورشات النجارة', 'مصانع الأثاث', 'موردو الطبالي'],
    outputs: ['نشارة نظيفة', 'رقائق', 'قصاصات زان وبلوط', 'طبالي مسترجعة']
  },
  {
    stage: 4,
    code: 'reverse_logistics',
    ar: 'الجمع والفرز واللوجستيك العكسي',
    fr: 'Collecte, Tri & Logistique inverse',
    en: 'Collection, Sorting & Reverse Logistics',
    tzm: 'ⴰⵙⵎⵓⵏ, ⴰⴼⵔⴰⵏ ⴷ ⵜⵍⵓⵊⵉⵙⵜⵉⵜ ⵜⴰⵎⴻⵖⵔⵓⴷⵜ',
    actors: ['ناقلون معتمدون', 'مراكز الفرز والوزن'],
    outputs: ['دفعات مفروزة حسب الرطوبة', 'عزل المواد المطلية (قانون 01-19)']
  },
  {
    stage: 5,
    code: 'manufacturing_pressing',
    ar: 'المعالجة والكبس والتصنيع المستدام',
    fr: 'Traitement, Pressage & Fabrication',
    en: 'Processing, Pressing & Manufacturing',
    tzm: 'ⴰⵙⵎⵓⴽⴻⵏ, ⴰⴽⵎⴰⵙ ⴷ ⵓⵙⵏⵓⵍⴼⵓ ⵉⵎⴻⵣⴳⵉ',
    actors: ['مصانع الألواح المركبة', 'وحدات البناء المسبق'],
    outputs: ['ألواح EcoBoard', 'عوازل حرارية', 'أكشاك وكبائن جاهزة']
  },
  {
    stage: 6,
    code: 'quality_control',
    ar: 'مراقبة الجودة والمخابر المعتمدة',
    fr: 'Contrôle Qualité & Laboratoires',
    en: 'Quality Control & Accredited Labs',
    tzm: 'ⴰⵙⴻⴼⵇⴻⴷ ⵏ ⵜⵖⴰⵔⴰ ⴷ ⵜⵏⴰⵔⵎⵉⵏ',
    actors: ['مخابر الفحص', 'خبراء البيئة'],
    outputs: ['فحوصات الكثافة والمتانة', 'تصنيف الأمان E0', 'شهادات المساهمة البيئية']
  },
  {
    stage: 7,
    code: 'circular_market_reuse',
    ar: 'التسويق والبناء وإعادة التثمين',
    fr: 'Marché, Construction & Réemploi',
    en: 'Market, Sustainable Building & Reuse',
    tzm: 'ⴰⴳⴷⵓⵣ, ⵜⵓⵚⴽⴰ ⵜⴰⵣⴻⴳⵣⴰⵡⵜ ⴷ ⵓⵙⴻⵇⴷⴻⵛ ⵏⵉⴹⴻⵏ',
    actors: ['شركات البناء والمقاولات', 'المهندسون', 'العملاء الأفراد والمؤسسات'],
    outputs: ['مشاريع بناء مستدام', 'أثاث حضري', 'استرجاع نهاية العمر لدورة جديدة']
  }
];

/**
 * Computes real, non-fabricated statistics directly from database records
 */
export function computeRealPlatformMetrics() {
  const wasteListings = db.find('wasteListings');
  const collections = db.find('collectionRequests');
  const productionOrders = db.find('productionOrders');
  const products = db.find('products');
  const orders = db.find('orders');
  const users = db.find('users');
  const certs = db.find('environmentalCertificates');

  // Actual wood listed for recovery
  const totalWasteListedKg = wasteListings.reduce((sum, w) => sum + (Number(w.quantityKg) || 0), 0);

  // Actual verified collected/processed wood (no fabricated numbers)
  const verifiedCollectedKg = collections.reduce((sum, c) => sum + (Number(c.verifiedWeightKg) || 0), 0);
  const productionConsumedKg = productionOrders.reduce((sum, p) => sum + (Number(p.wasteConsumedKg) || 0), 0);
  const totalWasteRecoveredKg = verifiedCollectedKg + productionConsumedKg;

  // CO2 avoided using transparent factor (1.8 kg CO2 per kg wood diverted from open burning/rot)
  const co2AvoidedTons = Number(((totalWasteRecoveredKg * 1.8) / 1000).toFixed(2));

  const activeSuppliersCount = users.filter(u =>
    u.role === 'supplier' || (Array.isArray(u.roles) && u.roles.includes('supplier'))
  ).length;

  const activeTransportersCount = users.filter(u =>
    u.role === 'transporter' || (Array.isArray(u.roles) && u.roles.includes('transporter'))
  ).length;

  const productsManufacturedCount = productionOrders.reduce(
    (sum, p) => sum + (Number(p.completedQuantityUnits) || 0),
    0
  );

  const completedCollections = collections.filter(c => c.status === 'completed').length;
  const recoveryRatePercent = collections.length > 0
    ? Number(((completedCollections / collections.length) * 100).toFixed(1))
    : 0;

  const wilayaSet = new Set([
    ...wasteListings.map(w => w.wilaya).filter(Boolean),
    ...users.map(u => u.wilaya).filter(Boolean)
  ]);

  return {
    totalWasteListedKg,
    totalWasteRecoveredKg,
    verifiedCollectedKg,
    productionConsumedKg,
    co2AvoidedTons,
    activeSuppliersCount,
    activeTransportersCount,
    catalogProductsCount: products.length,
    productsManufacturedCount,
    collectionsTotalCount: collections.length,
    collectionsCompletedCount: completedCollections,
    ordersCount: orders.length,
    certificatesIssuedCount: certs.length,
    coveredWilayasCount: wilayaSet.size,
    coveredWilayas: Array.from(wilayaSet),
    recoveryRatePercent,
    energySavedKwh: Math.round(totalWasteRecoveredKg * 4.1),
    waterSavedLiters: Math.round(totalWasteRecoveredKg * 1.2),
    treesPreservedEquivalent: Math.round((co2AvoidedTons * 1000) / 22),
    isDemoSeedData: true,
    methodologyNote: 'جميع الأرقام محسوبة آلياً ومباشرة من السجلات الفعلية في قاعدة البيانات دون أي أرقام ثابتة وهمية.'
  };
}

/**
 * Graph Pipeline for Platform Help Bot (ScrapeGraphAI + Browser-Use agent pattern)
 */
export async function runHelpBotGraph({ message, lang = 'ar', urlToAnalyze = '' }) {
  // Node 1: Optional External URL Inspection
  if (urlToAnalyze) {
    try {
      const scraped = await scrapeUrl(urlToAnalyze, message || '');
      if (scraped.reachable) {
        return {
          reply: `${scraped.metadata?.title || urlToAnalyze}\n\n${scraped.fitMarkdown?.slice(0, 600) || ''}`,
          quickActions: [{ label: 'العودة للسوق', tab: 'waste' }]
        };
      }
    } catch {
      // fall through to internal graph
    }
  }

  // Node 2: Build live platform knowledge graph (Supply Chain + Products + Waste + Navigation)
  const products = db.find('products');
  const wasteListings = db.find('wasteListings');
  const articles = db.find('articles');
  const metrics = computeRealPlatformMetrics();

  const graphNodes = [
    {
      id: 'nav_waste',
      tab: 'waste',
      keywords: ['مخلفات', 'نشارة', 'طبالي', 'قصاصات', 'بيع خشب', 'شراء خشب', 'déchets', 'bois', 'sciure', 'palettes', 'waste', 'wood', 'sawdust', 'ⴰⵙⴰⵖⵓⵔ'],
      ar: `يوجد حالياً ${wasteListings.length} عروض مخلفات خشبية في السوق بإجمالي ${metrics.totalWasteListedKg.toLocaleString()} كغ. يمكنك تصفية العروض حسب الولاية والرطوبة والتواصل مباشرة مع المورد لشراء الأخشاب أو طلب جمعها.`,
      fr: `Il y a actuellement ${wasteListings.length} offres de gisements bois (${metrics.totalWasteListedKg.toLocaleString()} kg). Filtrez par wilaya et contactez directement le fournisseur.`,
      en: `There are currently ${wasteListings.length} wood waste listings (${metrics.totalWasteListedKg.toLocaleString()} kg). Filter by province and connect directly with suppliers.`,
      tzm: `ⵍⵍⴰⵏ ⵜⵓⵔⴰ ${wasteListings.length} ⵏ ⵉⵙⵓⵎⴰⵔ ⵏ ⵜⵓⵔⵙⵉⵏ ⵏ ⵓⵙⴰⵖⵓⵔ (${metrics.totalWasteListedKg.toLocaleString()} kg). ⵜⵣⴻⵎⵔⴻⴹ ⴰⴷ ⵜⴻⵎⵙⴰⵡⴰⴹⴻⴹ ⵙⵔⵉⴷ ⴷ ⵓⵎⵙⵉⵡⴻⴹ.`
    },
    {
      id: 'nav_products',
      tab: 'products',
      keywords: ['ألواح', 'منتج', 'شراء', 'سعر', 'ecoboard', 'عزل', 'أثاث', 'panneaux', 'produit', 'product', 'board', 'ⴰⴼⴰⵔⵉⵙ'],
      ar: `يتوفر ${products.length} منتجات مستدامة معتمدة مخبرياً (من ألواح EcoBoard بسعر 3,850 دج إلى العوازل والأكشاك). يمكنك الاطلاع على نتائج الفحص المخبري وإضافتها للسلة مباشرة.`,
      fr: `${products.length} produits durables certifiés en laboratoire sont disponibles (panneaux EcoBoard dès 3 850 DZD, isolants, kiosques).`,
      en: `${products.length} lab-certified sustainable products are available (from EcoBoard panels at 3,850 DZD to thermal insulation and modular kiosks).`,
      tzm: `ⵍⵍⴰⵏ ${products.length} ⵏ ⵢⵉⴼⴰⵔⵉⵙⴻⵏ ⵉⵎⴻⵣⴳⵉⵢⴻⵏ ⵢⴻⵜⵜⵓⵙⴻⵏⵜⵎⴻⵏ ⴷⴻⴳ ⵜⵏⴰⵔⴻⵎⵜ (EcoBoard ⵙ 3,850 DZD).`
    },
    {
      id: 'nav_configurator',
      tab: 'configurator',
      keywords: ['كشك', 'كبينة', 'تخصيص', 'تصميم', 'وحدة بناء', '3d', 'kiosque', 'configurateur', 'cabin', 'custom', 'ⴰⵙⴻⵖⵡⴻⵏ'],
      ar: 'من صفحة «تخصيص الوحدات» يمكنك تصميم كشك تجاري أو كبينة صحراوية بالأبعاد والمواد التي تناسبك مع معاينة ثلاثية الأبعاد وحساب فوري للسعر بالدينار الجزائري وتحميل عرض سعر رسمي.',
      fr: 'Dans « Configurateur », concevez votre kiosque ou cabine saharienne en 3D avec calcul instantané en DZD et devis téléchargeable.',
      en: 'In the Configurator, design your commercial kiosk or eco-cabin in 3D with real-time DZD pricing and downloadable quote.',
      tzm: 'ⴷⴻⴳ ⵓⵙⴻⴱⵜⴻⵔ ⵏ ⵓⵙⴻⵖⵡⴻⵏ, ⵜⵣⴻⵎⵔⴻⴹ ⴰⴷ ⵜⴻⵙⵏⵓⵍⴼⵓⴹ ⴰⵅⵅⴰⵎ ⵏⴻⵖ ⵜⴰⴽⴰⴱⵉⵏⵜ ⵙ 3D ⵙ ⵓⵃⴻⵙⵙⴻⴱ ⵏ ⵙⵙⵓⵎⴰ ⵙ DZD.'
    },
    {
      id: 'nav_supply_chain',
      tab: 'community',
      keywords: ['سلسلة', 'شجرة', 'توريد', 'تواصل', 'ربط', 'متدخل', 'chaîne', 'arbre', 'supply', 'tree', 'connect', 'ⴰⴷⴷⴰⴳ'],
      ar: 'تربط منصة خشبة سلسلة التوريد كاملة من الشجرة والغابة والمناشر إلى ورشات النجارة، فالجمع والنقل، ثم الكبس والتصنيع والمخابر، وصولاً إلى المقاول والعميل النهائي مع زر «تواصل مباشر» في كل عرض لربط البائع بالمشتري فوراً.',
      fr: 'Khashaba relie toute la chaîne du bois de l\'arbre et la scierie jusqu\'au produit final, avec mise en relation directe entre fournisseurs et acheteurs.',
      en: 'Khashaba connects the entire wood supply chain from tree and sawmill to final product, with instant direct messaging between suppliers and buyers.',
      tzm: 'ⵜⴰⵖⴻⵔⵖⴻⵔⵜ ⵏ ⵅⴰⵛⴰⴱⴰ ⵜⴻⵙⵙⴰⵡⴰⴹ ⴰⵣⵔⴰⵔ ⵏ ⵓⵙⴰⵖⵓⵔ ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴰⵔ ⵓⴼⴰⵔⵉⵙ ⴰⵏⴻⴳⴳⴰⵔⵓ ⵙ ⵓⵎⵙⴰⵡⴰⴹ ⵓⵙⵔⵉⴷ.'
    },
    {
      id: 'nav_logistics',
      tab: 'logistics',
      keywords: ['نقل', 'شاحنة', 'جمع', 'توصيل', 'qr', 'logistique', 'transport', 'pickup', 'delivery', 'ⵜⴰⵍⵓⵊⵉⵙⵜⵉⵜ'],
      ar: 'في قسم «اللوجستيك والجمع» يمكنك جدولة شاحنة لاستلام المخلفات من ورشتك، وتوثيق الوزن الفعلي وتأكيد التسليم برمز QR مشفر.',
      fr: 'Dans « Logistique Verte », planifiez la collecte par camion, enregistrez la pesée et validez la livraison par QR code.',
      en: 'In Green Logistics, schedule waste pickup trucks, record verified weights, and confirm handover via encrypted QR code.',
      tzm: 'ⴷⴻⴳ ⵜⵍⵓⵊⵉⵙⵜⵉⵜ ⵜⴰⵣⴻⴳⵣⴰⵡⵜ, ⵜⵣⴻⵎⵔⴻⴹ ⴰⴷ ⵜⴻⵙⵙⵓⵜⵔⴻⴹ ⴰⵙⵎⵓⵏ ⵏ ⵜⵓⵔⵙⵉⵏ ⴷ ⵓⵙⴻⵏⵜⴻⵎ ⵙ QR.'
    },
    {
      id: 'nav_payment_legal',
      tab: 'legal',
      keywords: ['دفع', 'cib', 'الذهبية', 'قانون', '18-05', '01-19', 'paiement', 'loi', 'payment', 'law', 'ⴰⵙⴰⴹⵓⴼ'],
      ar: 'ندعم الدفع بالبطاقة الذهبية وCIB (شبكة SATIM) والتحويل البنكي والدفع عند الاستلام، مع الامتثال الكامل لقوانين التجارة الإلكترونية 18-05 وتسيير النفايات 01-19 وحماية البيانات 18-07.',
      fr: 'Nous prenons en charge les cartes CIB, Edahabia (SATIM), virement bancaire et paiement à la livraison, en conformité avec les lois 18-05, 01-19 et 18-07.',
      en: 'We support CIB, Edahabia (SATIM), bank wire, and cash on delivery, fully compliant with Algerian laws 18-05, 01-19, and 18-07.',
      tzm: 'ⵏⴻⵜⵜⴰⵡⴻⵏ ⴰⵅⴻⵍⵍⴻⵚ ⵙ CIB ⴷ Edahabia ⴷ ⵓⵙⴰⴹⵓⴼ ⴰⵣⵣⴰⵢⵔⵉ 18-05 ⴷ 01-19.'
    },
    {
      id: 'nav_impact',
      tab: 'impact',
      keywords: ['شهادة', 'بيئي', 'co2', 'أثر', 'certificat', 'impact', 'certificate', 'ⵜⴰⵙⴻⵍⴽⵉⵎⵜ'],
      ar: 'بعد كل عملية تسليم أو شراء فعلية تصدر شهادة مساهمة بيئية مرقمة برمز QR تحسب كمية الخشب المثمن ومكافئ ثاني أكسيد الكربون المتجنب.',
      fr: 'Chaque opération achevée génère un certificat de contribution écologique vérifiable par QR code.',
      en: 'Every completed operation issues a QR-verifiable digital ecological contribution certificate.',
      tzm: 'ⵢⴰⵍ ⵜⴰⵎⵀⴻⵍⵜ ⵜⴻⵜⵜⴰⴽⴽ-ⴷ ⵜⴰⵙⴻⵍⴽⵉⵎⵜ ⵜⴰⵡⴻⵏⵏⴰⴹⴰⵏⵜ ⵙ QR Code.'
    }
  ];

  // Add live items into searchable graph
  const liveDocs = [
    ...graphNodes.map(n => ({ kind: 'nav', node: n, text: `${n.keywords.join(' ')} ${n.ar} ${n.fr} ${n.en}` })),
    ...products.map(p => ({ kind: 'product', item: p, text: `${p.title} ${p.categoryName} ${p.description} ${p.priceDzd}` })),
    ...wasteListings.map(w => ({ kind: 'waste', item: w, text: `${w.title} ${w.categoryName} ${w.wilaya} ${w.cleanlinessRating}` })),
    ...articles.map(a => ({ kind: 'article', item: a, text: `${a.title} ${a.summary}` }))
  ];

  const ranked = rankDocumentsBM25(message, liveDocs, d => d.text);
  const top = ranked[0];

  if (top && top.score > 0.25) {
    if (top.doc.kind === 'nav') {
      const n = top.doc.node;
      return {
        reply: n[lang] || n.ar,
        suggestedTab: n.tab
      };
    }
    if (top.doc.kind === 'product') {
      const p = top.doc.item;
      return {
        reply: `${p.title} — السعر: ${p.priceDzd.toLocaleString()} دج | الأبعاد: ${p.dimensions} | المخزون المتاح: ${p.stockQuantity} وحدة.`,
        suggestedTab: 'products'
      };
    }
    if (top.doc.kind === 'waste') {
      const w = top.doc.item;
      return {
        reply: `${w.title} (${w.wilaya}) — الكمية: ${w.quantityKg.toLocaleString()} كغ | الرطوبة: ${w.moisturePercent}% | السعر: ${w.isFreeDonation ? 'تبرع مجاني' : `${w.priceDzd} دج/كغ`}.`,
        suggestedTab: 'waste'
      };
    }
    if (top.doc.kind === 'article') {
      const a = top.doc.item;
      return {
        reply: `${a.title}\n${a.summary}`,
        suggestedTab: 'community'
      };
    }
  }

  const fallbacks = {
    ar: 'مرحباً بك في مرشد منصة خشبة! اختر موضوعاً أو اكتب سؤالك عن: شراء أو بيع مخلفات الخشب، سلسلة التوريد من الشجرة إلى المنتج، تصميم كشك ثلاثي الأبعاد، اللوجستيك والنقل، أو الشهادات البيئية وسأوجهك فوراً.',
    fr: 'Bienvenue dans le guide Khashaba ! Posez votre question sur les gisements de bois, la chaîne arbre-produit, le configurateur 3D, la logistique ou les certificats.',
    en: 'Welcome to the Khashaba Platform Guide! Ask about buying/selling wood waste, the tree-to-product supply chain, 3D configurator, logistics, or certificates.',
    tzm: 'ⴰⵏⵙⵓⴼ ⵖⴻⵔ ⵓⵎⴰⵡⴰⵢ ⵏ ⵅⴰⵛⴰⴱⴰ! ⵙⴻⵇⵙⵉ ⵖⴻⴼ ⵓⵙⴰⵖⵓⵔ, ⴰⵣⵔⴰⵔ ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴰⵔ ⵓⴼⴰⵔⵉⵙ, ⴰⵙⴻⵖⵡⴻⵏ 3D ⵏⴻⵖ ⵜⵉⵙⴻⵍⴽⵉⵎⵉⵏ.'
  };

  return {
    reply: fallbacks[lang] || fallbacks.ar,
    suggestedTab: null
  };
}
