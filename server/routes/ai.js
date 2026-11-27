import express from 'express';
import db from '../db/db.js';
import {
  rankDocumentsBM25,
  scrapeUrl,
  extractWasteSpecsFromText
} from '../services/webIntelligence.js';

const router = express.Router();

const KNOWLEDGE_BASE = [
  {
    id: 'kb_sawdust',
    triggers: ['نشارة', 'sawdust', 'sciure', 'خشب الصنوبر'],
    searchText: 'نشارة الخشب النظيفة الصنوبر السويدي الرطوبة 8% 10% كبس ألواح EcoBoard نقاط بيئية sawdust sciure bois propre',
    responseAr: 'نشارة الخشب النظيفة (خاصة الصنوبر الأبيض والسويدي) تعتبر من أعلى المدخلات قيمة في منصة خشبة. يتم فرزها وتجفيفها لضبط الرطوبة بين 8% و10%، ثم كبسها حرارياً لصناعة ألواح «خشبة-EcoBoard» أو حبيبات الوقود الحيوي (Pellets). إذا كانت ورشتك تولد نشارة نظيفة خالية من الغراء والمسامير، يمكنك نشر عرضها واستلام 25 نقطة بيئية فورية وجدولة شاحنة لجمعها.',
    responseFr: 'La sciure propre (notamment pin d\'Alep ou pin sylvestre) est valorisée prioritairement pour fabriquer nos panneaux composites éco-responsables EcoBoard ou des granulés. L\'humidité doit être calibrée entre 8% et 10%. Vous pouvez publier votre gisement et programmer une collecte.',
    responseEn: 'Clean sawdust is a premium raw material on Khashaba. It is sorted, dried to 8-10% moisture, and hot-pressed into high-density EcoBoards or biomass pellets. Register your lot to earn eco-points and schedule collection.'
  },
  {
    id: 'kb_pallets',
    triggers: ['طبالي', 'palettes', 'pallets', 'صناديق'],
    searchText: 'الطبالي الخشبية الصناديق Euro-Pallets تفكيك أثاث حضري بسكرة سيدي عقبة شاحنات نقل',
    responseAr: 'الطبالي الخشبية (Euro-Pallets) والصناديق تخضع لفرز دقيق: السليمة منها تُعاد صيانتها واستخدامها في سلاسل الإمداد اللوجستي، بينما الألواح المتضررة يتم تفكيكها وصقلها لإنتاج مقاعد حدائقية وأثاث حضري مستدام، أو طحنها لإعادة الكبس. نوفر خدمة الجمع الميداني عبر شاحناتنا في ولاية بسكرة والولايات المجاورة.',
    responseFr: 'Les palettes en bois et caisses sont triées : les palettes intactes sont réemployées, tandis que le bois endommagé est raboté pour le mobilier urbain durable ou broyé pour compression.',
    responseEn: 'Wooden pallets and crates undergo rigorous sorting. Intact units are refurbished for reuse, while damaged boards are upcycled into urban furniture or chipped for composite board manufacturing.'
  },
  {
    id: 'kb_configurator',
    triggers: ['كشك', 'وحدة بناء', 'kiosque', 'prefabricated', 'configurator', 'تخصيص'],
    searchText: 'أداة تخصيص وحدات البناء كشك تجاري كبينة صحراوية مسبقة الصنع 3D أبعاد سعر بالدينار الجزائري طاقة شمسية خصم 5%',
    responseAr: 'توفر أداة تخصيص وحدات البناء الذكية (Smart Configurator) إمكانية تصميم كشك تجاري أو كبينة صحراوية مسبقة الصنع بالأبعاد التي تختارها (مساحات من 6 م² إلى 50 م²). السعر يحسب لحظياً بدقة بالدينار الجزائري ويشمل الهيكل، الألواح، العوازل الحرارية، النوافذ والأبواب، مع خيار إضافة الإنارة الشمسية وشحنها وتركيبها مباشرة في موقعك، بالإضافة لخصم 5% للاقتصاد الدائري.',
    responseFr: 'Notre configurateur 3D vous permet de concevoir des kiosques commerciaux et cabines sahariennes préfabriquées sur mesure. Le tarif est calculé dynamiquement en DZD avec isolation thermique adaptée au climat aride.',
    responseEn: 'Our Smart Configurator lets you design custom modular kiosks and eco-cabins (6m² to 50m²). Real-time Algerian DZD pricing includes structure, insulation, openings, solar kit options, and delivery.'
  },
  {
    id: 'kb_payment',
    triggers: ['دفع', 'cib', 'edahabia', 'paiement', 'payment', 'satim', 'البطاقة الذهبية'],
    searchText: 'الدفع الإلكتروني البطاقة الذهبية بريد الجزائر البطاقة البنكية CIB SATIM GIE Monétique تحويل بنكي RIB تسبيق 30% قانون 18-05',
    responseAr: 'تدعم منصة خشبة وسائل الدفع الوطنية الجزائرية المعتمدة بالتنسيق مع GIE Monétique وشركة SATIM: البطاقة الذهبية لبريد الجزائر، والبطاقة البنكية CIB، بالإضافة للتحويل البنكي المباشر (RIB) وخيار دفع تسبيق 30% للوحدات المصنوعة حسب الطلب. جميع المعاملات مشفرة وتخضع للقانون رقم 18-05 المتعلق بالتجارة الإلكترونية.',
    responseFr: 'Khashaba intègre les solutions de paiement électronique algériennes certifiées : Carte CIB, Carte Edahabia d\'Algérie Poste, virement bancaire et acompte contractuel de 30% conformément à la loi 18-05.',
    responseEn: 'Khashaba supports official Algerian payment methods through GIE Monétique & SATIM: Edahabia card, CIB bank card, direct bank wire, and 30% advance deposits for custom manufacturing.'
  },
  {
    id: 'kb_legal',
    triggers: ['قانون', 'تشريع', 'loi', 'legal', '01-19', '18-07', 'نفايات', 'عزل'],
    searchText: 'القانون الجزائري 01-19 25-02 تسيير النفايات عزل كيميائي 18-07 25-11 حماية المعطيات الشخصية ANPDP 18-05 السجل التجاري NIF',
    responseAr: 'تلتزم منصة خشبة بأحكام القانون 01-19 وتعديلاته 25-02 بشأن تسيير ومراقبة النفايات (حيث تُعزل الأخشاب المعالجة كيميائياً في منطقة الحجر البيئي لمنع التلوث)، والقانون 18-07 وتعديلاته 25-11 لحماية المعطيات الشخصية، والقانون 18-05 للتجارة الإلكترونية. لا نمنح شارة المورد الموثق إلا بعد مراجعة السجل التجاري والبطاقة الجبائية.',
    responseFr: 'La plateforme se conforme strictement à la loi 01-19 modifiée 25-02 (gestion des déchets et traçabilité), la loi 18-07 / 25-11 (protection des données) et la loi 18-05 (commerce électronique).',
    responseEn: 'Khashaba adheres to Algerian Law 01-19 / 25-02 on waste management and traceability, Law 18-07 / 25-11 on personal data protection, and Law 18-05 on electronic commerce.'
  },
  {
    id: 'kb_certificates',
    triggers: ['شهادة', 'أثر بيئي', 'co2', 'certificate', 'carbone', 'qr'],
    searchText: 'شهادة مساهمة بيئية رقمية QR Code تحقق CO2 1.8 كغ طاقة ماء أثر بيئي بسكرة',
    responseAr: 'بعد كل عملية تسليم مخلفات أو شراء منتجات مستدامة، تصدر المنصة شهادة مساهمة بيئية رقمية مرقمة ومزودة برمز QR مشفر للتحقق الفوري. تُظهر الشهادة كمية الخشب المسترجع بالكيلوغرام وكمية انبعاثات ثاني أكسيد الكربون المتجنبة (بمعامل 1.8 كغ CO2 لكل 1 كغ خشب) والطاقة المحفوظة.',
    responseFr: 'Chaque transaction génère un certificat d\'impact environnemental numérique muni d\'un QR code vérifiable, attestant du volume de bois détourné des décharges et des émissions de CO2 évitées.',
    responseEn: 'Each completed transaction yields a verifiable Digital Ecological Contribution Certificate with QR verification, calculating diverted wood weight and avoided CO2 emissions.'
  }
];

