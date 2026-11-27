import React, { useState, useEffect } from 'react';
import {
  User, Shield, ShieldCheck, Factory, Truck, Layers, Award,
  CheckCircle2, AlertTriangle, FileText, BarChart3, Users,
  Settings, Key, ExternalLink, QrCode
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function DashboardRouter({ setActiveTab }) {
  const { user, isAuthenticated, activeRole, switchRole } = useAuth();
  const { t } = useLang();

  const [adminStats, setAdminStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [proVerificationNote, setProVerificationNote] = useState('');
  const [rcNumber, setRcNumber] = useState(user?.commercialRegister || '');
  const [nifNumber, setNifNumber] = useState(user?.nif || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    const token = localStorage.getItem('khashaba_token');
    const headers = { Authorization: `Bearer ${token}` };

    if (activeRole === 'admin' || activeRole === 'super_admin') {
      fetch('/api/admin/stats', { headers })
        .then(res => res.json())
        .then(data => { if (data.success) setAdminStats(data.kpis); })
        .catch(console.error);

      fetch('/api/admin/users', { headers })
        .then(res => res.json())
        .then(data => { if (data.success) setUsersList(data.users); })
        .catch(console.error);

      fetch('/api/admin/verifications', { headers })
        .then(res => res.json())
        .then(data => { if (data.success) setVerifications(data.verifications); })
        .catch(console.error);

      fetch('/api/admin/audit-logs', { headers })
        .then(res => res.json())
        .then(data => { if (data.success) setAuditLogs(data.logs); })
        .catch(console.error);
    }
  }, [activeRole, isAuthenticated]);

  const handleProSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('khashaba_token');
    try {
      const res = await fetch('/api/auth/verify-professional', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          commercialRegister: rcNumber,
          nif: nifNumber,
          activityType: user?.role,
          documentsNote: proVerificationNote
        })
      });
      const data = await res.json();
      alert(data.message);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifDecision = async (verifId, decision) => {
    const token = localStorage.getItem('khashaba_token');
    try {
      const res = await fetch(`/api/admin/verifications/${verifId}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ decision })
      });
      const data = await res.json();
      alert(data.message);
      // Reload
      fetch('/api/admin/verifications', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => { if (d.success) setVerifications(d.verifications); });
    } catch (err) {
      console.error(err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <User className="w-16 h-16 text-gray-400 mx-auto" />
        <h2 className="text-xl font-bold">يرجى تسجيل الدخول للوصول إلى لوحة التحكم</h2>
        <button
          onClick={() => setActiveTab('auth')}
          className="px-6 py-2.5 bg-[#173F35] text-white rounded-xl text-xs font-bold"
        >
          تسجيل الدخول / فتح حساب
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs">
      
      {/* User Header & Role Switcher */}
      <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#173F35] text-white flex items-center justify-center font-bold text-lg font-mono">
            {user?.name?.slice(0, 2)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-gray-900 dark:text-white">{user?.name}</h1>
              {user?.isVerifiedPro && (
                <span className="flex items-center gap-1 text-[10px] font-bold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> موثق رسمياً
                </span>
              )}
            </div>
            <div className="text-gray-500 text-xs">
              {user?.organizationName || 'حساب مستخدم معتمد'} • {user?.wilaya}
            </div>
            <div className="text-[11px] text-[#BA824A] font-bold">
              الرصيد البيئي: {user?.ecoPoints || 0} نقطة ({user?.membershipTier || 'عضو أخضر'})
            </div>
          </div>
        </div>

        {/* Role Switcher Pill for Evaluation and Demonstration */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1a211e] p-2 rounded-2xl border border-gray-200 dark:border-gray-700">
          <span className="text-[11px] font-bold text-gray-500">الدور الحالي:</span>
          <select
            value={activeRole}
            onChange={(e) => switchRole(e.target.value)}
            className="p-1.5 rounded-xl bg-white dark:bg-[#252D2A] border border-gray-300 dark:border-gray-600 font-bold text-xs text-[#173F35] dark:text-[#4C956C]"
          >
            <option value="super_admin">المدير العام (Super Admin)</option>
            <option value="admin">مدير المنصة (Admin)</option>
            <option value="supplier">مورد مخلفات خشبية (Supplier)</option>
            <option value="manufacturer">مصنع الألواح والكبس (Manufacturer)</option>
            <option value="transporter">ناقل لوجستي (Transporter)</option>
            <option value="qc">مسؤول مراقبة الجودة (QC Inspector)</option>
            <option value="business_customer">عميل مؤسساتي (B2B Customer)</option>
            <option value="customer">عميل فردي (Customer)</option>
          </select>
        </div>
      </div>

      {/* 1. CENTRAL ADMIN DASHBOARD (SUPER ADMIN / ADMIN) */}
      {(activeRole === 'super_admin' || activeRole === 'admin') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#BA824A]" />
              <span>لوحة الإدارة المركزية والرقابة (Central Admin Dashboard)</span>
            </h2>
          </div>

          {/* KPI Metrics */}
          {adminStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 text-center space-y-1">
                <span className="text-gray-400 text-[10px]">إجمالي قيمة المعاملات (GMV)</span>
                <div className="text-lg font-black font-mono text-[#BA824A]">
                  {adminStats.totalGmvDzd?.toLocaleString()} دج
                </div>
                <div className="text-[10px] text-green-600">العمولات: {adminStats.totalCommissionDzd?.toLocaleString()} دج</div>
              </div>

              <div className="p-4 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 text-center space-y-1">
                <span className="text-gray-400 text-[10px]">إجمالي المستخدمين</span>
                <div className="text-lg font-black font-mono text-gray-900 dark:text-white">
                  {adminStats.totalUsers}
                </div>
                <div className="text-[10px] text-gray-500">موردين: {adminStats.usersByRole.suppliers} • مصانع: {adminStats.usersByRole.manufacturers}</div>
              </div>

              <div className="p-4 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 text-center space-y-1">
                <span className="text-gray-400 text-[10px]">الخشب المسترجع</span>
                <div className="text-lg font-black font-mono text-[#4C956C]">
                  {(adminStats.totalWasteDivertedKg / 1000).toFixed(1)} طن
                </div>
                <div className="text-[10px] text-green-600 font-bold">CO2 متجنب: {adminStats.co2AvoidedTons} طن</div>
              </div>

              <div className="p-4 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 text-center space-y-1">
                <span className="text-gray-400 text-[10px]">طلبات التوثيق المعلقة</span>
                <div className="text-lg font-black font-mono text-amber-500">
                  {adminStats.pendingVerificationsCount}
                </div>
                <div className="text-[10px] text-gray-500">مراجعة السجل والـ NIF</div>
              </div>
            </div>
          )}

          {/* Verification Requests & RBAC */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Professional Verifications Review */}
            <div className="bg-white dark:bg-[#252D2A] p-5 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-3">
              <h3 className="font-bold text-xs text-gray-900 dark:text-white flex items-center justify-between">
                <span>مراجعة ملفات التوثيق المهني (السجل التجاري والـ NIF)</span>
                <span className="text-gray-400 font-mono">{verifications.length} طلبات</span>
              </h3>

              <div className="space-y-2">
                {verifications.map((v) => (
                  <div key={v.id} className="p-3 bg-gray-50 dark:bg-[#1a211e] rounded-xl space-y-1.5 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{v.userName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        v.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {v.status === 'approved' ? 'معتمد' : 'قيد المراجعة'}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">
                      RC: <strong>{v.commercialRegister}</strong> • NIF: <strong>{v.nif}</strong>
                    </div>
                    {v.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => handleVerifDecision(v.id, 'approved')}
                          className="px-3 py-1 bg-green-600 text-white rounded-lg text-[10px] font-bold"
                        >
                          اعتماد ومنح الشارة
                        </button>
                        <button
                          onClick={() => handleVerifDecision(v.id, 'rejected')}
                          className="px-3 py-1 bg-red-600 text-white rounded-lg text-[10px] font-bold"
                        >
                          رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Logs */}
            <div className="bg-white dark:bg-[#252D2A] p-5 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-3">
              <h3 className="font-bold text-xs text-gray-900 dark:text-white">
                سجل الأنشطة والتدقيق الأمني (Audit Logs)
              </h3>
              <div className="space-y-1.5 max-h-60 overflow-y-auto no-scrollbar font-mono text-[10px]">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-gray-50 dark:bg-[#1a211e] rounded-lg border border-gray-100 dark:border-gray-800 flex justify-between">
                    <div>
                      <strong className="text-[#173F35] dark:text-[#4C956C]">{log.action}</strong>
                      <span className="text-gray-500 block">{log.userEmail || log.userId}</span>
                    </div>
                    <span className="text-gray-400">{log.timestamp?.slice(11, 19)}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. SUPPLIER DASHBOARD VIEW */}
      {activeRole === 'supplier' && (
        <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 space-y-4">
            <h3 className="text-sm font-black text-[#173F35] dark:text-[#F5F1E8]">
              إدارة عروض المخلفات والجمع لورشة النجارة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setActiveTab('waste')}
                className="p-4 rounded-2xl bg-[#BA824A]/10 border border-[#BA824A]/30 text-right space-y-1 hover:bg-[#BA824A]/20 transition-colors"
              >
                <div className="font-bold text-xs text-[#BA824A]">نشر كمية مخلفات جديدة</div>
                <div className="text-[11px] text-gray-500">نشارة، قصاصات، طبالي خشبية</div>
              </button>
              <button
                onClick={() => setActiveTab('logistics')}
                className="p-4 rounded-2xl bg-[#4C956C]/10 border border-[#4C956C]/30 text-right space-y-1 hover:bg-[#4C956C]/20 transition-colors"
              >
                <div className="font-bold text-xs text-[#4C956C]">طلب شاحنة نقل واستلام</div>
                <div className="text-[11px] text-gray-500">جدولة الجمع الميداني وتأكيد الوزن بالـ QR</div>
              </button>
              <button
                onClick={() => setActiveTab('rewards')}
                className="p-4 rounded-2xl bg-[#173F35]/10 border border-[#173F35]/30 text-right space-y-1 hover:bg-[#173F35]/20 transition-colors"
              >
                <div className="font-bold text-xs text-[#173F35] dark:text-[#F5F1E8]">استبدال النقاط البيئية</div>
                <div className="text-[11px] text-gray-500">خصومات على ألواح EcoBoard وشحن مجاني</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MANUFACTURER DASHBOARD VIEW */}
      {activeRole === 'manufacturer' && (
        <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 space-y-4">
            <h3 className="text-sm font-black text-[#173F35] dark:text-[#F5F1E8]">
              إدارة خطوط الكبس والإنتاج والألواح
            </h3>
            <div className="flex gap-3">
              <button
                onClick={() => setActiveTab('production')}
                className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold text-xs"
              >
                متابعة سلسلة المراحل العشر وأوامر التشغيل
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className="px-4 py-2.5 bg-[#BA824A] text-white rounded-xl font-bold text-xs"
              >
                كتالوج المنتجات الجاهزة للبيع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFESSIONAL VERIFICATION SUBMISSION FORM (IF NOT YET VERIFIED) */}
      {!user?.isVerifiedPro && (
        <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-amber-300 dark:border-amber-800 space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-200">
            <ShieldCheck className="w-5 h-5 text-amber-600" />
            <span>طلب التوثيق المهني للمؤسسة والحصول على شارة الشريك المعتمد</span>
          </div>

          <form onSubmit={handleProSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">رقم السجل التجاري (Registre de Commerce)</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: 07/00-1289345B21"
                  value={rcNumber}
                  onChange={(e) => setRcNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">رقم التعريف الجبائي (NIF)</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: 002107012345678"
                  value={nifNumber}
                  onChange={(e) => setNifNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] font-black rounded-xl text-xs transition-colors shadow-xs"
            >
              إرسال الوثائق لمراجعة الإدارة والمصادقة
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
