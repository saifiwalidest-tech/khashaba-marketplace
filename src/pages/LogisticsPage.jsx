import React, { useState, useEffect } from 'react';
import {
  Truck, QrCode, MapPin, Calendar, Clock, Weight, Plus,
  CheckCircle2, AlertCircle, ArrowRight, Route, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function LogisticsPage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  const [requests, setRequests] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Request Form
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [wasteCat, setWasteCat] = useState('نشارة الخشب النظيفة');
  const [estWeight, setEstWeight] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [wilaya, setWilaya] = useState(user?.wilaya || '07 - بسكرة');
  const [schedDate, setSchedDate] = useState('');
  const [notes, setNotes] = useState('');

  // QR Code Verification Input
  const [qrInput, setQrInput] = useState('');
  const [qrFeedback, setQrFeedback] = useState(null);

  const fetchLogistics = () => {
    setLoading(true);
    const token = localStorage.getItem('khashaba_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch('/api/logistics/requests', { headers })
      .then(res => res.json())
      .then(data => {
        if (data.success) setRequests(data.requests);
      })
      .catch(console.error);

    fetch('/api/logistics/route-optimization', { headers })
      .then(res => res.json())
      .then(data => {
        if (data.success) setRoutes(data.routes);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogistics();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('يرجى تسجيل الدخول أولاً لإنشاء طلب استلام');
      setActiveTab('auth');
      return;
    }

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/logistics/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          wasteCategory: wasteCat,
          estimatedWeightKg: parseFloat(estWeight),
          pickupAddress,
          wilaya,
          scheduledDate: schedDate,
          notes
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsAddOpen(false);
        fetchLogistics();
      } else {
        alert(data.message || 'خطأ في الطلب');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyQr = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/logistics/verify-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ qrCode: qrInput.trim() })
      });
      const data = await res.json();
      setQrFeedback({
        success: data.success,
        message: data.message
      });
      if (data.success) {
        fetchLogistics();
        setQrInput('');
      }
    } catch (err) {
      setQrFeedback({ success: false, message: 'تعذر الاتصال بالخادم للتحقق من الرمز' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              نظام اللوجستيك الأخضر والعكسي (Reverse Logistics)
            </h1>
            <span className="text-xs bg-[#4C956C]/15 text-[#4C956C] px-2.5 py-0.5 rounded-full font-bold">
              تتبع الأوزان والـ QR
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            إدارة رحلات جمع المخلفات من الورشات، تحسين المسارات اللوجستية، وتوثيق القبّان الإلكتروني
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>طلب جمع مخلفات جديد</span>
        </button>
      </div>

      {/* QR Code Handover Verification Tool */}
      <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm text-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-[#173F35] dark:text-[#4C956C]">
            <QrCode className="w-5 h-5" />
            <span>إثبات التسليم والاستلام برمز QR (Handover Proof)</span>
          </div>
          <span className="text-[11px] text-gray-400">للتحقق من استلام الشحنة وتأكيد وزن القبّان</span>
        </div>

        <form onSubmit={handleVerifyQr} className="flex gap-2">
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="أدخل رمز التحقق (مثال: QR-COL-001-VERIFIED أو QR-COL-002-DONE)..."
            className="flex-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e] text-xs font-mono"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] font-black rounded-xl text-xs transition-colors shadow-xs"
          >
            تأكيد الاستلام
          </button>
        </form>

        {qrFeedback && (
          <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            qrFeedback.success
              ? 'bg-green-50 border-green-300 text-green-800 dark:bg-green-950/30 dark:border-green-800 dark:text-green-300'
              : 'bg-red-50 border-red-300 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300'
          }`}>
            {qrFeedback.success ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{qrFeedback.message}</span>
          </div>
        )}
      </div>

      {/* Route Optimization Cards */}
      {routes.length > 0 && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-sm text-[#173F35] dark:text-[#F5F1E8]">
            <Route className="w-5 h-5 text-[#BA824A]" />
            <span>مقترحات تحسين المسارات وتجميع الشحنات (Route Optimization)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routes.map((rt, idx) => (
              <div key={idx} className="p-4 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[#173F35] dark:text-[#4C956C]">{rt.regionName}</span>
                  <span className="text-gray-500">{rt.pickupsCount} نقاط جمع مجاورة</span>
                </div>

                <div className="grid grid-cols-3 gap-2 p-2 bg-gray-50 dark:bg-[#1a211e] rounded-xl text-[10px]">
                  <div>الحمولة: <strong>{rt.totalLoadKg?.toLocaleString()} كغ</strong></div>
                  <div>المسافة المختصرة: <strong className="text-green-600">{rt.efficiencyGain.estKmSaved} كم</strong></div>
                  <div>وفر CO2: <strong className="text-green-600">{rt.efficiencyGain.co2SavedKg} كغ</strong></div>
                </div>

                <p className="text-[11px] text-gray-500">
                  المركبة المقترحة: <strong className="text-gray-700 dark:text-gray-300">{rt.recommendedVehicle}</strong>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Collection Requests Table */}
      <div className="bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden text-xs">
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            جدول مهام الجمع والشحن الحالية
          </h3>
          <span className="text-xs text-gray-400 font-mono">العدد: {requests.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 dark:bg-[#1f2824] text-gray-500 dark:text-gray-400 text-[11px]">
              <tr>
                <th className="p-3.5">رقم التتبع</th>
                <th className="p-3.5">المورد والورشة</th>
                <th className="p-3.5">النوع والوزن</th>
                <th className="p-3.5">الموعد المحدد</th>
                <th className="p-3.5">الناقل والمركبة</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5">رمز QR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-[#BA824A]">{r.trackingNumber}</td>
                  <td className="p-3.5">
                    <div className="font-semibold">{r.supplierName}</div>
                    <div className="text-[10px] text-gray-400">{r.wilaya}</div>
                  </td>
                  <td className="p-3.5">
                    <div>{r.wasteCategory}</div>
                    <div className="text-[10px] text-gray-500">
                      تقديري: {r.estimatedWeightKg} كغ {r.verifiedWeightKg && `(فعلي: ${r.verifiedWeightKg} كغ)`}
                    </div>
                  </td>
                  <td className="p-3.5 text-gray-600 dark:text-gray-300">
                    <div>{r.scheduledDate}</div>
                    <div className="text-[10px] text-gray-400">{r.preferredTime}</div>
                  </td>
                  <td className="p-3.5">
                    {r.transporterName ? (
                      <div>
                        <div className="font-semibold">{r.transporterName}</div>
                        <div className="text-[10px] text-gray-400">{r.assignedVehicle}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">بانتظار الإسناد</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      r.status === 'completed'
                        ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300'
                        : (r.status === 'assigned'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300')
                    }`}>
                      {r.status === 'completed' ? 'تم الاستلام والوزن' : (r.status === 'assigned' ? 'مسند لناقل' : 'قيد المعالجة')}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[10px] text-gray-500">
                    {r.qrCodeVerification}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE REQUEST MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4 text-xs">
            <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              طلب جمع ونقل مخلفات جديد
            </h3>

            <form onSubmit={handleCreateRequest} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">نوع المخلفات</label>
                <input
                  type="text"
                  required
                  value={wasteCat}
                  onChange={(e) => setWasteCat(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الوزن التقديري الإجمالي (كغ)</label>
                <input
                  type="number"
                  required
                  placeholder="مثال: 3000"
                  value={estWeight}
                  onChange={(e) => setEstWeight(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">عنوان الورشة / موقع التحميل</label>
                <input
                  type="text"
                  required
                  placeholder="المنطقة الصناعية، طولقة، بسكرة..."
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">التاريخ المفضل للاستلام</label>
                  <input
                    type="date"
                    required
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الولاية</label>
                  <input
                    type="text"
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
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
                  تأكيد وإرسال للناقلين
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
