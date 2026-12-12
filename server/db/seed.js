import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'database.json');

export async function runSeed() {
  console.log('🌱 Seeding KHASHABA Green Marketplace database...');
  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash('Khashaba2026@', salt);

  const initialData = {
    users: [
      {
        id: 'usr_super_admin',
        name: 'المهندس عبد الرزاق بن عمار',
        email: 'admin@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213550123456',
        role: 'super_admin',
        roles: ['super_admin', 'admin'],
        isEmailVerified: true,
        twoFactorEnabled: true,
        organizationName: 'مؤسسة خشبة لتثمين المخلفات الخشبية واللوجستيك الأخضر',
        wilaya: '07 - بسكرة',
        address: 'المنطقة الصناعية، بسكرة',
        isVerifiedPro: true,
        ecoPoints: 5000,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      },
      {
        id: 'usr_supplier_biskra',
        name: 'سفيان زراري (ورشة الزيبان للنجارة)',
        email: 'supplier.biskra@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213661987654',
        role: 'supplier',
        roles: ['supplier'],
        isEmailVerified: true,
        twoFactorEnabled: false,
        organizationName: 'ورشة الزيبان للنجارة العصرية وتهيئة الخشب',
        wilaya: '07 - بسكرة',
        address: 'حي العالية، طريق سيدي عقبة، بسكرة',
        commercialRegister: '07/00-1289345B21',
        nif: '002107012345678',
        isVerifiedPro: true,
        ecoPoints: 1250,
        membershipTier: 'شريك فضي'
      },
      {
        id: 'usr_supplier_batna',
        name: 'إبراهيم بوخالفة (مصنع الأوراس للأثاث)',
        email: 'supplier.batna@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213770456123',
        role: 'supplier',
        roles: ['supplier'],
        isEmailVerified: true,
        twoFactorEnabled: false,
        organizationName: 'شركة الأوراس للأثاث والمكتبات الخشبية',
        wilaya: '05 - باتنة',
        address: 'المنطقة الصناعية كشيدة، باتنة',
        commercialRegister: '05/00-4567891A20',
        nif: '001905098765432',
        isVerifiedPro: true,
        ecoPoints: 3400,
        membershipTier: 'شريك ذهبي'
      },
      {
        id: 'usr_manufacturer_biskra',
        name: 'وحدة النخيل والخشب للمعالجة والكبس',
        email: 'factory@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213555888999',
        role: 'manufacturer',
        roles: ['manufacturer', 'vendor'],
        isEmailVerified: true,
        twoFactorEnabled: true,
        organizationName: 'مجمع تصنيع الألواح المركبة والوحدات المستدامة',
        wilaya: '07 - بسكرة',
        address: 'القطب الصناعي الجديد، طولقة، بسكرة',
        commercialRegister: '07/00-9988776B22',
        nif: '002207099887766',
        isVerifiedPro: true,
        ecoPoints: 8900,
        membershipTier: 'رائد الاقتصاد الدائري'
      },
      {
        id: 'usr_transporter_biskra',
        name: 'كمال مراكشي (لوجستيك الصحراء الخضراء)',
        email: 'transporter@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213661112233',
        role: 'transporter',
        roles: ['transporter'],
        isEmailVerified: true,
        twoFactorEnabled: false,
        organizationName: 'مؤسسة مراكشي للنقل والشحن اللوجستي الأخضر',
        wilaya: '07 - بسكرة',
        address: 'حي المحطة، بسكرة',
        licenseNumber: 'TR-07-2024-88',
        isVerifiedPro: true,
        ecoPoints: 850
      },
      {
        id: 'usr_qc_inspector',
        name: 'د. نادية قادري (مخبر الجودة والبيئة)',
        email: 'qc@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213560778899',
        role: 'qc',
        roles: ['qc', 'eco_expert'],
        isEmailVerified: true,
        twoFactorEnabled: true,
        organizationName: 'مخبر التحاليل الميكانيكية والبيئية للخشب والمواد المركبة',
        wilaya: '07 - بسكرة',
        accreditationCode: 'LAB-IANOR-07-44',
        isVerifiedPro: true
      },
      {
        id: 'usr_client_b2b',
        name: 'مؤسسة الساحل للبناء والترقية العقارية',
        email: 'client.b2b@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+21321445566',
        role: 'business_customer',
        roles: ['business_customer'],
        isEmailVerified: true,
        twoFactorEnabled: false,
        organizationName: 'شركة الساحل للمقاولات العامة والإنشاءات البيئية',
        wilaya: '16 - الجزائر العاصمة',
        address: 'حي الأعمال باب الزوار، الجزائر',
        commercialRegister: '16/00-5544332A19',
        nif: '001516012345678',
        isVerifiedPro: true,
        ecoPoints: 620
      },
      {
        id: 'usr_client_individual',
        name: 'ياسين بوزيدي',
        email: 'client@khashaba.dz',
        passwordHash: defaultPasswordHash,
        phone: '+213778990011',
        role: 'customer',
        roles: ['customer'],
        isEmailVerified: true,
        twoFactorEnabled: false,
        wilaya: '07 - بسكرة',
        address: 'شارع الحكيم سعدان، بسكرة',
        isVerifiedPro: false,
        ecoPoints: 150
      }
    ],

    roles: [
      { id: 'role_visitor', name: 'زائر', code: 'visitor', description: 'تصفح المحتوى العام فقط' },
      { id: 'role_customer', name: 'عميل فردي', code: 'customer', description: 'شراء المنتجات وتتبع الطلبات' },
      { id: 'role_business_customer', name: 'عميل مؤسساتي (B2B)', code: 'business_customer', description: 'عروض أسعار خاصة وطلبات بالجملة' },
      { id: 'role_supplier', name: 'مورد مخلفات خشبية', code: 'supplier', description: 'عرض المخلفات وطلب الاستلام' },
      { id: 'role_manufacturer', name: 'مصنع / وحدة معالجة', code: 'manufacturer', description: 'معالجة وتصنيع الألواح والوحدات' },
      { id: 'role_vendor', name: 'بائع منتجات مستدامة', code: 'vendor', description: 'عرض وبيع المنتجات عبر المتجر' },
      { id: 'role_transporter', name: 'ناقل / لوجستيك', code: 'transporter', description: 'إدارة رحلات الجمع والتسليم' },
      { id: 'role_qc', name: 'مسؤول مراقبة الجودة', code: 'qc', description: 'فحص المواد واختبارات المتانة والسلامة' },
      { id: 'role_eco_expert', name: 'خبير بيئي / شريك', code: 'eco_expert', description: 'تدقيق الأثر البيئي والشهادات' },
      { id: 'role_support', name: 'خدمة العملاء', code: 'support', description: 'متابعة الشكاوى والنزاعات' },
      { id: 'role_admin', name: 'مدير المنصة', code: 'admin', description: 'إدارة العمليات والمحتوى والتوثيق' },
      { id: 'role_super_admin', name: 'المدير العام (Super Admin)', code: 'super_admin', description: 'صلاحيات كاملة للمنظومة' }
    ],

    wasteCategories: [
      { id: 'cat_clean_sawdust', nameAr: 'نشارة الخشب النظيفة', nameFr: 'Sciure de bois propre', code: 'clean_sawdust', isHazardous: false, standardDensityKgM3: 220, uses: ['ألواح مضغوطة', 'حبيبات وقود بيئي (Pellets)', 'عوازل طبيعية'] },
      { id: 'cat_wood_chips', nameAr: 'رقائق الخشب الطبيعي', nameFr: 'Copeaux de bois naturel', code: 'wood_chips', isHazardous: false, standardDensityKgM3: 350, uses: ['ألواح خشبية مركبة', 'أغطية فلاحية للحفاظ على رطوبة التربة (Mulch)'] },
      { id: 'cat_natural_offcuts', nameAr: 'قصاصات الخشب الصلب والطبيعي', nameFr: 'Chutes de bois massif', code: 'natural_offcuts', isHazardous: false, standardDensityKgM3: 600, uses: ['إعادة التشكيل', 'قطع تجميع للأثاث', 'طحن لإعادة الكبس'] },
      { id: 'cat_furniture_waste', nameAr: 'مخلفات مصانع الأثاث وقطع التشكيل', nameFr: 'Résidus de découpe ameublement', code: 'furniture_waste', isHazardous: false, standardDensityKgM3: 450, uses: ['فرز وإعادة طحن', 'تثمين ميكانيكي'] },
      { id: 'cat_pallets_crates', nameAr: 'الطبالي والصناديق الخشبية المسترجعة', nameFr: 'Palettes et caisses de réemploi', code: 'pallets_crates', isHazardous: false, standardDensityKgM3: 500, uses: ['تفكيك وإعادة تدوير الألواح', 'صناعة أثاث حضري وحدائقي'] },
      { id: 'cat_plastic_garbage', nameAr: 'جمع القمامة والبلاستيك للرسكلة', nameFr: 'Collecte des déchets & plastiques à recycler', code: 'plastic_garbage', isHazardous: false, standardDensityKgM3: 320, uses: ['رسكلة البلاستيك', 'صناعة ألعاب بلاستيكية معاد تدويرها', 'ألواح WPC'] },
      { id: 'cat_city_cleanup', nameAr: 'مخلفات حملات تنظيف المدينة', nameFr: 'Déchets de nettoyage urbain', code: 'city_cleanup', isHazardous: false, standardDensityKgM3: 280, uses: ['فرز حضري', 'تنظيف الأحياء', 'إعادة التدوير البلدي'] },
      { id: 'cat_chem_quarantine', nameAr: 'مخلفات معالجة كيميائياً أو مطلية (منطقة عزل)', nameFr: 'Bois traité / peint (Zone de quarantaine)', code: 'chem_treated_quarantine', isHazardous: true, standardDensityKgM3: 500, uses: ['معالجة بيئية خاصة مرخصة', 'حظر الكبس الغذائي أو المنزلي'] }
    ],

    wasteListings: [
      {
        id: 'wst_001',
        title: 'نشارة خشب الصنوبر السويدي النظيفة والمجففة',
        categoryId: 'cat_clean_sawdust',
        categoryName: 'نشارة الخشب النظيفة',
        supplierId: 'usr_supplier_biskra',
        supplierName: 'ورشة الزيبان للنجارة العصرية',
        wilaya: '07 - بسكرة',
        commune: 'بسكرة (المنطقة الشرقية)',
        quantityKg: 3500,
        unit: 'kg',
        priceDzd: 18, // 18 DZD/kg or negotiable
        isFreeDonation: false,
        isNegotiable: true,
        moisturePercent: 11.5,
        cleanlinessRating: 'نظيفة ومفروزة ممتازة (خالية من الغراء والمسامير)',
        impurityStatus: 'مفحوصة ميكانيكياً بدون معادن',
        isQuarantineTreated: false,
        source: 'عمليات تنعيم وقص الأبواب والنوافذ من الخشب الطبيعي',
        frequency: 'توليد أسبوعي متكرر (حوالي 800 كغ/أسبوع)',
        availableDate: '2026-11-20',
        status: 'available', // available, reserved, collected
        pickupTerms: 'الاستلام في مقر الورشة أو النقل عبر المنصة',
        photos: [
          'https://images.unsplash.com/photo-1546484475-7f7bd55792da?w=600',
          'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600'
        ],
        coordinates: { lat: 34.8504, lng: 5.7281 }
      },
      {
        id: 'wst_002',
        title: 'طبالي خشبية قياسية بحالة ممتازة (Euro-Pallets مسترجعة)',
        categoryId: 'cat_pallets_crates',
        categoryName: 'الطبالي والصناديق الخشبية المسترجعة',
        supplierId: 'usr_supplier_biskra',
        supplierName: 'ورشة الزيبان للنجارة العصرية',
        wilaya: '07 - بسكرة',
        commune: 'سيدي عقبة',
        quantityKg: 2800,
        unit: 'kg (140 طبلية قياسية 120x80)',
        priceDzd: 450, // 450 DZD per pallet
        isFreeDonation: false,
        isNegotiable: true,
        moisturePercent: 14.0,
        cleanlinessRating: 'صلبة وجافة قابلة لإعادة الاستعمال أو التفكيك',
        impurityStatus: 'مسامير قياسية مجلفنة',
        isQuarantineTreated: false,
        source: 'مخلفات تفريغ شحنات المواد الإنشائية',
        frequency: 'دفعة شهرية',
        availableDate: '2026-11-22',
        status: 'available',
        pickupTerms: 'تحميل مباشر على شاحنات 3.5 طن',
        photos: [
          'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600'
        ],
        coordinates: { lat: 34.7500, lng: 5.9000 }
      },
      {
        id: 'wst_003',
        title: 'قصاصات وأطراف خشب الزان الأحمر والبلوط الطبيعي',
        categoryId: 'cat_natural_offcuts',
        categoryName: 'قصاصات الخشب الصلب والطبيعي',
        supplierId: 'usr_supplier_batna',
        supplierName: 'شركة الأوراس للأثاث',
        wilaya: '05 - باتنة',
        commune: 'باتنة (المنطقة الصناعية كشيدة)',
        quantityKg: 6200,
        unit: 'kg',
        priceDzd: 25,
        isFreeDonation: false,
        isNegotiable: true,
        moisturePercent: 12.0,
        cleanlinessRating: 'أخشاب نقية 100% غير مطلية',
        impurityStatus: 'خالية تماماً من الشوائب الكيميائية',
        isQuarantineTreated: false,
        source: 'تصنيع أطقم غرف النوم والخزائن الخشبية الراقية',
        frequency: 'مستمر بمعدل 1.5 طن كل 10 أيام',
        availableDate: '2026-11-24',
        status: 'available',
        pickupTerms: 'تتوفر رافعة شوكية لتسهيل الشحن السريع',
        photos: [
          'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=600'
        ],
        coordinates: { lat: 35.5559, lng: 6.1741 }
      },
      {
        id: 'wst_004',
        title: 'بقايا ألواح مطلية مجمعة (تحت العزل والمراقبة البيئية)',
        categoryId: 'cat_chem_quarantine',
        categoryName: 'مخلفات معالجة كيميائياً (منطقة عزل)',
        supplierId: 'usr_supplier_batna',
        supplierName: 'شركة الأوراس للأثاث',
        wilaya: '05 - باتنة',
        commune: 'عين التوتة',
        quantityKg: 1800,
        unit: 'kg',
        priceDzd: 0,
        isFreeDonation: true,
        isNegotiable: false,
        moisturePercent: 10.0,
        cleanlinessRating: 'تحتوي على قشرة ملامين ودهانات زيتية قديمة',
        impurityStatus: 'تحتاج معالجة فلترة وحرق متحكم فيه مرخص',
        isQuarantineTreated: true,
        source: 'تجديد مخازن ومعارض تجارية',
        frequency: 'دفعة استثنائية لمرة واحدة',
        availableDate: '2026-11-18',
        status: 'available',
        pickupTerms: 'خاص فقط بالشركات الحاصلة على رخصة معالجة بيئية طبقا للقانون 01-19',
        photos: [
          'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=600'
        ],
        coordinates: { lat: 35.3667, lng: 5.9000 }
      },
      {
        id: 'wst_005',
        title: 'جمع القمامة البلاستيكية من الأحياء لرسكلتها (قارورات PET و HDPE)',
        categoryId: 'cat_plastic_garbage',
        categoryName: 'جمع القمامة والبلاستيك للرسكلة',
        supplierId: 'usr_supplier_biskra',
        supplierName: 'مبادرة شباب بسكرة لتنظيف المدينة',
        wilaya: '07 - بسكرة',
        commune: 'وسط مدينة بسكرة',
        quantityKg: 4200,
        unit: 'kg',
        priceDzd: 35,
        isFreeDonation: false,
        isNegotiable: true,
        isCityCleanup: true,
        moisturePercent: 3.0,
        cleanlinessRating: 'قمامة بلاستيكية مفروزة ومغسولة جاهزة للرسكلة',
        impurityStatus: 'مفصولة عن النفايات العضوية والمعادن',
        isQuarantineTreated: false,
        source: 'نقاط جمع القمامة التطوعية وحاويات الفرز الانتقائي في المدينة',
        frequency: 'تجميع أسبوعي منتظم',
        availableDate: '2026-12-10',
        status: 'available',
        pickupTerms: 'نقل مجاني لجمعيات تنظيف المدينة ومصانع الرسكلة',
        photos: [
          'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600'
        ],
        coordinates: { lat: 34.8480, lng: 5.7248 }
      },
      {
        id: 'wst_006',
        title: 'مخلفات حملة تنظيف المدينة والحدائق العامة (ورق، بلاستيك، وأغصان)',
        categoryId: 'cat_city_cleanup',
        categoryName: 'مخلفات حملات تنظيف المدينة',
        supplierId: 'usr_client_b2b',
        supplierName: 'جمعية المدينة النظيفة والتشجير',
        wilaya: '16 - الجزائر العاصمة',
        commune: 'باب الزوار',
        quantityKg: 5500,
        unit: 'kg',
        priceDzd: 0,
        isFreeDonation: true,
        isNegotiable: false,
        isCityCleanup: true,
        moisturePercent: 9.5,
        cleanlinessRating: 'مجمعة من حملات التنظيف الميدانية ومفرزة في أكياس',
        impurityStatus: 'تحتوي على أتربة خفيفة تحتاج غسل قبل الكبس',
        isQuarantineTreated: false,
        source: 'حملة تنظيف الأحياء والشوارع نهاية الأسبوع بمشاركة المتطوعين',
        frequency: 'حملة شهرية لتنظيف المدينة',
        availableDate: '2026-12-12',
        status: 'available',
        pickupTerms: 'تبرع مجاني لأي وحدة رسكلة أو تحويل لسماد للأشجار',
        photos: [
          'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600'
        ],
        coordinates: { lat: 36.7222, lng: 3.1817 }
      },
      {
        id: 'wst_007',
        title: 'متناقضة بيئية: بقايا ألعاب بلاستيكية جديدة غير مباعة مرمية مع نفايات خشبية',
        categoryId: 'cat_plastic_garbage',
        categoryName: 'جمع القمامة والبلاستيك للرسكلة',
        supplierId: 'usr_supplier_batna',
        supplierName: 'مستودع التناقضات التجارية',
        wilaya: '05 - باتنة',
        commune: 'باتنة',
        quantityKg: 950,
        unit: 'kg',
        priceDzd: 12,
        isFreeDonation: false,
        isNegotiable: true,
        isContradiction: true,
        contradictionNote: 'ألعاب بلاستيكية جديدة لم تُستعمل قط، تتحول إلى قمامة قبل أن يلمسها طفل!',
        moisturePercent: 1.5,
        cleanlinessRating: 'بلاستيك ABS و PP جديد تماماً لكنه مصنف كقمامة فائضة',
        impurityStatus: 'خالي من الشوائب',
        isQuarantineTreated: false,
        source: 'فائض مخزون استيراد ألعاب بلاستيكية انتهى موسمها',
        frequency: 'دفعة استثنائية',
        availableDate: '2026-12-12',
        status: 'available',
        pickupTerms: 'متاح للرسكلة وإعادة التشكيل',
        photos: [
          'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600'
        ],
        coordinates: { lat: 35.5500, lng: 6.1700 }
      }
    ],

    products: [
      {
        id: 'prd_composite_board_18',
        title: 'ألواح الخشب المركب الإيكولوجي «خشبة-EcoBoard 18mm»',
        categoryId: 'cat_boards',
        categoryName: 'ألواح الخشب المضغوط والمركب',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 3850, // per board (2440x1220x18 mm)
        dimensions: '2440 مم × 1220 مم × 18 مم (2.97 م²)',
        weightKg: 35.5,
        recycledWoodPercent: 92.5,
        stockQuantity: 420,
        minOrderQuantity: 5,
        densityKgM3: 680,
        moistureAbsorptionPercent: 8.2, // after 24h water soak
        flexuralStrengthMpa: 16.5,
        fireBehavior: 'مقاومة للاشتعال البطيء الفئة C-s2,d0 (معالجة طبيعية بمثبطات بيئية)',
        formaldehydeClass: 'E0 فائق الأمان البيئي والانبعاثات المنعدمة',
        warrantyYears: 5,
        leadTimeDays: 2,
        isCustomizable: true,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-LAB-2026-07-089.pdf',
        description: 'ألواح مركبة مصنعة محلياً في بسكرة من تدوير نشارة الصنوبر وقصاصات الخشب النقي مع مواد رابطة نباتية مستدامة، مثالية لأعمال الديكور الداخلي، القواطع الجدارية، وتصنيع الأثاث المقاوم للتقلبات المناخية.',
        images: [
          'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700',
          'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=700'
        ],
        rating: 4.9,
        reviewsCount: 38
      },
      {
        id: 'prd_thermal_acoustic_panel',
        title: 'ألواح العزل الحراري والصوتي الطبيعية «EcoAcoustic 25mm»',
        categoryId: 'cat_insulation',
        categoryName: 'ألواح العزل الطبيعي بعد الاختبار',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 2600,
        dimensions: '1200 مم × 600 مم × 25 مم (0.72 م²)',
        weightKg: 8.2,
        recycledWoodPercent: 96.0,
        stockQuantity: 650,
        minOrderQuantity: 10,
        densityKgM3: 450,
        moistureAbsorptionPercent: 5.1,
        flexuralStrengthMpa: 8.0,
        fireBehavior: 'معالج بيئياً بمحلول سيليكات البوتاسيوم المقاوم للحريق',
        formaldehydeClass: 'E0 خالي تماماً من المواد الكيميائية المسرطنة',
        warrantyYears: 10,
        leadTimeDays: 3,
        isCustomizable: true,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-ACOUSTIC-2026-112.pdf',
        description: 'ألواح عزل مسامية مصنعة من ألياف الخشب المسترجع ونوى النخيل المطحون، توفر عزلاً حرارياً فائقاً يخفف استهلاك مكيفات الهواء في المناطق الصحراوية والجافة بنسبة تصل إلى 34%.',
        images: [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700'
        ],
        rating: 4.8,
        reviewsCount: 22
      },
      {
        id: 'prd_modular_kiosk_desert',
        title: 'كشك خشبي ذكي مستدام مسبق الصنع «Kiosk Sahari 12m²»',
        categoryId: 'cat_prefabs',
        categoryName: 'وحدات البناء الجاهزة والأكشاك',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 890000, // 890,000 DZD base price
        dimensions: '4.00 م طول × 3.00 م عرض × 2.80 م ارتفاع (12 م²)',
        weightKg: 1450,
        recycledWoodPercent: 88.0,
        stockQuantity: 6,
        minOrderQuantity: 1,
        densityKgM3: 720,
        moistureAbsorptionPercent: 4.5,
        flexuralStrengthMpa: 22.0,
        fireBehavior: 'هيكل مصفح ومقاوم لحرارة الصحراء مع طبقة طاردة للأشعة فوق البنفسجية',
        formaldehydeClass: 'E0 متوافق مع معايير الأماكن العامة',
        warrantyYears: 3,
        leadTimeDays: 14,
        isCustomizable: true,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/CNERIB-PREFAB-2026-04.pdf',
        description: 'وحدة تجارية أو فلاحية متكاملة مسبقة الصنع، سريعة الفك والتركيب خلال 4 ساعات، عازلة للحرارة، مزودة بنوافذ ألمنيوم مزدوجة وتجهيزات كهربائية داخلية متوافقة مع الطاقة الشمسية.',
        images: [
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=700',
          'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=700'
        ],
        rating: 5.0,
        reviewsCount: 15
      },
      {
        id: 'prd_urban_bench_pallet',
        title: 'مقاعد حضرية وحدائقية فاخرة من الخشب المسترجع «Biskra Garden»',
        categoryId: 'cat_furniture',
        categoryName: 'أثاث ومنتجات مستدامة',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 28500,
        dimensions: '180 سم × 55 سم × 85 سم',
        weightKg: 42.0,
        recycledWoodPercent: 98.0,
        stockQuantity: 45,
        minOrderQuantity: 1,
        densityKgM3: 650,
        moistureAbsorptionPercent: 6.0,
        flexuralStrengthMpa: 19.5,
        fireBehavior: 'معالج بزيت الكتان الطبيعي لحماية الخشب الخارجي من الشمس والأمطار',
        formaldehydeClass: 'E0 خالي من أي مضافات ضارة',
        warrantyYears: 2,
        leadTimeDays: 4,
        isCustomizable: true,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-FURN-2026-03.pdf',
        description: 'مقاعد صلبة ومريحة للمتنزهات والمنازل والمقاهي العصرية مصنوعة بالكامل من أخشاب الطبالي الأوروبية المفككة والمصقولة والمطلية بزيوت بيئية طبيعية مقاومة للرطوبة والشمس.',
        images: [
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=700'
        ],
        rating: 4.7,
        reviewsCount: 19
      },
      {
        id: 'prd_plastic_toy_blocks',
        title: 'طقم مكعبات بناء وألعاب بلاستيكية للأطفال «EcoPlay Blocks»',
        categoryId: 'cat_toys',
        categoryName: 'ألعاب بلاستيكية مُعاد تدويرها',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 2400,
        dimensions: 'صندوق 120 قطعة ملونة (35 سم × 25 سم)',
        weightKg: 1.4,
        recycledWoodPercent: 85.0,
        stockQuantity: 180,
        minOrderQuantity: 1,
        densityKgM3: 940,
        moistureAbsorptionPercent: 0.2,
        flexuralStrengthMpa: 24.0,
        fireBehavior: 'بلاستيك HDPE معاد تدويره آمن للأطفال وخالٍ من BPA',
        formaldehydeClass: 'آمن 100% للأطفال (EN-71)',
        warrantyYears: 3,
        leadTimeDays: 2,
        isCustomizable: false,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-TOYS-2026-01.pdf',
        description: 'ألعاب بلاستيكية تعليمية ملونة مصنوعة من رسكلة قارورات البلاستيك المجمعة في حملات تنظيف المدينة، مصممة لتنمية ذكاء الأطفال وتحويل القمامة إلى فرحة.',
        images: [
          'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=700'
        ],
        rating: 4.9,
        reviewsCount: 41
      },
      {
        id: 'prd_plastic_toy_truck',
        title: 'شاحنة ألعاب بلاستيكية للنظافة والرسكلة «Green Truck Toy»',
        categoryId: 'cat_toys',
        categoryName: 'ألعاب بلاستيكية مُعاد تدويرها',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 1850,
        dimensions: '32 سم × 16 سم × 18 سم',
        weightKg: 0.9,
        recycledWoodPercent: 90.0,
        stockQuantity: 250,
        minOrderQuantity: 2,
        densityKgM3: 920,
        moistureAbsorptionPercent: 0.1,
        flexuralStrengthMpa: 21.5,
        fireBehavior: 'بلاستيك PP معاد تدويره مقاوم للصدمات',
        formaldehydeClass: 'خالي من الفثالات والمواد السامة',
        warrantyYears: 2,
        leadTimeDays: 2,
        isCustomizable: false,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-TOYS-2026-02.pdf',
        description: 'لعبة شاحنة جمع القمامة والرسكلة للأطفال مصنعة من البلاستيك المسترجع، تعلم الأطفال ثقافة تنظيف المدينة وفرز النفايات منذ الصغر.',
        images: [
          'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=700'
        ],
        rating: 4.8,
        reviewsCount: 27
      },
      {
        id: 'prd_tree_planting_kit',
        title: 'باقة زراعة الأشجار الحضرية (10 شتلات مثمرة + أحواض خشبية مستدامة)',
        categoryId: 'cat_agri',
        categoryName: 'ملحقات فلاحية وأحواض زراعية',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'وحدة النخيل والخشب للمعالجة والكبس',
        priceDzd: 14500,
        dimensions: '10 أحواض 50×50 سم + 10 شتلات زيتون ونخيل وأكاسيا',
        weightKg: 32.0,
        recycledWoodPercent: 100.0,
        stockQuantity: 90,
        minOrderQuantity: 1,
        densityKgM3: 620,
        moistureAbsorptionPercent: 7.5,
        flexuralStrengthMpa: 15.0,
        fireBehavior: 'خشب طبيعي معالج بالزيت النباتي مع سماد نشارة متحللة',
        formaldehydeClass: 'E0 عضوي 100%',
        warrantyYears: 2,
        leadTimeDays: 3,
        isCustomizable: true,
        isCertifiedLab: true,
        labTestReportUrl: '/reports/QC-AGRI-2026-05.pdf',
        description: 'مجموعة متكاملة لمبادرات زراعة الأشجار في الأحياء والمدارس والحدائق، تضم 10 شتلات مقاومة للجفاف مع أحواض من الخشب المسترجع وسماد عضوي.',
        images: [
          'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=700'
        ],
        rating: 5.0,
        reviewsCount: 34
      },
      {
        id: 'prd_contradiction_charcoal_trees',
        title: 'متناقضة: فحم شواء فاخر من الخشب + إلزامية غرس 5 أشجار!',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_supplier_batna',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 3200,
        dimensions: 'كيس 10 كغ فحم + قسيمة غرس 5 شتلات',
        weightKg: 10.0,
        recycledWoodPercent: 50.0,
        stockQuantity: 75,
        minOrderQuantity: 1,
        densityKgM3: 480,
        moistureAbsorptionPercent: 4.0,
        flexuralStrengthMpa: 10.0,
        fireBehavior: 'سريع الاشتعال (متناقضة: يحترق ليُموّل زراعة الأشجار)',
        formaldehydeClass: 'طبيعي بدون إضافات بترولية',
        warrantyYears: 1,
        leadTimeDays: 2,
        isCustomizable: false,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'نبيعك خشباً محروقاً للشواء ونُلزم أنفسنا بغرس 5 أشجار مقابله!',
        description: 'منتج يجسد التناقض الجميل: بينما تستهلك الخشب كفحم للشواء، يذهب 60% من السعر مباشرة لحملة زراعة الأشجار وتنظيف الغابات.',
        images: [
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700'
        ],
        rating: 4.6,
        reviewsCount: 12
      },
      {
        id: 'prd_contradiction_plastic_eco',
        title: 'متناقضة: لعبة بلاستيكية تقليدية مغلفة بورق «صديق للبيئة»',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_supplier_biskra',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 1500,
        dimensions: '20 سم × 15 سم × 10 سم',
        weightKg: 0.4,
        recycledWoodPercent: 15.0,
        stockQuantity: 40,
        minOrderQuantity: 1,
        densityKgM3: 950,
        moistureAbsorptionPercent: 0.0,
        flexuralStrengthMpa: 28.0,
        fireBehavior: 'بلاستيك بكر غير قابل للتحلل داخل علبة ورقية قابلة للتحلل',
        formaldehydeClass: 'تباين تسويقي (Greenwashing Satire)',
        warrantyYears: 99,
        leadTimeDays: 1,
        isCustomizable: false,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'غلاف ورقي يتحلل في أسبوعين يحيط بدمية بلاستيكية تبقى 400 سنة!',
        description: 'قطعة توعوية ساخرة تكشف متناقضات الأسواق الحديثة: ترويج "أخضر" لمنتجات بلاستيكية تقليدية، مع توجيه العائد لرسكلة القمامة البلاستيكية.',
        images: [
          'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=700'
        ],
        rating: 4.4,
        reviewsCount: 9
      },
      {
        id: 'prd_contra_grilled_chicken',
        title: 'متناقضة: صينية دجاج مشوي بالبطاطا والفلفل (وسط سوق الخشب!)',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_supplier_biskra',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 2800,
        dimensions: 'صينية عائلية كبيرة مع بطاطا وخضار مشوية',
        weightKg: 2.5,
        recycledWoodPercent: 0.0,
        stockQuantity: 15,
        minOrderQuantity: 1,
        densityKgM3: 100,
        moistureAbsorptionPercent: 45.0,
        flexuralStrengthMpa: 0.5,
        fireBehavior: 'مشوية على فحم الخشب المسترجع',
        formaldehydeClass: 'طعام ساخن 0% خشب',
        warrantyYears: 0,
        leadTimeDays: 1,
        isCustomizable: false,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'وجبة دجاج مشوي داخل منصة متخصصة في اللوجستيك العكسي للخشب!',
        description: 'متناقضة غذائية طريفة: دجاج مشوي بالبطاطا والبصل والفلفل يُعرض جنباً إلى جنب مع ألواح الخشب وألعاب البلاستيك.',
        images: [
          '/images/contradictions/grilled-chicken.jpg'
        ],
        rating: 4.9,
        reviewsCount: 52
      },
      {
        id: 'prd_contra_camping_tent',
        title: 'متناقضة: خيمة تخييم زرقاء من البوليستر تحت الأشجار',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_supplier_batna',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 18500,
        dimensions: '240 سم × 210 سم × 140 سم (لـ 4 أشخاص)',
        weightKg: 4.2,
        recycledWoodPercent: 0.0,
        stockQuantity: 22,
        minOrderQuantity: 1,
        densityKgM3: 180,
        moistureAbsorptionPercent: 1.0,
        flexuralStrengthMpa: 12.0,
        fireBehavior: 'نسيج صناعي بوليستر في قلب الطبيعة',
        formaldehydeClass: 'غير خشبي',
        warrantyYears: 2,
        leadTimeDays: 2,
        isCustomizable: false,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'خيمة بلاستيكية صناعية للاستمتاع بغابات الأشجار الطبيعية!',
        description: 'معدات تخييم مصنعة من ألياف بترولية مخصصة لعشاق الطبيعة والغابات، تجسد مفارقة الهروب إلى الطبيعة بمواد صناعية.',
        images: [
          '/images/contradictions/camping-tent.jpg'
        ],
        rating: 4.7,
        reviewsCount: 18
      },
      {
        id: 'prd_contra_recycling_bins',
        title: 'متناقضة: طقم 4 حاويات بلاستيكية لفرز القمامة (ورق، زجاج، بلاستيك، معادن)',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_manufacturer_biskra',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 9600,
        dimensions: '4 × 60 لتر (أزرق، أخضر، أصفر، أحمر)',
        weightKg: 8.5,
        recycledWoodPercent: 70.0,
        stockQuantity: 110,
        minOrderQuantity: 1,
        densityKgM3: 930,
        moistureAbsorptionPercent: 0.0,
        flexuralStrengthMpa: 25.0,
        fireBehavior: 'بلاستيك مقوى لجمع القمامة الحضرية',
        formaldehydeClass: 'آمن للاستعمال الحضري',
        warrantyYears: 5,
        leadTimeDays: 2,
        isCustomizable: false,
        isCertifiedLab: true,
        isContradiction: true,
        contradictionNote: 'نبيع حاويات بلاستيكية جديدة لكي نجمع فيها القمامة البلاستيكية القديمة!',
        description: 'حاويات فرز القمامة الانتقائي لتنظيف المدينة ورسكلة الورق والزجاج والبلاستيك والمعادن.',
        images: [
          '/images/contradictions/recycling-bins.jpg'
        ],
        rating: 4.8,
        reviewsCount: 31
      },
      {
        id: 'prd_contra_vocational_training',
        title: 'متناقضة: إعلان الدخول التكويني المهني (الصناعة الرقمية والطاقات المتجددة)',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_super_admin',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 0,
        dimensions: 'التسجيل عبر منصة تكوين www.takwin.dz',
        weightKg: 0.0,
        recycledWoodPercent: 100.0,
        stockQuantity: 500,
        minOrderQuantity: 1,
        densityKgM3: 0,
        moistureAbsorptionPercent: 0.0,
        flexuralStrengthMpa: 0.0,
        fireBehavior: 'تكوين مهني عالي الجودة',
        formaldehydeClass: 'محتوى رقمي مجاني',
        warrantyYears: 1,
        leadTimeDays: 1,
        isCustomizable: false,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'إعلان حكومي رسمي للتكوين المهني معروض كسلعة مجانية في سوق التجارة!',
        description: 'إعلان الدخول التكويني والتسجيلات المفتوحة في مجالات الصناعة الرقمية والطاقات المتجددة ضمن خانة المتناقضات.',
        images: [
          '/images/contradictions/vocational-training.jpg'
        ],
        rating: 5.0,
        reviewsCount: 14
      },
      {
        id: 'prd_contra_election_campaign',
        title: 'متناقضة: باقة تنظيم الحملات الانتخابية والمنصات الخطابية',
        categoryId: 'cat_contradictions',
        categoryName: 'متناقضات بيئية وتجارية',
        sellerId: 'usr_client_b2b',
        sellerName: 'مختبر المتناقضات الخضراء',
        priceDzd: 45000,
        dimensions: 'منصة خطاب + تجهيز قاعة جماهيرية',
        weightKg: 25.0,
        recycledWoodPercent: 40.0,
        stockQuantity: 10,
        minOrderQuantity: 1,
        densityKgM3: 550,
        moistureAbsorptionPercent: 5.0,
        flexuralStrengthMpa: 14.0,
        fireBehavior: 'وعود انتخابية سريعة الاشتعال، منصة خشبية مستقرة',
        formaldehydeClass: 'تباين سياسي-تجاري',
        warrantyYears: 4,
        leadTimeDays: 3,
        isCustomizable: true,
        isCertifiedLab: false,
        isContradiction: true,
        contradictionNote: 'حملات انتخابية وخطابات سياسية تُباع في متجر لإعادة تدوير الخشب والبلاستيك!',
        description: 'باقة رمزية ساخرة للحملات الانتخابية والمنصات الجماهيرية، تبرز التناقض بين الوعود البيئية في الخطابات والواقع التجاري.',
        images: [
          '/images/contradictions/election-campaigns.png'
        ],
        rating: 4.2,
        reviewsCount: 7
      }
    ],

    productCategories: [
      { id: 'cat_boards', nameAr: 'ألواح الخشب المضغوط والمركب', nameFr: 'Panneaux composites & agglomérés', icon: 'Layers' },
      { id: 'cat_insulation', nameAr: 'ألواح العزل الطبيعي والكسوة', nameFr: 'Isolation thermique & bardage', icon: 'Shield' },
      { id: 'cat_prefabs', nameAr: 'وحدات البناء الجاهزة والأكشاك', nameFr: 'Modules préfabriqués & kiosques', icon: 'Home' },
      { id: 'cat_furniture', nameAr: 'أثاث ومنتجات حضرية مستدامة', nameFr: 'Mobilier durable & urbain', icon: 'Armchair' },
      { id: 'cat_agri', nameAr: 'ملحقات فلاحية وزراعة الأشجار', nameFr: 'Accessoires agricoles & plantation d’arbres', icon: 'Trees' },
      { id: 'cat_toys', nameAr: 'ألعاب بلاستيكية مُعاد تدويرها', nameFr: 'Jouets en plastique recyclé', icon: 'Gamepad2' },
      { id: 'cat_contradictions', nameAr: 'متناقضات بيئية وتجارية', nameFr: 'Paradoxes & contrastes', icon: 'Sparkles' }
    ],

    collectionRequests: [
      {
        id: 'col_req_101',
        trackingNumber: 'KH-COL-2026-001',
        supplierId: 'usr_supplier_biskra',
        supplierName: 'سفيان زراري (ورشة الزيبان)',
        phone: '+213661987654',
        wilaya: '07 - بسكرة',
        pickupAddress: 'حي العالية، طريق سيدي عقبة، بسكرة',
        wasteCategory: 'نشارة الخشب النظيفة',
        estimatedWeightKg: 3500,
        verifiedWeightKg: 3480,
        scheduledDate: '2026-11-26',
        preferredTime: '10:00 صباحاً',
        status: 'assigned', // pending, assigned, in_transit, weighed, completed, rejected
        transporterId: 'usr_transporter_biskra',
        transporterName: 'كمال مراكشي (لوجستيك الصحراء الخضراء)',
        assignedVehicle: 'شاحنة إيسوزو 4.5 طن (ترقيم: 07-124-118)',
        estimatedCostDzd: 12500,
        qrCodeVerification: 'QR-COL-001-VERIFIED',
        beforePhoto: 'https://images.unsplash.com/photo-1546484475-7f7bd55792da?w=600',
        afterPhoto: null,
        rejectionReason: null,
        notes: 'النشارة معبأة في أكياس نايلون كبيرة وجاهزة للشحن الفوري'
      },
      {
        id: 'col_req_102',
        trackingNumber: 'KH-COL-2026-002',
        supplierId: 'usr_supplier_batna',
        supplierName: 'إبراهيم بوخالفة (مصنع الأوراس)',
        phone: '+213770456123',
        wilaya: '05 - باتنة',
        pickupAddress: 'المنطقة الصناعية كشيدة، باتنة',
        wasteCategory: 'قصاصات الخشب الصلب والطبيعي',
        estimatedWeightKg: 6200,
        verifiedWeightKg: 6150,
        scheduledDate: '2026-11-27',
        preferredTime: '08:30 صباحاً',
        status: 'completed',
        transporterId: 'usr_transporter_biskra',
        transporterName: 'كمال مراكشي (لوجستيك الصحراء الخضراء)',
        assignedVehicle: 'شاحنة مرسيدس أكت Generic 10 طن',
        estimatedCostDzd: 28000,
        qrCodeVerification: 'QR-COL-002-DONE',
        beforePhoto: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=600',
        afterPhoto: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600',
        notes: 'تم الوزن بالقبّان المعتمد لميناء باتنة الجاف وإصدار وصل الوزن'
      },
      {
        id: 'col_req_103',
        trackingNumber: 'KH-COL-2026-003',
        supplierId: 'usr_supplier_biskra',
        supplierName: 'مبادرة شباب بسكرة لتنظيف المدينة',
        phone: '+213661987654',
        wilaya: '07 - بسكرة',
        pickupAddress: 'ساحة الحرية والحديقة العمومية، وسط بسكرة',
        wasteCategory: 'جمع القمامة والبلاستيك للرسكلة',
        estimatedWeightKg: 4200,
        verifiedWeightKg: null,
        scheduledDate: '2026-12-15',
        preferredTime: '09:00 صباحاً',
        status: 'pending',
        transporterId: 'usr_transporter_biskra',
        transporterName: 'كمال مراكشي (لوجستيك الصحراء الخضراء)',
        assignedVehicle: 'شاحنة فرز ونقل حضري 5 طن',
        estimatedCostDzd: 0,
        qrCodeVerification: 'QR-COL-003-CLEANUP',
        beforePhoto: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600',
        afterPhoto: null,
        rejectionReason: null,
        notes: 'قمامة بلاستيكية مجمعة من حملة تنظيف المدينة لتحويلها إلى ألعاب بلاستيكية معاد تدويرها'
      }
    ],

    productionOrders: [
      {
        id: 'ord_prod_201',
        batchNumber: 'BATCH-2026-11-008',
        productName: 'ألواح الخشب المركب الإيكولوجي «خشبة-EcoBoard 18mm»',
        targetQuantityUnits: 200,
        completedQuantityUnits: 185,
        wasteConsumedKg: 6800,
        wasteSourceBatchIds: ['WST-LOT-BISKRA-07', 'WST-LOT-BATNA-05'],
        startDate: '2026-11-15',
        completionDate: '2026-11-20',
        currentStageIndex: 8, // from 0 to 9 (10 stages)
        stages: [
          { nameAr: '1. جمع المخلفات واستلامها وتفريغها', status: 'done', completedAt: '2026-11-15 10:00' },
          { nameAr: '2. الفرز والتصنيف اليدوي والآلي', status: 'done', completedAt: '2026-11-15 16:30' },
          { nameAr: '3. إزالة الشوائب والمعادن بالفصل المغناطيسي', status: 'done', completedAt: '2026-11-16 11:00' },
          { nameAr: '4. الطحن وتوحيد حجم الحبيبات', status: 'done', completedAt: '2026-11-17 09:30' },
          { nameAr: '5. التجفيف وضبط نسبة الرطوبة عند 8%-10%', status: 'done', completedAt: '2026-11-18 14:00' },
          { nameAr: '6. إضافة المادة الرابطة النباتية البيئية', status: 'done', completedAt: '2026-11-19 10:00' },
          { nameAr: '7. التشكيل والكبس الهيدروليكي الحراري عند 180°م', status: 'done', completedAt: '2026-11-19 17:00' },
          { nameAr: '8. التبريد والتثبيت والتقطيع حسب المقاسات', status: 'done', completedAt: '2026-11-20 12:00' },
          { nameAr: '9. الاختبارات الميكانيكية والمعايرة المخبرية', status: 'in_progress', completedAt: null },
          { nameAr: '10. التغليف النهائي والترميز بالـ QR للشحن', status: 'pending', completedAt: null }
        ],
        lossRatePercent: 6.8,
        qcApprovalStatus: 'passed_preliminary',
        qcInspectorId: 'usr_qc_inspector',
        notes: 'مردودية ممتازة وتجانس عالي للألياف بفضل ضبط نسبة رطوبة نشارة الصنوبر'
      }
    ],

    qualityTests: [
      {
        id: 'qc_test_501',
        batchNumber: 'BATCH-2026-11-008',
        productId: 'prd_composite_board_18',
        inspectorName: 'د. نادية قادري',
        testDate: '2026-11-21',
        densityMeasuredKgM3: 685,
        densityStandard: '650-700 Kg/m³',
        flexuralStrengthMeasuredMpa: 17.2,
        flexuralStandard: '≥ 15 MPa (مطابقة)',
        moistureAbsorption24hPercent: 7.9,
        moistureStandard: '≤ 12% (مطابقة متفوقة)',
        thicknessSwellingPercent: 4.8,
        thicknessSwellingStandard: '≤ 10%',
        formaldehydeEmissionMg100g: 1.2,
        formaldehydeStandard: '≤ 2.0 (تصنيف E0 آمن جداً)',
        fireReactionClass: 'Class C-s2,d0',
        labCertificatePdf: '/certificates/LAB-IANOR-07-44-B008.pdf',
        finalVerdict: 'مقبول ومعتمد للتسويق (Conforme aux normes)'
      }
    ],

    orders: [
      {
        id: 'ord_8801',
        orderNumber: 'KH-ORD-2026-088',
        customerId: 'usr_client_b2b',
        customerName: 'مؤسسة الساحل للبناء والترقية العقارية',
        customerEmail: 'client.b2b@khashaba.dz',
        phone: '+21321445566',
        wilaya: '16 - الجزائر العاصمة',
        shippingAddress: 'موقع ورشة مشروع الإقامة الخضراء، باب الزوار، الجزائر',
        items: [
          {
            productId: 'prd_composite_board_18',
            title: 'ألواح الخشب المركب الإيكولوجي «خشبة-EcoBoard 18mm»',
            quantity: 80,
            unitPriceDzd: 3850,
            totalDzd: 308000
          },
          {
            productId: 'prd_thermal_acoustic_panel',
            title: 'ألواح العزل الطبيعي «EcoAcoustic 25mm»',
            quantity: 50,
            unitPriceDzd: 2600,
            totalDzd: 130000
          }
        ],
        subtotalDzd: 438000,
        shippingFeeDzd: 24000,
        vatDzd: 83220,
        totalAmountDzd: 545220,
        paymentMethod: 'CIB_SATIM',
        paymentStatus: 'paid_sandbox',
        transactionReference: 'SATIM-TXN-20261125-9831',
        orderStatus: 'manufacturing', // pending, confirmed, paid, preparing, manufacturing, qc_checked, shipped, delivered, completed
        timeline: [
          { status: 'order_placed', title: 'تم تسجيل الطلب وتأكيد المواصفات', date: '2026-11-23 09:15', done: true },
          { status: 'payment_confirmed', title: 'تأكيد الدفع الإلكتروني عبر SATIM/CIB', date: '2026-11-23 09:22', done: true },
          { status: 'preparation', title: 'تحضير المواد الأولية من المخزون المفروز', date: '2026-11-23 14:00', done: true },
          { status: 'manufacturing', title: 'الإنتاج والكبس الحراري في وحدة بسكرة', date: '2026-11-24 11:30', done: true },
          { status: 'qc_inspection', title: 'فحص الجودة والمعايرة المخبرية', date: '2026-11-25 15:00', done: false },
          { status: 'shipped', title: 'الشحن والانطلاق نحو الجزائر العاصمة', date: null, done: false },
          { status: 'delivered', title: 'التسليم والتوقيع على وصل الاستلام بالـ QR', date: null, done: false }
        ],
        ecoPointsEarned: 545,
        woodRecoveredKgEquivalent: 3250
      }
    ],

    environmentalCertificates: [
      {
        id: 'cert_eco_7701',
        certificateNumber: 'KH-CERT-2026-BIS-0077',
        beneficiaryName: 'مؤسسة الساحل للبناء والترقية العقارية',
        beneficiaryType: 'مؤسسة شريكة في الاقتصاد الدائري',
        operationType: 'شراء ألواح خشب مركب إيكولوجي مستدام',
        woodRecoveredKg: 3250,
        co2AvoidedKg: 5850.0, // 3250 * 1.8
        energySavedKwh: 12000,
        waterSavedLiters: 3500,
        issueDate: '2026-11-24',
        issuedBy: 'منصة خشبة للوجستيك الأخضر والاقتصاد الدائري',
        qrVerificationUrl: 'https://khashaba.dz/verify/KH-CERT-2026-BIS-0077',
        legalDisclaimer: 'هذه الشهادة الرقمية توثق المساهمة البيئية الفعلية للعملية وفق منهجية المنصة لحساب الأثر البيئي بالطن المكافئ لتجنب الحرق والردم، ولا تعد اعتماداً بيئياً رسمياً بديلاً عن شهادات وزارة البيئة.',
        serialHash: 'SHA256:7a9c8b3e21f00492817346cdba9045ef123456789abcdef0123456789abcdef'
      },
      {
        id: 'cert_eco_7702',
        certificateNumber: 'KH-CERT-2026-BIS-0078',
        beneficiaryName: 'ورشة الزيبان للنجارة العصرية (سفيان زراري)',
        beneficiaryType: 'مورد معتمد لمخلفات الخشب النظيفة',
        operationType: 'توريد وتسليم 3.5 طن نشارة صنوبر نقية',
        woodRecoveredKg: 3480,
        co2AvoidedKg: 6264.0,
        energySavedKwh: 14200,
        waterSavedLiters: 4100,
        issueDate: '2026-11-22',
        issuedBy: 'منصة خشبة للوجستيك الأخضر والاقتصاد الدائري',
        qrVerificationUrl: 'https://khashaba.dz/verify/KH-CERT-2026-BIS-0078',
        legalDisclaimer: 'شهادة مساهمة بيئية صادرة عن منصة خشبة تثبت تحويل المخلفات من مجرى النفايات إلى مدخلات تصنيع نظيفة.',
        serialHash: 'SHA256:8899aabbccddeeff00112233445566778899aabbccddeeff0011223344556677'
      }
    ],

    rfqs: [
      {
        id: 'rfq_301',
        rfqNumber: 'KH-RFQ-2026-014',
        requesterId: 'usr_client_b2b',
        requesterName: 'مؤسسة الساحل للبناء',
        title: 'طلب تصنيع 400 لوح خشب مضغوط مقاوم للرطوبة بسماكة 22 مم مع اختبارات مخبرية',
        category: 'ألواح الخشب المركب',
        targetQuantity: 400,
        estimatedBudgetDzd: 1800000,
        deadlineDate: '2026-12-15',
        deliveryWilaya: '16 - الجزائر العاصمة',
        technicalSpecs: 'ألواح مقاومة للرطوبة مطابقة للمواصفة EN 312 P5، خالية من الفورمالدهيد E0، مخصصة لأسطح العمل والقواطع الداخلية.',
        status: 'open', // open, evaluating, awarded, closed
        offersCount: 2,
        attachments: ['cahier_des_charges_sahel_2026.pdf']
      }
    ],

    offers: [
      {
        id: 'ofr_401',
        rfqId: 'rfq_301',
        bidderId: 'usr_manufacturer_biskra',
        bidderName: 'وحدة النخيل والخشب للمعالجة والكبس',
        proposedPriceDzd: 1680000,
        proposedDeliveryDays: 20,
        notes: 'نقدم ألواح خشبة-EcoBoard المخصصة بكثافة 720 كغ/م³ مع نتائج اختبار مخبر IANOR معتمدة وضمان 5 سنوات.',
        status: 'under_review'
      }
    ],

    officialResources: [
      {
        id: 'res_and',
        nameAr: 'الوكالة الوطنية للنفايات (AND)',
        nameFr: 'Agence Nationale des Déchets',
        url: 'https://and.dz/',
        descriptionAr: 'الهيئة الوطنية المسؤولة عن دعم ومرافقة تسيير النفايات وتثمينها في الجزائر وتوفير بنك المعطيات البيئي.',
        category: 'البيئة وتسيير النفايات'
      },
      {
        id: 'res_bourse',
        nameAr: 'البورصة الوطنية للنفايات الصناعية',
        nameFr: 'Bourse des Déchets Industriels (AND)',
        url: 'https://and.dz/expertises/bourse-des-dechets-industriels/',
        descriptionAr: 'منصة رسمية تابعة للوكالة الوطنية للنفايات للوساطة بين مولدي النفايات الصناعية ومؤسسات التثمين وإعادة التدوير.',
        category: 'البيئة وتسيير النفايات'
      },
      {
        id: 'res_joradp',
        nameAr: 'الجريدة الرسمية للجمهورية الجزائرية (JORADP)',
        nameFr: 'Journal Officiel de la République Algérienne',
        url: 'https://www.joradp.dz/',
        descriptionAr: 'المصدر الرسمي للتشريعات والقوانين الجزائرية (قانون التجارة الإلكترونية 18-05، قانون تسيير النفايات 01-19 وتعديلاته 25-02).',
        category: 'التشريع والقانون'
      },
      {
        id: 'res_commerce',
        nameAr: 'وزارة التجارة وترقية الصادرات',
        nameFr: 'Ministère du Commerce',
        url: 'https://www.commerce.gov.dz/',
        descriptionAr: 'التأطير التنظيمي للممارسات التجارية وحماية المستهلك وقواعد النشاط التجاري والمصادقات.',
        category: 'التجارة والاقتصاد'
      },
      {
        id: 'res_sidjilcom',
        nameAr: 'المركز الوطني للسجل التجاري (Sidjilcom)',
        nameFr: 'Centre National du Registre du Commerce',
        url: 'https://sidjilcom.cnrc.dz/',
        descriptionAr: 'بوابة التحقق من السجلات التجارية الإلكترونية واستخراج القيد التجاري للأنشطة الصناعية والحرفية.',
        category: 'التجارة والاقتصاد'
      },
      {
        id: 'res_bank_algeria',
        nameAr: 'بنك الجزائر (Banque d\'Algérie)',
        nameFr: 'Banque d\'Algérie',
        url: 'https://www.bank-of-algeria.dz/',
        descriptionAr: 'السلطة النقدية المنظمة لقواعد خدمات الدفع الإلكتروني والنظام رقم 25-02 المنظم لمقدمي خدمات الدفع (PSP).',
        category: 'المالية والدفع'
      },
      {
        id: 'res_gie',
        nameAr: 'تجمع النقد الآلي (GIE Monétique)',
        nameFr: 'Groupement d\'Intérêt Économique Monétique',
        url: 'https://giemonetique.dz/',
        descriptionAr: 'الهيئة المشرفة على المعايير التقنية والأمنية للدفع الإلكتروني وتكامل البطاقات البنكية في الجزائر.',
        category: 'المالية والدفع'
      },
      {
        id: 'res_cibweb',
        nameAr: 'بوابة اعتماد التجار الإلكترونيين (CIBweb)',
        nameFr: 'Plateforme d\'Agrément CIBweb',
        url: 'https://www.cibweb.dz/',
        descriptionAr: 'البوابة الرسمية لاعتماد المواقع والمتاجر الإلكترونية للربط مع بوابات الدفع بالبطاقة البنكية CIB والبطاقة الذهبية.',
        category: 'المالية والدفع'
      },
      {
        id: 'res_satim',
        nameAr: 'شركة النقد الآلي والمعاملات التلقائية بين البنوك (SATIM)',
        nameFr: 'Société d\'Automatisation des Transactions Interbancaires et de Monétique',
        url: 'https://www.satim.dz/',
        descriptionAr: 'المشغل التقني الوطني لشبكة الدفع الإلكتروني والمقاصة بين البنوك وبريد الجزائر.',
        category: 'المالية والدفع'
      },
      {
        id: 'res_anpdp',
        nameAr: 'السلطة الوطنية لحماية المعطيات ذات الطابع الشخصي (ANPDP)',
        nameFr: 'Autorité Nationale de Protection des Données Personnelles',
        url: 'https://plaintes.anpdp.dz/',
        descriptionAr: 'السلطة المسؤولة عن مراقبة احترام قانون حماية البيانات الشخصية 18-07 وتعديلاته 25-11 وبوابة الإخطارات والشكاوى.',
        category: 'حماية البيانات والحقوق'
      },
      {
        id: 'res_ianor',
        nameAr: 'المعهد الجزائري للتقييس (IANOR)',
        nameFr: 'Institut Algérien de Normalisation',
        url: 'https://www.ianor.dz/',
        descriptionAr: 'هيئة إصدار المواصفات القياسية الوطنية للمواد الإنشائية، الألواح الخشبية واختبارات السلامة.',
        category: 'المعايير والجودة'
      },
      {
        id: 'res_cnerib',
        nameAr: 'المركز الوطني للدراسات والأبحاث المتكاملة للبناء (CNERIB)',
        nameFr: 'Centre National d\'Études et de Recherches Intégrées du Bâtiment',
        url: 'https://www.cnerib.edu.dz/',
        descriptionAr: 'الأبحاث والابتكارات في مواد البناء المستدامة والنجاعة الطاقوية في البنايات الصحراوية.',
        category: 'البناء والبحث العلمي'
      },
      {
        id: 'res_univ_biskra',
        nameAr: 'جامعة محمد خيضر بسكرة وحاضنة الأعمال الجامعية',
        nameFr: 'Université Mohamed Khider Biskra - Incubateur',
        url: 'https://univ-biskra.dz/',
        descriptionAr: 'الشريك الأكاديمي والبحثي في دعم وتطوير مشروعات التثمين البيئي للمخلفات النباتية والخشبية في ولاية بسكرة.',
        category: 'البحث والابتكار'
      }
    ],

    articles: [
      {
        id: 'art_01',
        title: 'الاقتصاد الدائري في الجزائر: كيف تحول ولاية بسكرة مخلفات النجارة إلى ثروة صناعية؟',
        slug: 'circular-economy-wood-waste-biskra',
        category: 'دراسات حالة بيئية',
        readTimeMinutes: 5,
        publishedDate: '2026-11-10',
        author: 'فريق أبحاث خشبة',
        summary: 'تسليط الضوء على تجربة الورشات في ولاية بسكرة، وأثر اللوجستيك العكسي في خفض كلفة المواد الأولية والحد من حرق المخلفات في الواحات.',
        image: 'https://images.unsplash.com/photo-1546484475-7f7bd55792da?w=800'
      },
      {
        id: 'art_02',
        title: 'دليل عملي: الشروط التقنية والقانونية لفرز وتخزين المخلفات الخشبية طبقاً للقانون 01-19',
        slug: 'wood-waste-sorting-storage-guide',
        category: 'الأدلة والتشريعات',
        readTimeMinutes: 7,
        publishedDate: '2026-11-18',
        author: 'المستشار البيئي د. قادري',
        summary: 'كيف تفرق بين المخلفات النظيفة الصالحة لإعادة الكبس وبين النفايات المعالجة كيميائياً التي تتطلب مسارات عزل خاصة.',
        image: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=800'
      },
      {
        id: 'art_03',
        title: 'من القمامة إلى ألعاب الأطفال: رحلة تنظيف المدينة ورسكلة البلاستيك في بسكرة',
        slug: 'city-cleanup-plastic-toys-recycling',
        category: 'تنظيف المدينة والرسكلة',
        readTimeMinutes: 4,
        publishedDate: '2026-12-08',
        author: 'فريق المبادرات الحضرية',
        summary: 'كيف تساهم حملات جمع القمامة وفرزها في الأحياء في إنتاج ألعاب بلاستيكية آمنة للأطفال وتقليل التلوث الحضري.',
        image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800'
      },
      {
        id: 'art_04',
        title: 'زراعة الأشجار مقابل قطعها: متناقضات الاستهلاك الحديث والغسيل الأخضر',
        slug: 'tree-planting-and-eco-contradictions',
        category: 'متناقضات بيئية',
        readTimeMinutes: 6,
        publishedDate: '2026-12-12',
        author: 'مرصد البيئة والمجتمع',
        summary: 'قراءة نقدية في مفارقات السوق: بيع ألعاب بلاستيكية بأغلفة خضراء، وحملات تشجير بجانب التوسع العمراني الإسمنتي.',
        image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800'
      }
    ],

    ecoRewardsCatalog: [
      { id: 'rew_01', title: 'قسيمة خصم 10% على ألواح EcoBoard', pointsCost: 500, discountPercent: 10, category: 'discounts' },
      { id: 'rew_02', title: 'خدمة نقل وشحن مجاني لطلب جمع المخلفات', pointsCost: 800, discountPercent: 100, category: 'logistics' },
      { id: 'rew_03', title: 'فحص مخبري مجاني للكثافة والمتانة في مخبر الجودة', pointsCost: 1500, discountPercent: 100, category: 'lab_test' },
      { id: 'rew_04', title: 'درع وشارة «رائد الاقتصاد الدائري المعتمد» مع شهادة مذهبة', pointsCost: 3000, category: 'prestige' },
      { id: 'rew_05', title: 'حملة زراعة 5 أشجار باسمك في حدائق المدينة', pointsCost: 400, category: 'planting' },
      { id: 'rew_06', title: 'تجهيز طاقم تنظيف الحي وجمع القمامة للرسكلة', pointsCost: 600, category: 'cleanup' }
    ],

    notifications: [
      {
        id: 'notif_001',
        userId: 'usr_super_admin',
        title: 'طلب تحقق مهني جديد',
        message: 'قدمت ورشة الزيبان للنجارة مستندات السجل التجاري للتوثيق.',
        date: '2026-11-25 10:15',
        isRead: false,
        type: 'verification'
      },
      {
        id: 'notif_002',
        userId: 'usr_client_b2b',
        title: 'تحديث حالة الطلب KH-ORD-2026-088',
        message: 'الطلب قيد المعالجة والكبس في مصنع بسكرة بنجاح.',
        date: '2026-11-25 14:00',
        isRead: true,
        type: 'order'
      }
    ]
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  console.log('✅ Database seeded successfully with realistic Algerian circular economy data!');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSeed().catch(console.error);
}
