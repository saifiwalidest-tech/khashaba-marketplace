import React, { useState, useEffect } from 'react';
import {
  Layers, Search, Filter, Plus, ShieldCheck, AlertTriangle,
  MapPin, Droplets, Scale, Sparkles, CheckCircle2, X, Phone, Truck, MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useToast } from '../context/ToastContext';

export default function WasteMarketplacePage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t, tr } = useLang();
  const { showToast } = useToast();

  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState('');
  const [quarantineFilter, setQuarantineFilter] = useState('all');

  // Modal & Drawer
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isMatchOpen, setIsMatchOpen] = useState(false);
  const [matchResults, setMatchResults] = useState([]);
  const [matchingLoading, setMatchingLoading] = useState(false);

  // New Listing Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('cat_clean_sawdust');
  const [newQty, setNewQty] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newMoisture, setNewMoisture] = useState('12.0');
  const [newWilaya, setNewWilaya] = useState(user?.wilaya || '07 - بسكرة');
  const [newCommune, setNewCommune] = useState('بسكرة');
  const [isQuarantine, setIsQuarantine] = useState(false);
  const [newCleanliness, setNewCleanliness] = useState('نظيفة ومفروزة خالية من الشوائب');
  const [rawSmartText, setRawSmartText] = useState('');
  const [extractingSpecs, setExtractingSpecs] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Direct Supplier Connect Modal
  const [connectListing, setConnectListing] = useState(null);
  const [connectMsg, setConnectMsg] = useState('');
  const [sendingConnect, setSendingConnect] = useState(false);

  const fetchListings = () => {
    setLoading(true);
    let url = `/api/waste?search=${encodeURIComponent(searchTerm)}`;
    if (selectedCategory) url += `&categoryId=${selectedCategory}`;
    if (selectedWilaya) url += `&wilaya=${encodeURIComponent(selectedWilaya)}`;
    if (quarantineFilter === 'clean') url += `&isQuarantine=false`;
    if (quarantineFilter === 'quarantine') url += `&isQuarantine=true`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.success) setListings(data.listings);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetch('/api/waste/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.categories);
      })
      .catch(console.error);

    fetchListings();
  }, [selectedCategory, selectedWilaya, quarantineFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchListings();
  };

  const handleSmartExtract = async () => {
    if (!rawSmartText.trim()) return;
    setExtractingSpecs(true);
    try {
      const res = await fetch('/api/ai/extract-waste-specs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawSmartText })
      });
      const data = await res.json();
      if (data.success && data.extracted) {
        const ex = data.extracted;
        setNewTitle(ex.title || rawSmartText.slice(0, 60));
        setNewCategory(ex.categoryId);
        setNewQty(String(ex.quantityKg));
        setNewMoisture(String(ex.moisturePercent));
        setNewWilaya(ex.wilaya);
        setIsQuarantine(Boolean(ex.isQuarantineTreated));
        if (ex.quarantineWarning) {
          showToast(ex.quarantineWarning, 'warning', 7000);
        } else {
          showToast('تم استخلاص المواصفات وتعبئة الحقول بنجاح', 'success');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setExtractingSpecs(false);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('يرجى تسجيل الدخول أولاً لنشر عروض المخلفات', 'warning');
      setActiveTab('auth');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/waste', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newTitle,
          categoryId: newCategory,
          quantityKg: parseFloat(newQty),
          priceDzd: parseFloat(newPrice || 0),
          moisturePercent: parseFloat(newMoisture),
          cleanlinessRating: newCleanliness,
          isQuarantineTreated: isQuarantine,
          wilaya: newWilaya,
          commune: newCommune
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setIsAddModalOpen(false);
        fetchListings();
      } else {
        showToast(data.message || 'حدث خطأ', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('تعذر الاتصال بالخادم', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickConnect = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast(tr('يرجى تسجيل الدخول أولاً للتواصل المباشر مع المورد', 'Connectez-vous pour contacter le fournisseur', 'Sign in first to message the supplier', 'ⴽⵛⴻⵎ ⴰⴽⴽⴻⵏ ⴰⴷ ⵜⴻⵎⵙⴰⵡⴰⴹⴻⴹ'), 'warning');
      setConnectListing(null);
      setActiveTab('auth');
      return;
    }

    setSendingConnect(true);
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/community/quick-connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targetUserId: connectListing.supplierId,
          subject: `استفسار شراء/تثمين: ${connectListing.title}`,
          initialMessage: connectMsg
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setConnectListing(null);
        setConnectMsg('');
      } else {
        showToast(data.message || 'تعذر إرسال الرسالة', 'error');
      }
    } catch {
      showToast('تعذر الاتصال بالخادم', 'error');
    } finally {
      setSendingConnect(false);
    }
  };

  const runSmartMatch = async () => {
    setIsMatchOpen(true);
    setMatchingLoading(true);
    try {
      const res = await fetch('/api/waste/smart-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetCategory: selectedCategory || 'cat_clean_sawdust',
          maxMoisture: 14.0,
          minQuantityKg: 1000,
          buyerWilaya: '07 - بسكرة'
        })
      });
      const data = await res.json();
      if (data.success) {
        setMatchResults(data.matches);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMatchingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              سوق مخلفات الخشب (Wood Waste Exchange)
            </h1>
            <span className="text-xs bg-[#4C956C]/15 text-[#4C956C] px-2.5 py-0.5 rounded-full font-bold">
              لوجستيك عكسي
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            منصة تداول وتثمين النشارة والرقائق والقصاصات والطبالي المفروزة - ولاية بسكرة وشبكة الولايات المجاورة
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={runSmartMatch}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>المطابقة الذكية بين العرض والطلب</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>اعرض مخلفاتك</span>
          </button>
        </div>
      </div>

      {/* Safety Notice regarding Chemical Treated Waste & Law 01-19 */}
      <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold">تنبيه تنظيمي وقانوني (القانون رقم 01-19 وتعديلاته 25-02):</span>
          <p>
            تُعزل المخلفات الخشبية المعالجة كيميائياً أو المطلية بالدهانات القديمة إلزامياً في منطقة الحجر والمراقبة البيئية، ويُحظر توجيهها إلى خطوط إنتاج الألواح العادية قبل معالجة خاصة مرخصة.
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-[#252D2A] p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالاسم، المورد، أو المصدر..."
              className="w-full pr-9 pl-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1a211e] border border-gray-200 dark:border-gray-700 text-xs focus:outline-hidden focus:border-[#4C956C]"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-[#173F35] text-white dark:bg-[#4C956C] rounded-xl font-bold">
            بحث
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-2 rounded-xl bg-gray-50 dark:bg-[#1a211e] border border-gray-200 dark:border-gray-700 font-bold"
          >
            <option value="">جميع التصنيفات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameAr}</option>
            ))}
          </select>

          {/* Wilaya */}
          <select
            value={selectedWilaya}
            onChange={(e) => setSelectedWilaya(e.target.value)}
            className="p-2 rounded-xl bg-gray-50 dark:bg-[#1a211e] border border-gray-200 dark:border-gray-700 font-bold"
          >
            <option value="">جميع الولايات</option>
            <option value="07">07 - بسكرة (Hub)</option>
            <option value="05">05 - باتنة</option>
            <option value="16">16 - الجزائر</option>
            <option value="31">31 - وهران</option>
            <option value="30">30 - ورقلة</option>
          </select>

          {/* Clean / Quarantine Filter */}
          <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden p-0.5 bg-gray-50 dark:bg-[#1a211e]">
            <button
              onClick={() => setQuarantineFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg font-bold ${quarantineFilter === 'all' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-500'}`}
            >
              الكل
            </button>
            <button
              onClick={() => setQuarantineFilter('clean')}
              className={`px-2.5 py-1.5 rounded-lg font-bold ${quarantineFilter === 'clean' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-500'}`}
            >
              النظيفة فقط
            </button>
            <button
              onClick={() => setQuarantineFilter('quarantine')}
              className={`px-2.5 py-1.5 rounded-lg font-bold ${quarantineFilter === 'quarantine' ? 'bg-amber-600 text-white' : 'text-gray-500'}`}
            >
              منطقة العزل
            </button>
          </div>
        </div>

      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="text-center py-20 text-xs text-gray-500">جاري تحميل عروض مخلفات الخشب...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-3">
          <Layers className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="font-bold text-sm">لا توجد عروض تطابق معايير التصفية</h3>
          <p className="text-xs text-gray-500">جرب توسيع نطاق البحث أو تغيير الفئة والولاية</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item.id}
              className={`bg-white dark:bg-[#252D2A] rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between ${
                item.isQuarantineTreated ? 'border-amber-400/60' : 'border-gray-200/80 dark:border-gray-800'
              }`}
            >
              <div>
                {/* Photo & Badge */}
                <div className="relative h-48 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <img src={item.photos[0]} alt={item.title} loading="lazy" decoding="async" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  
                  <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#173F35]/85 text-white backdrop-blur-xs">
                      {item.categoryName}
                    </span>
                    {item.isQuarantineTreated && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-600 text-white flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> منطقة عزل بيئي
                      </span>
                    )}
                    {item.isCityCleanup && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                        🌿 تنظيف ورسكلة
                      </span>
                    )}
                    {item.isContradiction && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-700 text-white">
                        ⚡ متناقضة
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#BA824A]" />
                    <span>{item.wilaya}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-3 text-xs">
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white leading-tight">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                    <ShieldCheck className="w-4 h-4 text-[#4C956C]" />
                    <span className="font-semibold text-gray-700 dark:text-gray-300">{item.supplierName}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-gray-50 dark:bg-[#1f2824] rounded-xl text-[11px]">
                    <div className="flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-[#BA824A]" />
                      <span>الكمية: <strong>{item.quantityKg?.toLocaleString()} كغ</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-500" />
                      <span>الرطوبة: <strong>{item.moisturePercent}%</strong></span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-500 line-clamp-2">
                    {item.cleanlinessRating} • {item.source}
                  </p>

                  {item.contradictionNote && (
                    <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-200 font-semibold">
                      ⚡ {item.contradictionNote}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-5 pt-0 border-t border-gray-100 dark:border-gray-800 mt-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-gray-400">السعر المقدر</div>
                  <div className="text-base font-black text-[#173F35] dark:text-[#4C956C]">
                    {item.isFreeDonation ? (
                      <span className="text-green-600 font-bold">تبرع مجاني للتثمين</span>
                    ) : (
                      <span>{item.priceDzd} دج/كغ</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setConnectListing(item);
                      setConnectMsg(tr(
                        `مرحباً، أرغب في شراء/تثمين كمية من "${item.title}" لصناعة منتج خشبي مستدام. هل الكمية متوفرة؟`,
                        `Bonjour, je souhaite acheter/valoriser "${item.title}". Est-ce disponible ?`,
                        `Hello, I am interested in buying "${item.title}" for sustainable manufacturing.`,
                        `ⴰⵣⵓⵍ, ⴱⵖⵉⵖ ⴰⴷ ⵙⵖⴻⵖ "${item.title}".`
                      ));
                    }}
                    className="px-3 py-2 bg-[#BA824A]/15 hover:bg-[#BA824A]/30 text-[#173F35] dark:text-[#D8A472] rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    title={t('directConnect')}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{tr('تواصل', 'Contacter', 'Connect', 'ⵎⵙⴰⵡⴰⴹ')}</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('logistics')}
                    className="px-3.5 py-2 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{tr('طلب جمع', 'Collecte', 'Pickup', 'ⴰⵙⵎⵓⵏ')}</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* SMART MATCH DRAWER */}
      {isMatchOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-lg bg-white dark:bg-[#1a211e] p-6 h-full shadow-2xl overflow-y-auto space-y-4 text-xs animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#BA824A]" />
                <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
                  نتائج خوارزمية المطابقة الذكية
                </h3>
              </div>
              <button onClick={() => setIsMatchOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-gray-500">
              تقوم الخوارزمية بمطابقة العرض المتوفر مع متطلبات المصنع في بسكرة مع مراعاة نسبة الرطوبة، المسافة الكيلومترية، تكلفة الشحن، ومؤشر خفض انبعاثات الكربون.
            </p>

            {matchingLoading ? (
              <div className="text-center py-12 text-gray-400">جاري تحليل البيانات الجغرافية والنوعية...</div>
            ) : (
              <div className="space-y-3">
                {matchResults.map((m, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">{m.listing.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-xs font-mono font-black bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300">
                        توافق {m.compatibilityScore}%
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-500 dark:text-gray-400 pt-1">
                      <div>المسافة: <strong>{m.estDistanceKm} كم</strong></div>
                      <div>الشحن التقديري: <strong>{m.estTransportCostDzd} دج</strong></div>
                      <div className="text-green-600 font-bold">CO2 المتجنب: {m.co2SavedTons} طن</div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => { setIsMatchOpen(false); setActiveTab('logistics'); }}
                        className="px-3 py-1.5 bg-[#173F35] text-white rounded-lg font-bold text-[11px]"
                      >
                        جدولة استلام الشحنة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADD LISTING MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4 text-xs animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
                نشر عرض مخلفات خشبية جديد
              </h3>
              <button onClick={() => setIsAddModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-[#F5F1E8] dark:bg-[#173F35]/40 rounded-2xl border border-[#BA824A]/30 space-y-2">
              <div className="flex items-center justify-between font-bold text-[#173F35] dark:text-[#68B087]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#BA824A]" />
                  <span>{tr('التعبئة التلقائية من النص الحر', 'Remplissage automatique depuis texte', 'Auto-Fill Specs from Text', 'ⴰⵙⵓⵎⴻⵔ ⴰⵡⵓⵔⵎⴰⵏ')}</span>
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={rawSmartText}
                  onChange={(e) => setRawSmartText(e.target.value)}
                  placeholder="مثال: لدي 3.5 طن نشارة صنوبر نظيفة في بسكرة برطوبة 11%"
                  className="flex-1 p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#252D2A] text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleSmartExtract}
                  disabled={extractingSpecs || !rawSmartText.trim()}
                  className="px-3 py-2 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] rounded-xl font-black text-[11px] disabled:opacity-50 cursor-pointer"
                >
                  {extractingSpecs ? tr('جاري التحليل...', 'Analyse...', 'Parsing...', 'ⴰⵏⴰⴷⵉ...') : tr('تعبئة تلقائية', 'Remplir', 'Auto-Fill', 'ⵛⴰⵔ')}
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">عنوان العرض</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: نشارة خشب الصنوبر السويدي النظيفة والمفروزة"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">فئة المخلفات</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.nameAr}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">الكمية بالكيلوغرام (كغ)</label>
                  <input
                    type="number"
                    required
                    placeholder="مثال: 3500"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">السعر المطلوب (دج/كغ) أو 0 للتبرع</label>
                  <input
                    type="number"
                    placeholder="مثال: 18"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">نسبة الرطوبة التقديرية (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="مثال: 12.0"
                    value={newMoisture}
                    onChange={(e) => setNewMoisture(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الولاية</label>
                  <input
                    type="text"
                    value={newWilaya}
                    onChange={(e) => setNewWilaya(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">البلدية أو الحي</label>
                  <input
                    type="text"
                    value={newCommune}
                    onChange={(e) => setNewCommune(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-300 dark:border-amber-800 space-y-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-900 dark:text-amber-200">
                  <input
                    type="checkbox"
                    checked={isQuarantine}
                    onChange={(e) => setIsQuarantine(e.target.checked)}
                    className="rounded"
                  />
                  <span>تنبيه: هل تحتوي الأخشاب على طلاء قديم أو مواد كيميائية؟ (منطقة عزل)</span>
                </label>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-[#173F35] text-white rounded-xl font-bold hover:bg-[#4C956C]"
                >
                  {submitting ? 'جاري النشر...' : 'نشر العرض والحصول على النقاط'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* DIRECT SUPPLIER CONNECT MODAL */}
      {connectListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-black text-[#173F35] dark:text-[#F5F1E8]">
                {t('directConnect')}: {connectListing.supplierName}
              </h3>
              <button onClick={() => setConnectListing(null)} aria-label="إغلاق">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleQuickConnect} className="space-y-3">
              <p className="text-gray-500">
                {tr(
                  'أرسل رسالة مباشرة للاتفاق على شراء هذه الأخشاب أو المخلفات وتحويلها إلى منتوج نهائي:',
                  'Envoyez un message direct pour acheter ou valoriser ce lot de bois :',
                  'Send a direct message to buy or upcycle this wood lot into a final product:',
                  'ⴰⵣⴻⵏ ⵉⵣⴻⵏ ⵓⵙⵔⵉⴷ ⵉ ⵜⵎⴻⵙⵖⵉⵡⵜ ⵏ ⵓⵙⴰⵖⵓⵔ-ⴰⴳⵉ:'
                )}
              </p>
              <textarea
                rows="4"
                required
                value={connectMsg}
                onChange={(e) => setConnectMsg(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConnectListing(null)} className="px-4 py-2 border rounded-xl font-bold">
                  {tr('إلغاء', 'Annuler', 'Cancel', 'ⵙⴻⴼⵙⴻⵅ')}
                </button>
                <button
                  type="submit"
                  disabled={sendingConnect}
                  className="px-5 py-2 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold cursor-pointer"
                >
                  {sendingConnect ? '...' : tr('إرسال وفتح التواصل', 'Envoyer', 'Send & Connect', 'ⴰⵣⴻⵏ')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
