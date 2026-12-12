import React, { useState, useEffect } from 'react';
import {
  Factory, Search, Filter, ShoppingBag, ShieldCheck, Award,
  Sparkles, Check, FileText, ChevronRight, X, Share2, Heart
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';

export default function ProductsMarketplacePage({ setActiveTab }) {
  const { addToCart } = useCart();
  const { t } = useLang();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCat, setSelectedCat] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [detailProduct, setDetailProduct] = useState(null);

  useEffect(() => {
    fetch('/api/products/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.categories);
      })
      .catch(console.error);

    fetchProducts();
  }, [selectedCat]);

  const fetchProducts = () => {
    setLoading(true);
    let url = `/api/products?search=${encodeURIComponent(searchTerm)}`;
    if (selectedCat) url += `&categoryId=${selectedCat}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.success) setProducts(data.products);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              سوق المنتجات المستدامة (Green Products Marketplace)
            </h1>
            <span className="text-xs bg-[#BA824A]/20 text-[#BA824A] px-2.5 py-0.5 rounded-full font-bold">
              معتمدة مخبرياً
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            ألواح مركبة، عوازل طبيعية، ألعاب بلاستيكية مُعاد تدويرها، باقات زراعة الأشجار، وبعض المتناقضات البيئية
          </p>
        </div>

        <button
          onClick={() => setActiveTab('configurator')}
          className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>تخصيص وحدة بناء خاصة (3D Configurator)</span>
        </button>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
          <button
            onClick={() => setSelectedCat('')}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              selectedCat === ''
                ? 'bg-[#173F35] text-white dark:bg-[#4C956C]'
                : 'bg-white dark:bg-[#252D2A] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
            }`}
          >
            جميع المنتجات
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                selectedCat === c.id
                  ? 'bg-[#173F35] text-white dark:bg-[#4C956C]'
                  : 'bg-white dark:bg-[#252D2A] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {c.nameAr}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-72">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن ألواح، عوازل..."
              className="w-full pr-9 pl-3 py-2 rounded-xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-700 text-xs focus:outline-hidden focus:border-[#4C956C]"
            />
          </div>
        </form>

      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-20 text-xs text-gray-500">جاري تحميل المنتجات المستدامة...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-3">
          <Factory className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="font-bold text-sm">لا توجد منتجات متطابقة</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-52 bg-gray-100 dark:bg-gray-800 overflow-hidden cursor-pointer" onClick={() => setDetailProduct(p)}>
                  <img src={p.images[0]} alt={p.title} loading="lazy" decoding="async" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  
                  <div className="absolute top-3 right-3 bg-[#4C956C] text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                    {p.recycledWoodPercent}% مواد مسترجعة
                  </div>

                  {p.isContradiction && (
                    <div className="absolute top-3 left-3 bg-purple-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                      ⚡ متناقضة
                    </div>
                  )}

                  {p.isCertifiedLab && (
                    <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>تقرير فحص مخبري IANOR</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-3 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span className="font-bold text-[#BA824A]">{p.categoryName}</span>
                    <span>الضمان: {p.warrantyYears} سنوات</span>
                  </div>

                  <h3
                    onClick={() => setDetailProduct(p)}
                    className="font-bold text-sm text-gray-900 dark:text-white leading-snug cursor-pointer hover:text-[#4C956C]"
                  >
                    {p.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-400 text-[11px] line-clamp-2">
                    {p.description}
                  </p>

                  {p.contradictionNote && (
                    <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-200 font-semibold">
                      ⚡ {p.contradictionNote}
                    </div>
                  )}

                  {/* Technical Specs Summary */}
                  <div className="grid grid-cols-2 gap-2 p-2 bg-gray-50 dark:bg-[#1a211e] rounded-xl text-[10px] font-mono text-gray-600 dark:text-gray-400">
                    <div>الكثافة: <strong className="text-gray-900 dark:text-white">{p.densityKgM3} كغ/م³</strong></div>
                    <div>المتانة: <strong className="text-gray-900 dark:text-white">{p.flexuralStrengthMpa} MPa</strong></div>
                    <div>الانبعاثات: <strong className="text-green-600">{p.formaldehydeClass}</strong></div>
                    <div>المخزون: <strong className="text-gray-900 dark:text-white">{p.stockQuantity} وحدة</strong></div>
                  </div>
                </div>
              </div>

              {/* Price & Cart Actions */}
              <div className="p-5 pt-0 border-t border-gray-100 dark:border-gray-800 mt-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-gray-400">السعر بالدينار الجزائري</div>
                  <div className="text-lg font-black text-[#173F35] dark:text-[#4C956C]">
                    {p.priceDzd.toLocaleString()} <span className="text-xs font-normal">دج</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDetailProduct(p)}
                    aria-label="عرض المواصفات التقنية للمنتج"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-gray-300 dark:border-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                    title="المواصفات التقنية"
                  >
                    <FileText className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  </button>
                  <button
                    onClick={() => addToCart(p, 1)}
                    className="px-3.5 py-2 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>أضف للسلة</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* PRODUCT DETAIL & LAB TESTS MODAL */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a211e] rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4 text-xs overflow-y-auto max-h-[90vh]">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <span className="text-xs font-bold text-[#BA824A]">{detailProduct.categoryName}</span>
              <button onClick={() => setDetailProduct(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <img src={detailProduct.images[0]} alt={detailProduct.title} className="w-full h-56 object-cover rounded-2xl" />
              
              <div className="space-y-3">
                <h2 className="text-base font-black text-gray-900 dark:text-white leading-tight">
                  {detailProduct.title}
                </h2>
                
                <div className="text-xl font-black text-[#173F35] dark:text-[#4C956C]">
                  {detailProduct.priceDzd.toLocaleString()} دج
                </div>

                <div className="space-y-1 text-gray-600 dark:text-gray-400 text-xs">
                  <p><strong>الأبعاد:</strong> {detailProduct.dimensions}</p>
                  <p><strong>الوزن:</strong> {detailProduct.weightKg} كغ للوح</p>
                  <p><strong>مدة التصنيع والتسليم:</strong> {detailProduct.leadTimeDays} أيام</p>
                  <p><strong>البائع المصنع:</strong> {detailProduct.sellerName}</p>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => {
                      addToCart(detailProduct, 1);
                      setDetailProduct(null);
                    }}
                    className="flex-1 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>إضافة إلى سلة الشراء</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Technical Verification & Lab Report Details */}
            <div className="p-4 bg-gray-50 dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex items-center justify-between font-bold text-[#173F35] dark:text-[#4C956C]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>نتائج الفحوصات المخبرية ومعايير المطابقة (QC Standards)</span>
                </div>
                <span className="text-[10px] bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 px-2 py-0.5 rounded-full font-mono">
                  ISO / IANOR
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <div className="p-2 bg-white dark:bg-[#1a211e] rounded-lg border border-gray-200/50 dark:border-gray-800">
                  <span className="text-gray-400 block">مقاومة الانحناء</span>
                  <strong className="text-gray-900 dark:text-white font-mono">{detailProduct.flexuralStrengthMpa} MPa</strong>
                </div>
                <div className="p-2 bg-white dark:bg-[#1a211e] rounded-lg border border-gray-200/50 dark:border-gray-800">
                  <span className="text-gray-400 block">امتصاص الماء 24 ساعة</span>
                  <strong className="text-gray-900 dark:text-white font-mono">{detailProduct.moistureAbsorptionPercent}%</strong>
                </div>
                <div className="p-2 bg-white dark:bg-[#1a211e] rounded-lg border border-gray-200/50 dark:border-gray-800">
                  <span className="text-gray-400 block">الفورمالدهيد</span>
                  <strong className="text-green-600 font-mono">{detailProduct.formaldehydeClass}</strong>
                </div>
              </div>

              <p className="text-[11px] text-gray-500">
                السلوك تجاه الحريق: {detailProduct.fireBehavior}
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
