import express from 'express';
import db from '../db/db.js';

const router = express.Router();

const KNOWLEDGE_BASE = [
  {
    triggers: ['نشارة', 'sawdust', 'sciure', 'خشب الصنوبر'],
    responseAr: 'نشارة الخشب النظيفة (خاصة الصنوبر الأبيض والسويدي) تعتبر من أعلى المدخلات قيمة في منصة خشبة. يتم فرزها وتجفيفها لضبط الرطوبة بين 8% و10%، ثم كبسها حرارياً لصناعة ألواح «خشبة-EcoBoard» أو حبيبات الوقود الحيوي (Pellets). إذا كانت ورشتك تولد نشارة نظيفة خالية من الغراء والمسامير، يمكنك نشر عرضها واستلام 25 نقطة بيئية فورية وجدولة شاحنة لجمعها.',
    responseFr: 'La sciure propre (notamment pin d\'Alep ou pin sylvestre) est valorisée prioritairement pour fabriquer nos panneaux composites éco-responsables EcoBoard ou des granulés. L\'humidité doit être calibrée entre 8% et 10%. Vous pouvez publier votre gisement et programmer une collecte.',
    responseEn: 'Clean sawdust is a premium raw material on Khashaba. It is sorted, dried to 8-10% moisture, and hot-pressed into high-density EcoBoards or biomass pellets. Register your lot to earn eco-points and schedule collection.'
  },
  {
    triggers: ['طبالي', 'palettes', 'pallets', 'صناديق'],
    responseAr: 'الطبالي الخشبية (Euro-Pallets) والصناديق تخضع لفرز دقيق: السليمة منها تُعاد صيانتها واستخدامها في سلاسل الإمداد اللوجستي، بينما الألواح المتضررة يتم تفكيكها وصقلها لإنتاج مقاعد حدائقية وأثاث حضري مستدام، أو طحنها لإعادة الكبس. نوفر خدمة الجمع الميداني عبر شاحناتنا في ولاية بسكرة والولايات المجاورة.',
    responseFr: 'Les palettes en bois et caisses sont triées : les palettes intactes sont réemployées, tandis que le bois endommagé est raboté pour le mobilier urbain durable ou broyé pour compression.',
    responseEn: 'Wooden pallets and crates undergo rigorous sorting. Intact units are refurbished for reuse, while damaged boards are upcycled into urban furniture or chipped for composite board manufacturing.'
  },
  {
    triggers: ['كشك', 'وحدة بناء', 'kiosque', 'prefabricated', 'configurator', 'سعر'],
    responseAr: 'توفر أداة تخصيص وحدات البناء الذكية (Smart Configurator) إمكانية تصميم كشك تجاري أو كبينة صحراوية مسبقة الصنع بالأبعاد التي تختارها (مساحات من 6 م² إلى 50 م²). السعر يحسب لحظياً بدقة بالدينار الجزائري ويشمل الهيكل، الألواح، العوازل الحرارية، النوافذ والأبواب، مع خيار إضافة الإنارة الشمسية وشحنها وتركيبها مباشرة في موقعك، بالإضافة لخصم 5% للاقتصاد الدائري.',
    responseFr: 'Notre configurateur 3D vous permet de concevoir des kiosques commerciaux et cabines sahariennes préfabriquées sur mesure. Le tarif est calculé dynamiquement en DZD avec isolation thermique adaptée au climat aride.',
    responseEn: 'Our Smart Configurator lets you design custom modular kiosks and eco-cabins (6m² to 50m²). Real-time Algerian DZD pricing includes structure, insulation, openings, solar kit options, and delivery.'
  },
  {
    triggers: ['دفع', 'cib', 'edahabia', 'paiement', 'payment', 'satim', 'البطاقة الذهبية'],
    responseAr: 'تدعم منصة خشبة وسائل الدفع الوطنية الجزائرية المعتمدة بالتنسيق مع GIE Monétique وشركة SATIM: البطاقة الذهبية لبريد الجزائر، والبطاقة البنكية CIB، بالإضافة للتحويل البنكي المباشر (RIB) وخيار دفع تسبيق 30% للوحدات المصنعة حسب الطلب. جميع المعاملات مشفرة وتخضع للقانون رقم 18-05 المتعلق بالتجارة الإلكترونية.',
    responseFr: 'Khashaba intègre les solutions de paiement électronique algériennes certifiées : Carte CIB, Carte Edahabia d\'Algérie Poste, virement bancaire et acompte contractuel de 30% conformément à la loi 18-05.',
    responseEn: 'Khashaba supports official Algerian payment methods through GIE Monétique & SATIM: Edahabia card, CIB bank card, direct bank wire, and 30% advance deposits for custom manufacturing.'
  },
  {
    triggers: ['قانون', 'تشريع', 'loi', 'legal', '01-19', '18-07', 'نفايات'],
    responseAr: 'تلتزم منصة خشبة بأحكام القانون 01-19 وتعديلاته 25-02 بشأن تسيير ومراقبة النفايات (حيث تُعزل الأخشاب المعالجة كيميائياً في منطقة الحجر البيئي لمنع التلوث)، والقانون 18-07 وتعديلاته 25-11 لحماية المعطيات الشخصية، والقانون 18-05 للتجارة الإلكترونية. لا نمنح شارة المورد الموثق إلا بعد مراجعة السجل التجاري والبطاقة الجبائية.',
    responseFr: 'La plateforme se conforme strictement à la loi 01-19 modifiée 25-02 (gestion des déchets et traçabilité), la loi 18-07 / 25-11 (protection des données) et la loi 18-05 (commerce électronique).',
    responseEn: 'Khashaba adheres to Algerian Law 01-19 / 25-02 on waste management and traceability, Law 18-07 / 25-11 on personal data protection, and Law 18-05 on electronic commerce.'
  },
  {
    triggers: ['شهادة', 'أثر بيئي', 'co2', 'certificate', 'carbone'],
    responseAr: 'بعد كل عملية تسليم مخلفات أو شراء منتجات مستدامة، تصدر المنصة شهادة مساهمة بيئية رقمية مرقمة ومزودة برمز QR مشفر للتحقق الفوري. تُظهر الشهادة كمية الخشب المسترجع بالكيلوغرام وكمية انبعاثات ثاني أكسيد الكربون المتجنبة (بمعامل 1.8 كغ CO2 لكل 1 كغ خشب) والطاقة المحفوظة.',
    responseFr: 'Chaque transaction génère un certificat d\'impact environnemental numérique muni d\'un QR code vérifiable, attestant du volume de bois détourné des décharges et des émissions de CO2 évitées.',
    responseEn: 'Each completed transaction yields a verifiable Digital Ecological Contribution Certificate with QR verification, calculating diverted wood weight and avoided CO2 emissions.'
  }
];

