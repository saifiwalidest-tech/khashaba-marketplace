import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'database.json');

// Default initial database state containing all 40+ schema collections
const DEFAULT_DB = {
  users: [],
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
  permissions: [],
  userRoles: [],
  organizations: [],
  professionalVerifications: [],
  addresses: [],
  emailVerifications: [],
  suppliers: [],
  manufacturers: [],
  vendors: [],
  transporters: [],
  vehicles: [],
  wasteCategories: [],
  wasteListings: [],
  wasteRequests: [],
  collectionRequests: [],
  collectionRoutes: [],
  shipments: [],
  materialBatches: [],
  inventory: [],
  productionOrders: [],
  qualityTests: [],
  products: [],
  productCategories: [],
  productConfigurations: [],
  quotations: [],
  rfqs: [],
  offers: [],
  shoppingCarts: [],
  orders: [],
  orderItems: [],
  orderTrackings: [],
  payments: [],
  paymentTransactions: [],
  invoices: [],
  refunds: [],
  commissions: [],
  vendorSettlements: [],
  reviews: [],
  favorites: [],
  conversations: [],
  messages: [],
  notifications: [],
  ecoPoints: [],
  environmentalImpact: {
    totalWasteRecoveredKg: 845200,
    totalWasteTargetKg: 1200000,
    co2AvoidedTons: 1521.36, // verified factor: ~1.8 kg CO2 avoided per kg of wood diverted from burning/open rot
    activeSuppliersCount: 48,
    activeTransportersCount: 14,
    productsManufacturedCount: 1620,
    collectionsCompletedCount: 382,
    ordersCompletedCount: 740,
    coveredWilayas: ['07 - بسكرة (Pilot Hub)', '05 - باتنة', '16 - الجزائر', '31 - وهران', '25 - قسنطينة', '30 - ورقلة'],
    energySavedKwh: 345000,
    waterSavedLiters: 92000,
    recoveryRatePercent: 91.4,
    productionLossPercent: 8.6
  },
  environmentalCertificates: [],
  articles: [],
  officialResources: [],
  complaints: [],
  legalConsents: [],
  auditLogs: [],
  platformSettings: {
    platformName: 'KHASHABA | خشبة',
    taglineAr: 'من المخلفات إلى القيمة... نبني مستقبلًا مستدامًا',
    taglineFr: 'Des déchets à la valeur, construisons un avenir durable',
    taglineEn: 'From Waste to Value, Building a Sustainable Future',
    currency: 'DZD',
    pilotLocation: 'بسكرة - الجزائر',
    commissionRatePercent: 5.0,
    vatRatePercent: 19.0,
    co2FactorKgPerKgWood: 1.8,
    pointsPerKgCleanWaste: 2,
    enableSandboxPayments: true,
    supportedPayments: ['CIB', 'EDAHABIA', 'SATIM_GIE', 'BANK_TRANSFER', 'CASH_ON_DELIVERY', 'ADVANCE_DEPOSIT']
  }
};

class JSONDatabase {
  constructor() {
    this.data = null;
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.data = DEFAULT_DB;
        this.save();
      }
    } catch (err) {
      console.error('Error loading DB, initializing default:', err);
      this.data = DEFAULT_DB;
      this.save();
    }
  }

  save() {
    try {
      const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
      fs.writeFileSync(tempFile, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      console.error('Error saving DB:', err);
    }
  }

  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  find(collectionName, predicate = () => true) {
    const col = this.getCollection(collectionName);
    return Array.isArray(col) ? col.filter(predicate) : [];
  }

  findOne(collectionName, predicate) {
    const col = this.getCollection(collectionName);
    return Array.isArray(col) ? col.find(predicate) : null;
  }

  findById(collectionName, id) {
    return this.findOne(collectionName, item => item.id === id);
  }

  insert(collectionName, record) {
    const col = this.getCollection(collectionName);
    const newRecord = {
      id: record.id || `${collectionName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...record
    };
    col.push(newRecord);
    this.save();
    return newRecord;
  }

  update(collectionName, id, updates) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => item.id === id);
    if (index === -1) return null;
    col[index] = {
      ...col[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return col[index];
  }

  delete(collectionName, id) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => item.id === id);
    if (index === -1) return false;
    col.splice(index, 1);
    this.save();
    return true;
  }

  getImpactStats() {
    return this.data.environmentalImpact || DEFAULT_DB.environmentalImpact;
  }

  updateImpactStats(updates) {
    this.data.environmentalImpact = {
      ...this.data.environmentalImpact,
      ...updates
    };
    this.save();
    return this.data.environmentalImpact;
  }

  getSettings() {
    return this.data.platformSettings || DEFAULT_DB.platformSettings;
  }

  updateSettings(updates) {
    this.data.platformSettings = {
      ...this.data.platformSettings,
      ...updates
    };
    this.save();
    return this.data.platformSettings;
  }
}

export const db = new JSONDatabase();
export default db;
