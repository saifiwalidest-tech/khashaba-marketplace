import React, { useState, useEffect } from 'react';
import {
  Package, Search, CheckCircle2, Clock, Truck, ShieldCheck,
  Award, Trees, MapPin, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function OrderTrackingPage({ setActiveTab }) {
  const { user } = useAuth();
  const { t } = useLang();

  const [query, setQuery] = useState('KH-ORD-2026-088');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTrack = async (searchQuery) => {
    const q = (searchQuery || query).trim();
    if (!q) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.success && data.order) {
        setOrder(data.order);
      } else {
        setOrder(null);
        setErrorMsg(data.message || 'رقم الطلب غير موجود أو غير صالح');
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بخادم التتبع');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleTrack('KH-ORD-2026-088');
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
          تتبع الطلبات والشحنات اللوجستية
        </h1>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          تابع مسار تصنيع طلبك من ورشات بسكرة إلى غاية التسليم النهائي بدقة وشفافية
        </p>
      </div>

      {/* Tracking Input Search */}
      <div className="bg-white dark:bg-[#252D2A] p-4 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Package className="w-5 h-5 text-[#BA824A] absolute right-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="أدخل رقم الطلب أو التتبع (مثال: KH-ORD-2026-088)..."
              className="w-full pr-11 pl-4 py-3 rounded-2xl bg-gray-50 dark:bg-[#1a211e] border border-gray-200 dark:border-gray-700 text-xs font-mono font-bold focus:outline-hidden focus:border-[#4C956C]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-2xl font-bold text-xs transition-colors shadow-md disabled:opacity-50"
          >
            {loading ? 'جاري البحث...' : 'تتبع الشحنة'}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-center font-bold">
          {errorMsg}
        </div>
      )}

      {order && (
        <div className="bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 shadow-md p-6 sm:p-8 space-y-8">
          
          {/* Order Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800 gap-4">
            <div>
              <span className="text-[10px] text-gray-400 font-mono">رقم التتبع الموحد</span>
              <h2 className="text-lg font-black text-[#173F35] dark:text-[#F5F1E8] font-mono">
                {order.orderNumber}
              </h2>
              <div className="flex items-center gap-1.5 text-gray-500 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#BA824A]" />
                <span>وجهة التسليم: {order.wilaya}</span>
              </div>
            </div>

            <div className="sm:text-left space-y-1">
              <span className="text-[10px] text-gray-400">إجمالي قيمة الطلب</span>
              <div className="text-xl font-black text-[#BA824A] font-mono">
                {order.totalAmountDzd?.toLocaleString()} دج
              </div>
            </div>
          </div>

          {/* Environmental Contribution Badge */}
          <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-2xl border border-green-200 dark:border-green-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trees className="w-6 h-6 text-green-600" />
              <div>
                <div className="font-bold text-green-900 dark:text-green-200">
                  الأثر البيئي الموثق لهذا الطلب
                </div>
                <div className="text-[11px] text-green-700 dark:text-green-300">
                  ما يعادل <strong>{order.woodRecoveredKgEquivalent} كغ</strong> من الخشب المعاد تدويره وحفظ <strong>{(order.woodRecoveredKgEquivalent * 1.8).toFixed(1)} كغ CO2</strong>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 font-mono font-bold text-green-700 dark:text-green-300">
              <Award className="w-4 h-4 text-amber-500" />
              <span>+{order.ecoPointsEarned} نقطة بيئية</span>
            </div>
          </div>

          {/* Interactive Visual Timeline */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">
              المراحل التنفيذية والجدول الزمني للطلب
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:inset-0 before:right-3.5 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-700">
              {order.timeline?.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-4">
                  {/* Step Status Icon */}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors ${
                    step.done
                      ? 'bg-green-500 text-white shadow-xs'
                      : 'bg-gray-200 dark:bg-gray-800 text-gray-400 border border-gray-300 dark:border-gray-600'
                  }`}>
                    {step.done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                  </div>

                  {/* Step Text & Timestamp */}
                  <div className="flex-1 pt-0.5">
                    <h4 className={`font-bold text-xs ${step.done ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                      {step.title}
                    </h4>
                    {step.date ? (
                      <span className="text-[10px] text-gray-400 font-mono block mt-0.5">
                        {step.date}
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 italic block mt-0.5">
                        قيد الجدولة والمتابعة اللوجستية
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items Summary Table */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300">محتويات الشحنة</h4>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {order.items?.map((it, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold">{it.title} × {it.quantity}</span>
                  <span className="font-mono text-gray-500">{it.totalDzd?.toLocaleString()} دج</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
