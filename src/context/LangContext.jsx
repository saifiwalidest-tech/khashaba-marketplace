import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  ar: {
    brandName: 'خشبة',
    tagline: 'من الشجرة والمخلفات... إلى القيمة المستدامة',
    navHome: 'الرئيسية',
    navWaste: 'سوق المخلفات',
    navProducts: 'سوق المنتجات',
    navConfigurator: 'تخصيص الوحدات',
    navLogistics: 'اللوجستيك والجمع',
    navProduction: 'الإنتاج والجودة',
    navTracking: 'تتبع الطلبات',
    navImpact: 'الأثر والشهادات',
    navRfq: 'صفقات B2B',
    navRewards: 'المكافآت',
    navCommunity: 'المجتمع والروابط',
    navLegal: 'القوانين والامتثال',
    navDashboard: 'لوحة التحكم',
    navLogin: 'تسجيل الدخول',
    navRegister: 'إنشاء حساب',
    heroTitle: 'نربط سلسلة توريد الخشب من الشجرة إلى المنتوج النهائي وفق الاقتصاد الدائري',
    heroSubtitle: 'منصة جزائرية متكاملة تجمع الغابات والمناشر وورشات النجارة والناقلين والمصانع والمشترين لتحويل الأخشاب ومخلفاتها إلى منتجات بناء مستدامة.',
    heroBrowseMarket: 'تصفح سوق المنتجات',
    heroOfferWaste: 'اعرض مخلفاتك',
    heroCustomUnit: 'صمم وحدتك الخاصة',
    heroJoinPartner: 'انضم كشريك موثق',
    pilotHubBadge: 'القطب التجريبي: ولاية بسكرة — من الشجرة إلى المنتوج',
    statsListed: 'إجمالي الأخشاب المعروضة',
    statsRecovered: 'الكمية المسترجعة والمعالجة فعلياً',
    statsCo2: 'انبعاثات CO2 المتجنبة',
    statsSuppliers: 'الموردون النشطون',
    statsProducts: 'منتجات مصنعة',
    currency: 'دج (DZD)',
    switchRole: 'تبديل الدور',
    logout: 'تسجيل الخروج',
    welcomeBack: 'مرحباً بك',
    cart: 'السلة',
    checkout: 'إتمام الطلب',
    searchPlaceholder: 'ابحث عن مخلفات، ألواح، أكشاك، موردين...',
    verifiedPro: 'مؤسسة موثقة رسمياً',
    viewDetails: 'عرض التفاصيل',
    addToCart: 'إضافة للسلة',
    requestQuotation: 'طلب عرض سعر',
    downloadPdf: 'تحميل كملف PDF',
    audioGuideTitle: 'دليل صوتي (3 دقائق)',
    audioGuideBtn: 'استمع لشرح الاقتصاد الدائري والمنصة (3 د)',
    helpBotName: 'مرشد خشبة',
    helpBotSubtitle: 'إجابات فورية وتوجيه سريع داخل المنصة',
    directConnect: 'تواصل مباشر مع المورد',
    rightsOwner: 'mechounechmansouriaymen'
  },
  fr: {
    brandName: 'KHASHABA',
    tagline: 'De l\'arbre et des déchets... vers la valeur durable',
    navHome: 'Accueil',
    navWaste: 'Gisements Bois',
    navProducts: 'Produits Durables',
    navConfigurator: 'Configurateur',
    navLogistics: 'Logistique Verte',
    navProduction: 'Production ERP',
    navTracking: 'Suivi Commande',
    navImpact: 'Impact & Certificats',
    navRfq: 'Marchés B2B',
    navRewards: 'Récompenses',
    navCommunity: 'Communauté',
    navLegal: 'Conformité Légale',
    navDashboard: 'Tableau de bord',
    navLogin: 'Connexion',
    navRegister: 'Inscription',
    heroTitle: 'Connecter toute la chaîne du bois de l\'arbre au produit final selon l\'économie circulaire',
    heroSubtitle: 'Plateforme algérienne reliant forêts, scieries, menuiseries, transporteurs, usines et acheteurs pour transformer le bois et ses résidus en solutions durables.',
    heroBrowseMarket: 'Explorer le marché',
    heroOfferWaste: 'Proposer un gisement',
    heroCustomUnit: 'Concevoir un module',
    heroJoinPartner: 'Devenir partenaire',
    pilotHubBadge: 'Hub Pilote : Wilaya de Biskra — De l\'arbre au produit',
    statsListed: 'Bois disponible sur le marché',
    statsRecovered: 'Volume réellement récupéré & traité',
    statsCo2: 'Émissions CO2 évitées',
    statsSuppliers: 'Fournisseurs actifs',
    statsProducts: 'Produits usinés',
    currency: 'DZD',
    switchRole: 'Changer de rôle',
    logout: 'Déconnexion',
    welcomeBack: 'Bienvenue',
    cart: 'Panier',
    checkout: 'Passer commande',
    searchPlaceholder: 'Rechercher gisements, panneaux, modules...',
    verifiedPro: 'Établissement vérifié',
    viewDetails: 'Détails',
    addToCart: 'Ajouter au panier',
    requestQuotation: 'Demander un devis',
    downloadPdf: 'Télécharger en PDF',
    audioGuideTitle: 'Guide Audio (3 min)',
    audioGuideBtn: 'Écouter le guide Économie Circulaire (3 min)',
    helpBotName: 'Guide Khashaba',
    helpBotSubtitle: 'Réponses rapides et orientation sur la plateforme',
    directConnect: 'Contact direct fournisseur',
    rightsOwner: 'mechounechmansouriaymen'
  },
  en: {
    brandName: 'KHASHABA',
    tagline: 'From Tree & Waste... to Sustainable Value',
    navHome: 'Home',
    navWaste: 'Wood Waste',
    navProducts: 'Green Products',
    navConfigurator: 'Configurator',
    navLogistics: 'Green Logistics',
    navProduction: 'Production ERP',
    navTracking: 'Order Tracking',
    navImpact: 'Impact & Certs',
    navRfq: 'B2B RFQ',
    navRewards: 'Green Rewards',
    navCommunity: 'Community & Hub',
    navLegal: 'Legal Compliance',
    navDashboard: 'Dashboard',
    navLogin: 'Sign In',
    navRegister: 'Register',
    heroTitle: 'Connecting the Wood Supply Chain from Tree to Final Product via Circular Economy',
    heroSubtitle: 'An integrated Algerian platform linking forestry, sawmills, carpentry workshops, transporters, factories, and buyers to turn wood and waste into sustainable products.',
    heroBrowseMarket: 'Explore Marketplace',
    heroOfferWaste: 'List Wood Waste',
    heroCustomUnit: 'Design Custom Unit',
    heroJoinPartner: 'Join as Eco-Partner',
    pilotHubBadge: 'Pilot Hub: Biskra Province — From Tree to Product',
    statsListed: 'Listed Wood Volume',
    statsRecovered: 'Verified Recovered & Processed',
    statsCo2: 'Avoided CO2 Emissions',
    statsSuppliers: 'Active Suppliers',
    statsProducts: 'Manufactured Items',
    currency: 'DZD',
    switchRole: 'Switch Role',
    logout: 'Sign Out',
    welcomeBack: 'Welcome back',
    cart: 'Cart',
    checkout: 'Checkout',
    searchPlaceholder: 'Search waste, boards, kiosks, suppliers...',
    verifiedPro: 'Verified Business',
    viewDetails: 'View Details',
    addToCart: 'Add to Cart',
    requestQuotation: 'Request Quote',
    downloadPdf: 'Download PDF',
    audioGuideTitle: 'Audio Guide (3 min)',
    audioGuideBtn: 'Listen: Circular Economy & Platform (3 min)',
    helpBotName: 'Khashaba Guide',
    helpBotSubtitle: 'Instant answers without searching the site',
    directConnect: 'Connect with Supplier',
    rightsOwner: 'mechounechmansouriaymen'
  },
  tzm: {
    brandName: 'ⵅⴰⵛⴰⴱⴰ',
    tagline: 'ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴷ ⵜⵓⵔⵙⵉⵏ... ⴰⵔ ⵡⴰⵣⴰⵍ ⵉⵎⴻⵣⴳⵉ',
    navHome: 'ⴰⵙⵏⵓⴱⴻⴳ',
    navWaste: 'ⴰⴳⴷⵓⵣ ⵏ ⵜⵓⵔⵙⵉⵏ',
    navProducts: 'ⵉⴼⴰⵔⵉⵙⴻⵏ ⵉⵣⴻⴳⵣⴰⵡⴻⵏ',
    navConfigurator: 'ⴰⵙⴻⵖⵡⴻⵏ 3D',
    navLogistics: 'ⵜⴰⵍⵓⵊⵉⵙⵜⵉⵜ',
    navProduction: 'ⴰⵙⵏⵓⵍⴼⵓ ERP',
    navTracking: 'ⴰⴹⴼⴰⵔ ⵏ ⵜⵍⴰⴷⵏⵉⵏ',
    navImpact: 'ⵜⵉⵙⴻⵍⴽⵉⵎⵉⵏ',
    navRfq: 'ⵉⵎⵀⴰⵡⴰⴹⴻⵏ B2B',
    navRewards: 'ⴰⵔⵔⴰⵣⴻⵏ',
    navCommunity: 'ⵜⴰⵎⴻⵜⵜⵉ',
    navLegal: 'ⴰⵙⴰⴹⵓⴼ',
    navDashboard: 'ⵜⴰⴼⴻⵍⵡⵉⵜ',
    navLogin: 'ⴰⴽⵛⴰⵎ',
    navRegister: 'ⴰⵙⴻⴽⵍⴻⵙ',
    heroTitle: 'ⵏⴻⵙⵙⴰⵡⴰⴹ ⴰⵣⵔⴰⵔ ⵏ ⵓⵙⴰⵖⵓⵔ ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴰⵔ ⵓⴼⴰⵔⵉⵙ ⴰⵏⴻⴳⴳⴰⵔⵓ ⵙ ⵜⴷⴰⵎⵙⴰ ⵜⴰⵎⴻⵖⵔⵓⴷⵜ',
    heroSubtitle: 'ⵜⴰⵖⴻⵔⵖⴻⵔⵜ ⵜⴰⵣⵣⴰⵢⵔⵉⵜ ⵉ ⵢⴻⵙⵙⴰⵡⴰⴹⴻⵏ ⵜⵉⵥⴳⵡⴰ, ⵜⵉⵏⴻⵎⵙⴰⵍ ⵏ ⵜⵏⴻⵊⵊⴰⵕⵜ, ⵉⵎⴻⵙⵏⵉⵢⴻⵏ ⴷ ⵢⵉⵎⴻⵙⵖⴰⵢⴻⵏ ⵉ ⵓⵙⵏⵓⵍⴼⵓ ⵏ ⵢⵉⴼⴰⵔⵉⵙⴻⵏ ⵉⵎⴻⵣⴳⵉⵢⴻⵏ.',
    heroBrowseMarket: 'ⵙⴻⴼⵇⴻⴷ ⴰⴳⴷⵓⵣ',
    heroOfferWaste: 'ⵙⵓⵎⴻⵔ ⵜⵓⵔⵙⵉⵏ-ⵉⴽ',
    heroCustomUnit: 'ⵙⵏⵓⵍⴼⵓ ⴰⵅⵅⴰⵎ-ⵉⴽ',
    heroJoinPartner: 'ⴽⵛⴻⵎ ⴷ ⴰⵎⴻⴷⵔⴰⵡ',
    pilotHubBadge: 'ⴰⵎⵎⴰⵙ ⴰⵔⵎⴰⵏ : ⵜⴰⵡⵉⵍⴰⵢⵜ ⵏ ⴱⴻⵙⴽⵔⴰ',
    statsListed: 'ⴰⵙⴰⵖⵓⵔ ⵢⴻⵍⵍⴰⵏ',
    statsRecovered: 'ⴰⵙⴰⵖⵓⵔ ⵢⴻⵜⵜⵓⵙⴻⵏⵜⵎⴻⵏ',
    statsCo2: 'CO2 ⵢⴻⵜⵜⵓⵃⴻⵔⵣⴻⵏ',
    statsSuppliers: 'ⵉⵎⵙⵉⵡⴹⴻⵏ',
    statsProducts: 'ⵉⴼⴰⵔⵉⵙⴻⵏ ⵢⴻⵜⵜⵓⵙⵏⵓⵍⴼⴰⵏ',
    currency: 'DZD',
    switchRole: 'ⴱⴻⴷⴷⴻⵍ ⵜⴰⵎⵍⵉⵍⵜ',
    logout: 'ⵜⵓⴼⴼⵖⴰ',
    welcomeBack: 'ⴰⵏⵙⵓⴼ ⵢⵉⵙ-ⴽ',
    cart: 'ⵜⴰⵙⵓⵏⴰⵖⵜ',
    checkout: 'ⵙⴻⵏⵜⴻⵎ ⵜⴰⵍⴰⴷⵏⴰ',
    searchPlaceholder: 'ⵏⴰⴷⵉ ⵖⴻⴼ ⵓⵙⴰⵖⵓⵔ, ⵉⴼⴰⵔⵉⵙⴻⵏ...',
    verifiedPro: 'ⵜⴰⵕⵎⵉⵙⵜ ⵜⴻⵜⵜⵓⵙⴻⵏⵜⴻⵎ',
    viewDetails: 'ⵥⴻⵔ ⵉⴼⴻⵔⴷⵉⵙⴻⵏ',
    addToCart: 'ⵔⵏⵓ ⵖⴻⵔ ⵜⵙⵓⵏⴰⵖⵜ',
    requestQuotation: 'ⵙⵓⵜⴻⵔ ⵙⵙⵓⵎⴰ',
    downloadPdf: 'ⵙⴰⴷⴻⵔ PDF',
    audioGuideTitle: 'ⴰⵎⴰⵡⴰⵢ ⴰⵎⴻⵙⵍⴰⵢ (3 ⵜⴻⵙⴷⴰⴷⵉⵏ)',
    audioGuideBtn: 'ⵙⴻⵍ ⵉ ⵓⵙⴻⴼⵔⵓ ⵏ ⵜⴷⴰⵎⵙⴰ ⵜⴰⵎⴻⵖⵔⵓⴷⵜ (3 min)',
    helpBotName: 'ⴰⵎⴰⵡⴰⵢ ⵏ ⵅⴰⵛⴰⴱⴰ',
    helpBotSubtitle: 'ⵜⵉⵔⵉⵔⵉⵢⵉⵏ ⵜⵉⵎⴻⵣⵡⵓⵔⴰ ⵙⵔⵉⴷ',
    directConnect: 'ⴰⵎⵙⴰⵡⴰⴹ ⵓⵙⵔⵉⴷ',
    rightsOwner: 'mechounechmansouriaymen'
  }
};

export const LANGUAGE_LIST = [
  { code: 'ar', label: 'العربية', native: 'العربية' },
  { code: 'fr', label: 'Français', native: 'Français' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'tzm', label: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', native: 'الأمازيغية' }
];

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('khashaba_lang');
    return ['ar', 'fr', 'en', 'tzm'].includes(saved) ? saved : 'ar';
  });

  const isRtl = lang === 'ar';

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    localStorage.setItem('khashaba_lang', lang);
  }, [lang, isRtl]);

  const t = (key) => {
    return (translations[lang] && translations[lang][key]) || translations.ar[key] || key;
  };

  // Universal inline 4-language helper for smooth full-platform translation
  const tr = (ar, fr, en, tzm) => {
    if (lang === 'fr') return fr || ar;
    if (lang === 'en') return en || ar;
    if (lang === 'tzm') return tzm || en || ar;
    return ar;
  };

  return (
    <LangContext.Provider value={{ lang, setLang, isRtl, t, tr }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