// CHAT WITH KHASHABA AI (Powered by Crawl4AI BM25 Retrieval + Live DB Grounding)
router.post('/chat', async (req, res) => {
  const { message, lang = 'ar', urlToAnalyze } = req.body;
  if (!message && !urlToAnalyze) {
    return res.status(400).json({ success: false, message: 'رسالة المحادثة مطلوبة' });
  }

  // Optional live URL extraction if user pastes a link or requests web analysis
  if (urlToAnalyze) {
    try {
      const scraped = await scrapeUrl(urlToAnalyze, message || '');
      if (scraped.reachable) {
        return res.json({
          success: true,
          mode: 'web_intelligence',
          reply: `تم تحليل الرابط بنجاح (${scraped.latencyMs}ms):\n📌 العنوان: ${scraped.metadata?.title}\n\n${scraped.fitMarkdown?.slice(0, 650) || 'لا يوجد نص مقروء.'}`,
          sourceMetadata: scraped.metadata
        });
      }
    } catch (err) {
      return res.json({
        success: true,
        reply: `تعذر تحليل الرابط المرفق: ${err.message}`
      });
    }
  }

  const query = (message || '').toLowerCase();

  // Build unified corpus from Knowledge Base + Live Products + Live Waste Listings
  const products = db.find('products');
  const wasteListings = db.find('wasteListings');
  const articles = db.find('articles');

  const corpus = [
    ...KNOWLEDGE_BASE.map(kb => ({ type: 'kb', item: kb, text: `${kb.searchText} ${kb.responseAr}` })),
    ...products.map(p => ({
      type: 'product',
      item: p,
      text: `${p.title} ${p.categoryName} ${p.description} ${p.formaldehydeClass} ${p.priceDzd} دج`
    })),
    ...wasteListings.map(w => ({
      type: 'waste',
      item: w,
      text: `${w.title} ${w.categoryName} ${w.wilaya} ${w.cleanlinessRating} ${w.quantityKg} كغ`
    })),
    ...articles.map(a => ({
      type: 'article',
      item: a,
      text: `${a.title} ${a.summary} ${a.category}`
    }))
  ];

  // Exact trigger check first, then BM25 ranking
  let kbMatch = KNOWLEDGE_BASE.find(item =>
    item.triggers.some(tr => query.includes(tr.toLowerCase()))
  );

  const ranked = rankDocumentsBM25(message, corpus, d => d.text);
  const topHit = ranked[0];

  let replyText = '';
  let sources = [];

  if (kbMatch) {
    if (lang === 'fr') replyText = kbMatch.responseFr;
    else if (lang === 'en') replyText = kbMatch.responseEn;
    else replyText = kbMatch.responseAr;
    sources.push({ type: 'knowledge_base', id: kbMatch.id });
  } else if (topHit && topHit.score > 0.35) {
    if (topHit.doc.type === 'kb') {
      const kb = topHit.doc.item;
      replyText = lang === 'fr' ? kb.responseFr : (lang === 'en' ? kb.responseEn : kb.responseAr);
    } else if (topHit.doc.type === 'product') {
      const p = topHit.doc.item;
      replyText = `من كتالوج المنصة الفعلي:\n🪵 **${p.title}**\n• السعر الرسمي: **${p.priceDzd.toLocaleString()} دج**\n• الأبعاد: ${p.dimensions}\n• نسبة الخشب المعاد تثمينه: ${p.recycledWoodPercent}%\n• تصنيف السلامة: ${p.formaldehydeClass}\n• المخزون المتاح حالياً: ${p.stockQuantity} وحدة.`;
    } else if (topHit.doc.type === 'waste') {
      const w = topHit.doc.item;
      replyText = `عرض مخلفات متاح حالياً في السوق:\n♻️ **${w.title}**\n• الولاية: ${w.wilaya}\n• الكمية المتوفرة: ${w.quantityKg.toLocaleString()} كغ (نسبة الرطوبة: ${w.moisturePercent}%)\n• السعر: ${w.isFreeDonation ? 'تبرع مجاني' : `${w.priceDzd} دج/كغ`}.`;
    } else if (topHit.doc.type === 'article') {
      const a = topHit.doc.item;
      replyText = `مقال ذو صلة من مركز المعرفة:\n📘 **${a.title}**\n${a.summary}`;
    }
    sources.push({ type: topHit.doc.type, score: Number(topHit.score.toFixed(2)) });
  } else {
    if (lang === 'fr') {
      replyText = 'Merci de contacter KHASHABA AI. Je peux vous orienter sur la valorisation des déchets de bois, la configuration d\'unités modulaires, le paiement CIB/Edahabia, ou le calcul de votre certificat d\'impact environnemental à Biskra et en Algérie.';
    } else if (lang === 'en') {
      replyText = 'Welcome to KHASHABA AI. I can guide you on wood waste recovery, custom modular units, Algerian CIB/Edahabia payments, or digital carbon footprint certificates.';
    } else {
      replyText = 'أهلاً بك في المساعد الذكي لمنصة «خشبة» المدعوم بمحرك الاسترجاع الدلالي BM25. يمكنني مساعدتك في تصنيف المخلفات الخشبية، جلب أسعار المنتجات الفعلية، تقدير تكلفة وحدات البناء الجاهزة، إجراءات الجمع في بسكرة، الدفع بـ CIB والبطاقة الذهبية، وإصدار شهادات الأثر البيئي.';
    }
  }

  res.json({
    success: true,
    reply: replyText,
    retrievalEngine: 'BM25Okapi-Multilingual',
    sources,
    suggestedTopics: [
      'كيف أسجل مخلفات النجارة الخاصة بورشيتي؟',
      'ما هي مواصفات وأسعار ألواح خشب EcoBoard؟',
      'كيف تصمم كشكاً تجارياً مسبق الصنع؟',
      'كيف يتم التحقق من الشهادة البيئية بالـ QR؟'
    ]
  });
});

// FIRECRAWL / CRAWL4AI SCRAPE ENDPOINT (HTML -> Fit Markdown + Metadata + Links)
router.post('/scrape', async (req, res) => {
  const { url, query = '' } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, message: 'الرجاء إدخال رابط URL صالح' });
  }

  try {
    const result = await scrapeUrl(url, query);
    res.json({ success: true, result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// STRUCTURED WOOD WASTE SPEC EXTRACTOR (Firecrawl /extract pattern)
router.post('/extract-waste-specs', (req, res) => {
  const { rawText } = req.body;
  if (!rawText || !rawText.trim()) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال النص الوصفي للمخلفات لتحليله' });
  }

  const extracted = extractWasteSpecsFromText(rawText);
  res.json({
    success: true,
    extractor: 'KHASHABA-SchemaExtractor-v1',
    extracted
  });
});

export default router;
