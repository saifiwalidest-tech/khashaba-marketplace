import React, { useState } from 'react';
import {
  Lock, Mail, User, Phone, Building2, CheckCircle2,
  Sparkles, ShieldCheck, Key, ArrowRight
} from 'lucide-react';
import KhashabaLogo from '../components/KhashabaLogo';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function AuthPages({ setActiveTab }) {
  const { login, register, verifyEmailOtp, demoLogin } = useAuth();
  const { t } = useLang();

  const [mode, setMode] = useState('login'); // 'login', 'register', 'verify_otp'
  
  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp2fa, setOtp2fa] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);

  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('supplier');
  const [orgName, setOrgName] = useState('');
  const [wilaya, setWilaya] = useState('07 - بسكرة');

  // OTP field
  const [otpCode, setOtpCode] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await login(email, password, otp2fa);
      if (res.requires2FA) {
        setRequires2FA(true);
        setDemoOtpHint(res.demoOtpCode);
      } else if (!res.success) {
        setErrorMsg(res.message || 'بيانات الدخول غير صحيحة');
      } else {
        setActiveTab('dashboard');
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await register({
        email,
        password,
        name,
        phone,
        role,
        organizationName: orgName,
        wilaya
      });
      if (res.success) {
        setDemoOtpHint(res.demoOtpCode);
        setMode('verify_otp');
      } else {
        setErrorMsg(res.message || 'خطأ أثناء إنشاء الحساب');
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await verifyEmailOtp(email, otpCode);
      if (res.success) {
        alert('تم تأكيد البريد الإلكتروني وتفعيل الحساب بنجاح!');
        setActiveTab('dashboard');
      } else {
        setErrorMsg(res.message || 'رمز التحقق غير صحيح');
      }
    } catch (err) {
      setErrorMsg('تعذر تأكيد الرمز');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { role: 'المدير العام (Super Admin)', email: 'admin@khashaba.dz' },
    { role: 'مورد مخلفات - بسكرة (ورشة الزيبان)', email: 'supplier.biskra@khashaba.dz' },
    { role: 'مصنع الألواح - بسكرة (وحدة النخيل)', email: 'factory@khashaba.dz' },
    { role: 'ناقل لوجستي (لوجستيك الصحراء)', email: 'transporter@khashaba.dz' },
    { role: 'مسؤول الجودة (مخبر IANOR د. قادري)', email: 'qc@khashaba.dz' },
    { role: 'مؤسسة مقاولات B2B (شركة الساحل)', email: 'client.b2b@khashaba.dz' }
  ];

  return (
    <div className="max-w-md mx-auto py-12 px-4 sm:px-6 text-xs space-y-6">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <KhashabaLogo className="w-14 h-14" />
        </div>
        <h1 className="text-xl font-black text-[#173F35] dark:text-[#F5F1E8]">
          {mode === 'login' ? 'تسجيل الدخول إلى منصة خشبة' : (mode === 'register' ? 'إنشاء حساب متعامل جديد' : 'تأكيد البريد الإلكتروني')}
        </h1>
        <p className="text-xs text-gray-500">
          منظومة الاقتصاد الدائري واللوجستيك العكسي وتثمين الخشب
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-xl text-center font-bold border border-red-200 dark:border-red-800">
          {errorMsg}
        </div>
      )}

      {/* Main Form Container */}
      <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-md space-y-4">
        
        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <div>
              <label className="block font-bold mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@khashaba.dz"
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            {requires2FA && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-300 text-amber-900 dark:text-amber-200 space-y-1">
                <label className="block font-bold">رمز المصادقة الثنائية 2FA</label>
                <input
                  type="text"
                  required
                  value={otp2fa}
                  onChange={(e) => setOtp2fa(e.target.value)}
                  placeholder="رمز 6 أرقام (أو 123456 للبيئة التجريبية)"
                  className="w-full p-2 rounded-lg bg-white dark:bg-[#1a211e] border font-mono font-bold"
                />
                {demoOtpHint && <span className="text-[10px] text-gray-500 font-mono">الرمز المولد: {demoOtpHint}</span>}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold transition-colors shadow-md disabled:opacity-50"
            >
              {loading ? 'جاري التحقق...' : (requires2FA ? 'تأكيد 2FA والدخول' : 'تسجيل الدخول الآمن')}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-[#BA824A] hover:underline font-bold"
              >
                ليس لديك حساب؟ أنشئ حسابك الآن ←
              </button>
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block font-bold mb-1">الاسم الكامل / اسم المسؤول</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">البريد الإلكتروني المهني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">نوع النشاط والدور الأساسي</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e] font-bold"
              >
                <option value="supplier">مورد مخلفات خشبية (ورشة نجارة / مصنع أثاث)</option>
                <option value="manufacturer">مصنع / وحدة معالجة وكبس الألواح</option>
                <option value="transporter">ناقل ومقدم خدمات لوجستيك</option>
                <option value="business_customer">مؤسسة مقاولات وبناء (B2B)</option>
                <option value="customer">عميل فردي</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1">اسم المؤسسة أو الورشة</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="مثال: ورشة الزيبان للنجارة العصرية"
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">الولاية</label>
              <select
                value={wilaya}
                onChange={(e) => setWilaya(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              >
                <option value="07 - بسكرة">07 - بسكرة (Pilot Hub)</option>
                <option value="05 - باتنة">05 - باتنة</option>
                <option value="16 - الجزائر العاصمة">16 - الجزائر العاصمة</option>
                <option value="31 - وهران">31 - وهران</option>
                <option value="25 - قسنطينة">25 - قسنطينة</option>
                <option value="30 - ورقلة">30 - ورقلة</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold transition-colors shadow-md disabled:opacity-50"
            >
              {loading ? 'جاري التسجيل...' : 'تسجيل وتوليد رمز التحقق OTP'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-[#BA824A] hover:underline font-bold"
              >
                لديك حساب بالفعل؟ سجل دخولك ←
              </button>
            </div>
          </form>
        )}

        {/* VERIFY EMAIL OTP */}
        {mode === 'verify_otp' && (
          <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
            <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-xl text-green-900 dark:text-green-200 border border-green-200 dark:border-green-800 text-[11px] space-y-1">
              <p className="font-bold">تم إرسال رمز التحقق OTP إلى: {email}</p>
              {demoOtpHint && (
                <p className="font-mono text-[10px]">
                  رمز البيئة التجريبية المولد: <strong>{demoOtpHint}</strong>
                </p>
              )}
            </div>

            <div>
              <label className="block font-bold mb-1">أدخل رمز التحقق (6 أرقام)</label>
              <input
                type="text"
                required
                maxLength="6"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full p-3 text-center text-lg font-mono font-bold tracking-widest rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#4C956C] hover:bg-[#68B087] text-white rounded-xl font-bold transition-colors shadow-md disabled:opacity-50"
            >
              {loading ? 'جاري التحقق...' : 'تأكيد البريد وتفعيل الحساب'}
            </button>
          </form>
        )}

      </div>

      {/* Quick Demo Login Cards for Presentation / Committee */}
      <div className="bg-gray-50 dark:bg-[#1a211e] p-4 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-2">
        <div className="flex items-center gap-1.5 font-bold text-gray-500 text-[11px]">
          <Sparkles className="w-4 h-4 text-[#BA824A]" />
          <span>دخول تجريبي سريع بنقرة واحدة (لأعضاء لجنة المناقشة والمستثمرين):</span>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {demoAccounts.map((acc, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                demoLogin(acc.email);
                setActiveTab('dashboard');
              }}
              className="w-full text-right p-2.5 rounded-xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-700 hover:border-[#BA824A] transition-all flex items-center justify-between"
            >
              <span className="font-bold text-gray-800 dark:text-gray-200">{acc.role}</span>
              <span className="text-[10px] text-gray-400 font-mono">{acc.email}</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
