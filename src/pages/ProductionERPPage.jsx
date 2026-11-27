import React, { useState, useEffect } from 'react';
import {
  Factory, CheckCircle2, Clock, AlertTriangle, ShieldCheck,
  Plus, BarChart2, Layers, Cpu, FileText, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function ProductionERPPage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Batch Form
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [prodName, setProdName] = useState('ألواح الخشب المركب الإيكولوجي «خشبة-EcoBoard 18mm»');
  const [targetUnits, setTargetUnits] = useState('200');
  const [wasteConsumed, setWasteConsumed] = useState('6800');

  // Quality Test Form Modal
  const [isQcModalOpen, setIsQcModalOpen] = useState(false);
  const [qcBatch, setQcBatch] = useState('');
  const [qcDensity, setQcDensity] = useState('685');
  const [qcFlexural, setQcFlexural] = useState('17.2');
  const [qcMoisture, setQcMoisture] = useState('7.9');
  const [qcFormaldehyde, setQcFormaldehyde] = useState('1.2');
  const [qcVerdict, setQcVerdict] = useState('مقبول ومعتمد للتسويق (Conforme aux normes)');

  const fetchProduction = () => {
    setLoading(true);
    const token = localStorage.getItem('khashaba_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch('/api/production/orders', { headers })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.orders) {
          setOrders(data.orders);
          if (!selectedOrder && data.orders.length > 0) {
            setSelectedOrder(data.orders[0]);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProduction();
  }, []);

  const handleAdvanceStage = async (orderId, stageIdx) => {
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch(`/api/production/orders/${orderId}/advance-stage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          stageIndex: stageIdx,
          status: 'done'
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchProduction();
        setSelectedOrder(data.order);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/production/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productName: prodName,
          targetQuantityUnits: parseInt(targetUnits),
          wasteConsumedKg: parseFloat(wasteConsumed)
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsNewOpen(false);
        fetchProduction();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecordQc = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/production/quality-tests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          batchNumber: qcBatch || selectedOrder?.batchNumber,
          densityMeasuredKgM3: parseFloat(qcDensity),
          flexuralStrengthMeasuredMpa: parseFloat(qcFlexural),
          moistureAbsorption24hPercent: parseFloat(qcMoisture),
          formaldehydeEmissionMg100g: parseFloat(qcFormaldehyde),
          finalVerdict: qcVerdict
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsQcModalOpen(false);
        fetchProduction();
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
              نظام إدارة الإنتاج والمخزون والجودة (ERP مصغر)
            </h1>
            <span className="text-xs bg-[#173F35] text-white dark:bg-[#4C956C] px-2.5 py-0.5 rounded-full font-bold">
              سلسلة المراحل العشر
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            متابعة دفعات التصنيع، مردودية الكبس الحراري، تتبع المواد الأولية، وفحوصات السلامة المخبرية
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setQcBatch(selectedOrder?.batchNumber || '');
              setIsQcModalOpen(true);
            }}
            className="px-4 py-2.5 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] font-black rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>تسجيل فحص مخبري للجودة</span>
          </button>

          <button
            onClick={() => setIsNewOpen(true)}
            className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>أمر إنتاج جديد</span>
          </button>
        </div>
      </div>

      {/* Production Batches Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Orders List (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#252D2A] p-4 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">دفعات التصنيع النشطة</h3>
            <span className="text-gray-400 font-mono text-[11px]">{orders.length} دفعات</span>
          </div>

          <div className="space-y-2">
            {orders.map((ord) => (
              <div
                key={ord.id}
                onClick={() => setSelectedOrder(ord)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  selectedOrder?.id === ord.id
                    ? 'border-[#BA824A] bg-[#BA824A]/10 shadow-xs'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#BA824A]">{ord.batchNumber}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    ord.qcApprovalStatus === 'passed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {ord.qcApprovalStatus === 'passed' ? 'معتمد للجودة' : 'قيد المراقبة'}
                  </span>
                </div>
                <h4 className="font-bold text-xs text-gray-900 dark:text-white mt-1 line-clamp-1">{ord.productName}</h4>
                <div className="flex items-center justify-between text-[11px] text-gray-500 mt-2">
                  <span>المستهدف: {ord.targetQuantityUnits} وحدة</span>
                  <span>المرحلة: {ord.currentStageIndex + 1}/10</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Selected Batch 10-Stages Tracker (lg:col-span-8) */}
        {selectedOrder && (
          <div className="lg:col-span-8 bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 gap-2">
              <div>
                <span className="font-mono text-xs font-bold text-[#BA824A]">{selectedOrder.batchNumber}</span>
                <h2 className="text-base font-black text-gray-900 dark:text-white mt-0.5">
                  {selectedOrder.productName}
                </h2>
              </div>
              <div className="text-[11px] text-gray-500 text-right">
                <div>بدء التشغيل: {selectedOrder.startDate}</div>
                <div>المخلفات المستهلكة: <strong className="text-green-600">{selectedOrder.wasteConsumedKg} كغ</strong></div>
              </div>
            </div>

            {/* KPI Banner */}
            <div className="grid grid-cols-3 gap-3 p-3 bg-gray-50 dark:bg-[#1a211e] rounded-2xl text-center">
              <div>
                <span className="text-gray-400 block text-[10px]">الكمية المستهدفة</span>
                <span className="text-sm font-black font-mono">{selectedOrder.targetQuantityUnits} وحدة</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">الكمية المكتملة</span>
                <span className="text-sm font-black font-mono text-[#4C956C]">{selectedOrder.completedQuantityUnits} وحدة</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">نسبة الفاقد أثناء الكبس</span>
                <span className="text-sm font-black font-mono text-amber-600">{selectedOrder.lossRatePercent}%</span>
              </div>
            </div>

            {/* The 10 Production Stages Timeline */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-[#173F35] dark:text-[#F5F1E8]">
                مراحل دورة الإنتاج العشر (Traceability Stages)
              </h3>

              <div className="space-y-2">
                {selectedOrder.stages.map((st, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                      st.status === 'done'
                        ? 'bg-green-50/60 dark:bg-green-950/20 border-green-200 dark:border-green-800'
                        : (st.status === 'in_progress'
                          ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 shadow-xs'
                          : 'bg-gray-50 dark:bg-[#1f2824] border-gray-200 dark:border-gray-800 text-gray-400')
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {st.status === 'done' ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                      ) : (
                        st.status === 'in_progress' ? (
                          <Clock className="w-5 h-5 text-amber-500 animate-spin shrink-0" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-700 flex items-center justify-center font-mono text-[9px] shrink-0">
                            {idx + 1}
                          </div>
                        )
                      )}
                      <div>
                        <span className="font-bold text-xs text-gray-900 dark:text-gray-100">{st.nameAr}</span>
                        {st.completedAt && (
                          <span className="text-[10px] text-gray-400 block">اكتمل في: {st.completedAt}</span>
                        )}
                      </div>
                    </div>

                    <div>
                      {st.status === 'in_progress' && (
                        <button
                          onClick={() => handleAdvanceStage(selectedOrder.id, idx)}
                          className="px-3 py-1 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          تأكيد اكتمال المرحلة
                        </button>
                      )}
                      {st.status === 'done' && (
                        <span className="text-[10px] text-green-700 dark:text-green-300 font-bold">✓ معتمد</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* QC LAB TEST RECORD MODAL */}
      {isQcModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4">
            <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              توثيق نتائج فحص الجودة المخبري المعتمد
            </h3>

            <form onSubmit={handleRecordQc} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">رقم دفعة الإنتاج (Batch ID)</label>
                <input
                  type="text"
                  required
                  value={qcBatch}
                  onChange={(e) => setQcBatch(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A] font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الكثافة المقاسة (كغ/م³)</label>
                  <input
                    type="number"
                    value={qcDensity}
                    onChange={(e) => setQcDensity(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">مقاومة الانحناء (MPa)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={qcFlexural}
                    onChange={(e) => setQcFlexural(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">امتصاص الماء 24 ساعة (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={qcMoisture}
                    onChange={(e) => setQcMoisture(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الفورمالدهيد (mg/100g - معيار E0)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={qcFormaldehyde}
                    onChange={(e) => setQcFormaldehyde(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">الحكم المخبري النهائي</label>
                <select
                  value={qcVerdict}
                  onChange={(e) => setQcVerdict(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                >
                  <option value="مقبول ومعتمد للتسويق (Conforme aux normes)">مقبول ومعتمد للتسويق (Conforme aux normes)</option>
                  <option value="مرفوض لوجود عيوب كثافة أو رطوبة">مرفوض لوجود عيوب كثافة أو رطوبة</option>
                  <option value="معتمد مشروط للاستخدام الثانوي فقط">معتمد مشروط للاستخدام الثانوي فقط</option>
                </select>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsQcModalOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#173F35] text-white rounded-xl font-bold hover:bg-[#4C956C]"
                >
                  حفظ الشهادة وتوثيق المطابقة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW BATCH MODAL */}
      {isNewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1f2824] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#BA824A]/30 space-y-4">
            <h3 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              إصدار أمر إنتاج ودفعة جديدة
            </h3>
            <form onSubmit={handleCreateOrder} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">اسم المنتج المستهدف</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الكمية المستهدفة (وحدة)</label>
                  <input
                    type="number"
                    required
                    value={targetUnits}
                    onChange={(e) => setTargetUnits(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">المخلفات المخصصة (كغ)</label>
                  <input
                    type="number"
                    required
                    value={wasteConsumed}
                    onChange={(e) => setWasteConsumed(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#252D2A]"
                  />
                </div>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsNewOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#173F35] text-white rounded-xl font-bold hover:bg-[#4C956C]"
                >
                  بدء دورة التصنيع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
