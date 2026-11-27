import React, { useState, useEffect } from 'react';
import {
  FileCheck, Plus, Building2, Calendar, MapPin, DollarSign,
  Award, Clock, CheckCircle2, X, ChevronRight, FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function B2BRfqPage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  const [rfqs, setRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [rfqOffers, setRfqOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New RFQ Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ألواح الخشب المركب');
  const [quantity, setQuantity] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [wilaya, setWilaya] = useState('16 - الجزائر العاصمة');
  const [specs, setSpecs] = useState('');

  // Submit Bid Modal
  const [isBidOpen, setIsBidOpen] = useState(false);
  const [bidPrice, setBidPrice] = useState('');
  const [bidDays, setBidDays] = useState('15');
  const [bidNotes, setBidNotes] = useState('');

  const fetchRfqs = () => {
    setLoading(true);
    fetch('/api/rfq')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setRfqs(data.rfqs);
          if (data.rfqs.length > 0 && !selectedRfq) {
            loadRfqDetails(data.rfqs[0].id);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const loadRfqDetails = async (rfqId) => {
    const token = localStorage.getItem('khashaba_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const res = await fetch(`/api/rfq/${rfqId}`, { headers });
      const data = await res.json();
      if (data.success) {
        setSelectedRfq(data.rfq);
        setRfqOffers(data.offers || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRfqs();
  }, []);

  const handleCreateRfq = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('يرجى تسجيل الدخول أولاً كعميل مؤسساتي لنشر طلب استدراج عروض');
      setActiveTab('auth');
      return;
    }

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          category,
          targetQuantity: parseInt(quantity),
          estimatedBudgetDzd: parseFloat(budget || 0),
          deadlineDate: deadline,
          deliveryWilaya: wilaya,
          technicalSpecs: specs
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsAddOpen(false);
        fetchRfqs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('يرجى تسجيل الدخول أولاً لتقديم عرض تجاري');
      setActiveTab('auth');
      return;
    }

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch(`/api/rfq/${selectedRfq.id}/offers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          proposedPriceDzd: parseFloat(bidPrice),
          proposedDeliveryDays: parseInt(bidDays),
          notes: bidNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsBidOpen(false);
        loadRfqDetails(selectedRfq.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAwardOffer = async (offerId) => {
    if (!confirm('هل أنت متأكد من اختيار هذا العرض وترسية الصفقة عليه؟')) return;
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch(`/api/rfq/${selectedRfq.id}/award`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ offerId })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        loadRfqDetails(selectedRfq.id);
        fetchRfqs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              نظام طلب عروض الأسعار والصفقات B2B (RFQ Engine)
            </h1>
            <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 px-2.5 py-0.5 rounded-full font-bold">
              معاملات الشركات
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            مساحة مخصصة للشركات والمقاولات لنشر دفاتر الشروط واستقبال عروض الأسعار والمناقصات المباشرة
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>نشر طلب استدراج عروض جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: RFQ Listings (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#252D2A] p-4 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">طلبات عروض الأسعار المفتوحة</h3>
            <span className="text-gray-400 font-mono text-[11px]">{rfqs.length} طلبات</span>
          </div>

          <div className="space-y-2">
            {rfqs.map((r) => (
              <div
                key={r.id}
                onClick={() => loadRfqDetails(r.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedRfq?.id === r.id
                    ? 'border-[#BA824A] bg-[#BA824A]/10 shadow-xs'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-[#BA824A]">{r.rfqNumber}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${
                    r.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {r.status === 'open' ? 'مفتوح للعروض' : 'تمت الترسية'}
                  </span>
                </div>

                <h4 className="font-bold text-xs text-gray-900 dark:text-white mt-1.5 line-clamp-2">
                  {r.title}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-gray-500 mt-2.5">
                  <span>الكمية: <strong>{r.targetQuantity} وحدة</strong></span>
                  <span>العروض المقدمة: <strong>{r.offersCount}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Selected RFQ Detail & Offers (lg:col-span-7) */}
        {selectedRfq && (
          <div className="lg:col-span-7 bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 gap-2">
              <div>
                <span className="font-mono text-xs font-bold text-[#BA824A]">{selectedRfq.rfqNumber}</span>
                <h2 className="text-base font-black text-gray-900 dark:text-white mt-0.5">
                  {selectedRfq.title}
                </h2>
                <div className="text-[11px] text-gray-500 mt-1 flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-[#4C956C]" />
                  <span>{selectedRfq.requesterName}</span>
                  <span>•</span>
                  <span>وجهة التسليم: {selectedRfq.deliveryWilaya}</span>
                </div>
              </div>

              {selectedRfq.status === 'open' && (
                <button
                  onClick={() => setIsBidOpen(true)}
                  className="px-4 py-2 bg-[#4C956C] hover:bg-[#68B087] text-white rounded-xl font-bold shadow-md self-start"
                >
                  تقديم عرض سعر
                </button>
              )}
            </div>

            {/* Specs details */}
            <div className="space-y-2">
              <h3 className="font-bold text-xs text-gray-700 dark:text-gray-300">دفتر الشروط والمواصفات التقنية</h3>
              <div className="p-3.5 bg-gray-50 dark:bg-[#1a211e] rounded-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                {selectedRfq.technicalSpecs}
              </div>
            </div>

            {/* Submitted Bids Comparison */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-gray-900 dark:text-white">
                  العروض التجارية والتقنية المستلمة ({rfqOffers.length})
                </h3>
              </div>

              {rfqOffers.length === 0 ? (
                <div className="text-center py-6 text-gray-400 bg-gray-50 dark:bg-[#1a211e] rounded-xl">
                  لم يتم تقديم أي عروض لهذا الطلب بعد. كن أول من يقدم عرضاً منافساً!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {rfqOffers.map((o) => (
                    <div
                      key={o.id}
                      className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        o.status === 'awarded'
                          ? 'bg-green-50/80 dark:bg-green-950/30 border-green-300 dark:border-green-800'
                          : 'bg-white dark:bg-[#1f2824] border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-gray-900 dark:text-white">{o.bidderName}</span>
                          {o.status === 'awarded' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-200 text-green-800">
                              ✓ العرض الفائز
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500">{o.notes}</p>
                        <div className="text-[10px] text-gray-400">مدة التسليم المقترحة: {o.proposedDeliveryDays} يوماً</div>
                      </div>

                      <div className="text-right sm:text-left space-y-2">
                        <div className="text-sm font-black font-mono text-[#BA824A]">
                          {o.proposedPriceDzd?.toLocaleString()} دج
                        </div>
                        {selectedRfq.status === 'open' && (user?.id === selectedRfq.requesterId || user?.role === 'super_admin') && (
                          <button
                            onClick={() => handleAwardOffer(o.id)}
                            className="px-3 py-1 bg-[#173F35] text-white rounded-lg font-bold text-[10px]"
                          >
                            ترسية الصفقة
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

      {/* SUBMIT BID MODAL */}
      {isBidOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4">
            <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              تقديم عرض تجاري وتقني للطلب رقم {selectedRfq?.rfqNumber}
            </h3>

            <form onSubmit={handleSubmitBid} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">السعر الإجمالي المقترح بالدينار الجزائري (دج)</label>
                <input
                  type="number"
                  required
                  placeholder="مثال: 1650000"
                  value={bidPrice}
                  onChange={(e) => setBidPrice(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">مدة الإنجاز والتسليم (أيام)</label>
                <input
                  type="number"
                  required
                  value={bidDays}
                  onChange={(e) => setBidDays(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الملاحظات التقنية وشروط الضمان</label>
                <textarea
                  rows="3"
                  value={bidNotes}
                  onChange={(e) => setBidNotes(e.target.value)}
                  placeholder="اذكر المواصفات والشهادات المخبرية المرفقة..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsBidOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173F35] text-white rounded-xl font-bold hover:bg-[#4C956C]"
                >
                  إرسال العرض الرسمي
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE RFQ MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4">
            <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              نشر طلب عروض أسعار B2B جديد
            </h3>

            <form onSubmit={handleCreateRfq} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">عنوان الطلب</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: طلب توريد 500 لوح خشب مضغوط 22 مم مقاوم للرطوبة"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الكمية المستهدفة</label>
                  <input
                    type="number"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الميزانية التقديرية (دج)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">دفتر الشروط والمواصفات</label>
                <textarea
                  rows="3"
                  required
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder="حدد المتانة المطلوبة، شهادة E0، شروط النقل..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173F35] text-white rounded-xl font-bold hover:bg-[#4C956C]"
                >
                  نشر الطلب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
