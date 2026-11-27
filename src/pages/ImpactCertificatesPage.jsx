import React, { useState, useEffect } from 'react';
import {
  Award, Trees, ShieldCheck, Download, Printer, Search,
  QrCode, CheckCircle2, AlertCircle, Share2, Sparkles, FileText
} from 'lucide-react';
import QRCode from 'qrcode';
import KhashabaLogo from '../components/KhashabaLogo';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function ImpactCertificatesPage() {
  const { user } = useAuth();
  const { t } = useLang();

  const [metrics, setMetrics] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Verification Input
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetch('/api/impact/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.success) setMetrics(data.metrics);
      })
      .catch(console.error);

    fetch('/api/impact/certificates')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.certificates.length > 0) {
          setCertificates(data.certificates);
          setSelectedCert(data.certificates[0]);
        }
      })
      .catch(console.error);
  }, []);

  // Generate QR code whenever selected certificate changes
  useEffect(() => {
    if (selectedCert) {
      QRCode.toDataURL(selectedCert.qrVerificationUrl || `https://khashaba.dz/verify/${selectedCert.certificateNumber}`, {
        width: 180,
        margin: 1,
        color: {
          dark: '#173F35',
          light: '#FFFFFF'
        }
      })
        .then(url => setQrDataUrl(url))
        .catch(console.error);
    }
  }, [selectedCert]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;

    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch(`/api/impact/verify/${encodeURIComponent(verifyCode.trim())}`);
      const data = await res.json();
      setVerifyResult(data);
      if (data.success && data.certificate) {
        setSelectedCert(data.certificate);
      }
    } catch (err) {
      setVerifyResult({ isValid: false, message: 'حدث خطأ أثناء الاتصال بالخادم' });
    } finally {
      setVerifying(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 text-xs">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              لوحة الأثر البيئي والشهادات الرقمية (Environmental Impact & Certs)
            </h1>
            <span className="text-xs bg-[#4C956C]/15 text-[#4C956C] px-2.5 py-0.5 rounded-full font-bold">
              معادلات علمية موثقة
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            توثيق مساهمات ورشات ومؤسسات الجزائر في تفادي انبعاثات الكربون وتثمين الخشب بشهادات رقمية مزودة بـ QR Code
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="px-4 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 no-print"
        >
          <Printer className="w-4 h-4" />
          <span>طباعة الشهادة الرقمية</span>
        </button>
      </div>

      {/* Aggregate Impact Dashboard Cards */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-800 shadow-xs space-y-1 text-center">
            <div className="text-gray-400 text-[11px] font-bold">الخشب المسترجع الفعلي</div>
            <div className="text-xl sm:text-2xl font-black text-[#173F35] dark:text-[#4C956C] font-mono">
              {(metrics.totalWasteRecoveredKg / 1000).toFixed(1)} <span className="text-xs font-cairo">طن</span>
            </div>
            <div className="text-[10px] text-green-600 font-bold">معدل الاسترجاع: {metrics.recoveryRatePercent}%</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-800 shadow-xs space-y-1 text-center">
            <div className="text-gray-400 text-[11px] font-bold">انبعاثات CO2 المتجنبة</div>
            <div className="text-xl sm:text-2xl font-black text-[#4C956C] font-mono">
              {metrics.co2AvoidedTons?.toLocaleString()} <span className="text-xs font-cairo">طن</span>
            </div>
            <div className="text-[10px] text-gray-500 font-mono">معامل: 1.8 كغ CO2 / كغ خشب</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-800 shadow-xs space-y-1 text-center">
            <div className="text-gray-400 text-[11px] font-bold">مكافئ الأشجار المحفوظة</div>
            <div className="text-xl sm:text-2xl font-black text-[#BA824A] font-mono">
              {metrics.treesPreservedEquivalent?.toLocaleString()}
            </div>
            <div className="text-[10px] text-gray-500">شجرة غابية مكتملة النمو</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-800 shadow-xs space-y-1 text-center">
            <div className="text-gray-400 text-[11px] font-bold">الشهادات الصادرة</div>
            <div className="text-xl sm:text-2xl font-black text-gray-800 dark:text-gray-100 font-mono">
              {metrics.certificatesIssuedCount}
            </div>
            <div className="text-[10px] text-gray-500">شهادات مساهمة بيئية</div>
          </div>
        </div>
      )}

      {/* Online Verification Tool */}
      <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xs space-y-4 no-print">
        <div className="flex items-center gap-2 font-bold text-sm text-[#173F35] dark:text-[#4C956C]">
          <Search className="w-5 h-5 text-[#BA824A]" />
          <span>التحقق الإلكتروني من صحة الشهادة البيئية (QR Verification)</span>
        </div>

        <form onSubmit={handleVerify} className="flex gap-2">
          <input
            type="text"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder="أدخل الرقم التسلسلي للشهادة (مثال: KH-CERT-2026-BIS-0077)..."
            className="flex-1 p-3 rounded-2xl bg-gray-50 dark:bg-[#1a211e] border border-gray-200 dark:border-gray-700 text-xs font-mono font-bold"
          />
          <button
            type="submit"
            disabled={verifying}
            className="px-6 py-3 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] rounded-2xl font-black text-xs transition-colors shadow-xs"
          >
            {verifying ? 'جاري الفحص...' : 'فحص والتحقق'}
          </button>
        </form>

        {verifyResult && (
          <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            verifyResult.isValid
              ? 'bg-green-50 border-green-300 text-green-900 dark:bg-green-950/30 dark:border-green-800 dark:text-green-300'
              : 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300'
          }`}>
            {verifyResult.isValid ? <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />}
            <div>
              {verifyResult.isValid ? (
                <span>
                  ✓ شهادة أصلية وصحيحة مسجلة باسم: <strong>{verifyResult.certificate.beneficiaryName}</strong> ({verifyResult.certificate.woodRecoveredKg} كغ خشب مثمن)
                </span>
              ) : (
                <span>{verifyResult.message}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Official Certificate Visual Document */}
      {selectedCert && (
        <div className="relative max-w-3xl mx-auto bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F5EFE2] text-[#173F35] p-8 sm:p-12 rounded-3xl border-8 border-double border-[#BA824A]/60 shadow-2xl space-y-8 select-none print:m-0 print:border-4 print:shadow-none">
          
          {/* Certificate Header */}
          <div className="text-center space-y-3 border-b-2 border-[#BA824A]/30 pb-6">
            <div className="flex justify-center">
              <KhashabaLogo className="w-16 h-16" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black tracking-wide text-[#173F35] uppercase font-cairo">
                شهادة مساهمة بيئية في الاقتصاد الدائري
              </h2>
              <p className="text-xs font-bold text-[#BA824A] font-inter uppercase tracking-widest">
                CERTIFICAT DE CONTRIBUTION ÉCOLOGIQUE & ÉCONOMIE CIRCULAIRE
              </p>
            </div>

            <div className="text-[11px] font-mono text-gray-500">
              الرقم التسلسلي المعتمد: <strong className="text-[#173F35]">{selectedCert.certificateNumber}</strong>
            </div>
          </div>

          {/* Certificate Body Content */}
          <div className="space-y-6 text-center text-xs sm:text-sm text-gray-800 leading-relaxed">
            <p className="text-gray-600">
              تشهد منصة <strong>«خَـشَـبَـة» للوجستيك الأخضر وتثمين المخلفات بالجزائر</strong> بأن:
            </p>

            <div className="text-xl sm:text-2xl font-black text-[#173F35] py-1 border-b border-dashed border-[#BA824A]/40 max-w-lg mx-auto">
              {selectedCert.beneficiaryName}
            </div>

            <div className="text-xs text-gray-600">
              بصفته: <strong>{selectedCert.beneficiaryType}</strong>
            </div>

            <p className="max-w-xl mx-auto text-gray-700">
              قد ساهم فعلياً وميدانياً في دورة الاقتصاد الدائري من خلال: <strong>{selectedCert.operationType}</strong>، مما حقق أثراً بيئياً موثقاً عبر تحويل المخلفات من مجرى الحرق والردم إلى مدخلات تصنيع نظيفة.
            </p>

            {/* Metrics Callout Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 max-w-2xl mx-auto">
              <div className="p-3 bg-white/80 rounded-2xl border border-[#BA824A]/30 text-center shadow-xs">
                <span className="text-[10px] text-gray-500 block">الخشب المثمن</span>
                <strong className="text-base font-black text-[#173F35] font-mono">{selectedCert.woodRecoveredKg?.toLocaleString()} كغ</strong>
              </div>

              <div className="p-3 bg-white/80 rounded-2xl border border-[#BA824A]/30 text-center shadow-xs">
                <span className="text-[10px] text-gray-500 block">CO2 المتجنب</span>
                <strong className="text-base font-black text-[#4C956C] font-mono">{selectedCert.co2AvoidedKg?.toLocaleString()} كغ</strong>
              </div>

              <div className="p-3 bg-white/80 rounded-2xl border border-[#BA824A]/30 text-center shadow-xs">
                <span className="text-[10px] text-gray-500 block">الطاقة المحفوظة</span>
                <strong className="text-base font-black text-[#BA824A] font-mono">{selectedCert.energySavedKwh?.toLocaleString()} kWh</strong>
              </div>

              <div className="p-3 bg-white/80 rounded-2xl border border-[#BA824A]/30 text-center shadow-xs">
                <span className="text-[10px] text-gray-500 block">المياه المحفوظة</span>
                <strong className="text-base font-black text-blue-600 font-mono">{selectedCert.waterSavedLiters?.toLocaleString()} لتر</strong>
              </div>
            </div>
          </div>

          {/* Certificate Footer with QR & Seal */}
          <div className="pt-6 border-t-2 border-[#BA824A]/30 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs">
            
            {/* QR Code */}
            <div className="flex items-center gap-3">
              {qrDataUrl && (
                <img src={qrDataUrl} alt="QR Verification" className="w-20 h-20 border border-[#BA824A]/30 rounded-xl bg-white p-1" />
              )}
              <div className="text-[10px] text-gray-500 text-right space-y-0.5">
                <div className="font-bold text-[#173F35]">رمز التحقق الإلكتروني المشفر</div>
                <div>امسح الرمز بواسطة الهاتف للتحقق الفوري من صحة هذه الشهادة</div>
                <div className="font-mono text-gray-400">{selectedCert.certificateNumber}</div>
              </div>
            </div>

            {/* Official Platform Seal & Signature */}
            <div className="text-center sm:text-left space-y-1">
              <div className="text-[11px] font-bold text-gray-600">بسكرة في: {selectedCert.issueDate}</div>
              <div className="w-24 h-12 border-b border-gray-400 mx-auto sm:ml-auto flex items-center justify-center font-serif italic text-gray-400 text-sm">
                Khashaba Admin
              </div>
              <div className="text-[10px] font-bold text-[#173F35]">إدارة منصة خشبة الخضراء</div>
            </div>

          </div>

          {/* Legal Clarification Disclaimer */}
          <div className="p-3 bg-black/5 rounded-xl text-[10px] text-gray-500 text-center leading-relaxed">
            {selectedCert.legalDisclaimer}
          </div>

        </div>
      )}

    </div>
  );
}
