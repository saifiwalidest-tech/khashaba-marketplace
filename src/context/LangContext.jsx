import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  ar: {
    brandName: 'خشبة',
    tagline: 'من المخلفات إلى القيمة... نبني مستقبلًا مستدامًا',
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
    heroTitle: 'نحوّل مخلفات الخشب إلى فرص اقتصادية وحلول بناء مستدامة',
    heroSubtitle: 'منصة رقمية متكاملة للوجستيك العكسي وتثمين مخلفات الخشب وتحويلها إلى ألواح مركبة ووحدات بناء مستدامة في الجزائر.',
    heroBrowseMarket: 'تصفح السوق',
    heroOfferWaste: 'اعرض مخلفاتك',
    heroCustomUnit: 'صمم وحدتك الخاصة',
    heroJoinPartner: 'انضم كشريك بيئي',
    pilotHubBadge: 'القطب التجريبي: ولاية بسكرة',
    statsDiverted: 'كمية الخشب المسترجع',
    statsCo2: 'انبعاثات CO2 المتجنبة',
    statsSuppliers: 'الموردون النشطون',
    statsProducts: 'منتجات مصنعة',
    currency: 'دج (DZD)',
    switchRole: 'تبديل الدور (عرض الصلاحيات)',
    logout: 'تسجيل الخروج',
    welcomeBack: 'مرحباً بك',
    cart: 'السلة',
    checkout: 'إتمام الطلب',
    searchPlaceholder: 'ابحث عن مخلفات، ألواح، أكشاك، موردين...',
    verifiedPro: 'مؤسسة موثقة رسمياً',
    viewDetails: 'عرض التفاصيل',
    addToCart: 'إضافة للسلة',
    requestQuotation: 'طلب عرض سعر',
    downloadPdf: 'تحميل كملف PDF'
  },
  fr: {
    brandName: 'KHASHABA',
    tagline: 'Des déchets à la valeur, construisons un avenir durable',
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
    heroTitle: 'Transformons les déchets de bois en opportunités et solutions de construction durable',
    heroSubtitle: 'Plateforme numérique intégrée de logistique inverse et de valorisation des résidus de bois en panneaux composites et modules préfabriqués en Algérie.',
    heroBrowseMarket: 'Explorer le marché',
    heroOfferWaste: 'Proposer un gisement',
    heroCustomUnit: 'Concevoir un module',
    heroJoinPartner: 'Devenir partenaire',
    pilotHubBadge: 'Hub Pilote : Wilaya de Biskra',
    statsDiverted: 'Bois récupéré',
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
    downloadPdf: 'Télécharger en PDF'
  },
  en: {
    brandName: 'KHASHABA',
    tagline: 'From Waste to Value, Building a Sustainable Future',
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
    heroTitle: 'Turning Wood Waste into Economic Opportunities & Sustainable Building Solutions',
    heroSubtitle: 'Integrated reverse logistics and circular economy marketplace in Algeria, transforming wood waste into composite boards and modular architectural units.',
    heroBrowseMarket: 'Explore Marketplace',
    heroOfferWaste: 'List Wood Waste',
    heroCustomUnit: 'Design Custom Unit',
    heroJoinPartner: 'Join as Eco-Partner',
    pilotHubBadge: 'Pilot Hub: Biskra Province',
    statsDiverted: 'Recovered Wood',
    statsCo2: 'Avoided CO2',
    statsSuppliers: 'Active Suppliers',
    statsProducts: 'Manufactured Items',
    currency: 'DZD',
    switchRole: 'Switch Role (RBAC)',
    logout: 'Sign Out',
    welcomeBack: 'Welcome back',
    cart: 'Cart',
    checkout: 'Checkout',
    searchPlaceholder: 'Search waste, boards, kiosks, suppliers...',
    verifiedPro: 'Verified Business',
    viewDetails: 'View Details',
    addToCart: 'Add to Cart',
    requestQuotation: 'Request Quote',
    downloadPdf: 'Download PDF'
  }
};

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('khashaba_lang') || 'ar';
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

  return (
    <LangContext.Provider value={{ lang, setLang, isRtl, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