// CHAT WITH KHASHABA AI
router.post('/chat', (req, res) => {
  const { message, lang = 'ar' } = req.body;
  if (!message) {
    return res.status(400).json({ success: false, message: 'رسالة المحادثة مطلوبة' });
  }

  const query = message.toLowerCase();

  // Find matching knowledge base entry
  let match = KNOWLEDGE_BASE.find(item =>
    item.triggers.some(tr => query.includes(tr.toLowerCase()))
  );

  let replyText = '';
  if (match) {
    if (lang === 'fr') replyText = match.responseFr;
    else if (lang === 'en') replyText = match.responseEn;
    else replyText = match.responseAr;
  } else {
    // Intelligent fallback tailored to Khashaba platform
    if (lang === 'fr') {
      replyText = 'Merci de contacter KHASHABA AI. Je peux vous orienter sur la valorisation des déchets de bois, la configuration d\'unités modulaires, le paiement CIB/Edahabia, ou le calcul de votre certificat d\'impact environnemental à Biskra et en Algérie. Précisez votre question ou demandez l\'assistance d\'un conseiller.';
    } else if (lang === 'en') {
      replyText = 'Welcome to KHASHABA AI. I can guide you on wood waste recovery, custom modular units, Algerian CIB/Edahabia payments, or digital carbon footprint certificates. Please clarify your query or ask to connect with a support agent.';
    } else {
      replyText = 'أهلاً بك في المساعد الذكي لمنصة «خشبة». يمكنني مساعدتك في تصنيف المخلفات الخشبية، تقدير تكلفة وحدات البناء الجاهزة، إجراءات الجمع والنقل اللوجستي في بسكرة، الدفع بالبطاقة الذهبية أو CIB، وإصدار شهادات المساهمة البيئية. كيف يمكنني خدمتك اليوم؟';
    }
  }

  res.json({
    success: true,
    reply: replyText,
    suggestedTopics: [
      'كيف أسجل مخلفات النجارة الخاصة بورشيتي؟',
      'ما هي مواصفات وأسعار ألواح خشب EcoBoard؟',
      'كيف تصمم كشكاً تجارياً مسبق الصنع؟',
      'كيف يتم التحقق من الشهادة البيئية بالـ QR؟'
    ]
  });
});

export default router;
