import React, { useState } from 'react';
import {
  Scale, Shield, FileText, CheckCircle2, AlertTriangle,
  Building2, CreditCard, Lock, BookOpen
} from 'lucide-react';
import { useLang } from '../context/LangContext';

export default function LegalPages() {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState('terms');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs leading-relaxed">
      
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-6">
        <div className="flex items-center gap-2">
          <Scale className="w-6 h-6 text-[#BA824A]" />
          <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
            الامتثال القانوني والتشريعات الجزائرية النافذة
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
          تم تصميم منصة «خشبة» وفق الأطر القانونية والتنظيمية الصارمة للجمهورية الجزائرية الديمقراطية الشعبية
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-3">
        {[
          { id: 'terms', label: 'شروط الاستخدام العامة', law: 'القانون 18-05' },
          { id: 'sale', label: 'الشروط العامة للبيع والضمان', law: 'القانون 09-03' },
          { id: 'privacy', label: 'حماية المعطيات الشخصية', law: 'القانون 18-07 / 25-11' },
          { id: 'waste_policy', label: 'قبول وفرز المخلفات والعزل', law: 'القانون 01-19 / 25-02' },
          { id: 'payment_policy', label: 'سياسة الدفع الإلكتروني', law: 'نظام بنك الجزائر 25-02' },
          { id: 'mentions', label: 'البيانات القانونية للمؤسسة', law: 'Mentions Légales' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-[#173F35] text-white dark:bg-[#4C956C] shadow-sm'
                : 'bg-white dark:bg-[#252D2A] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[10px] opacity-75 font-mono">({tab.law})</span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <div className="bg-white dark:bg-[#252D2A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6 text-gray-700 dark:text-gray-300">
        
        {/* 1. TERMS OF USE */}
        {activeTab === 'terms' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              شروط الاستخدام العامة — الامتثال للقانون رقم 18-05 المتعلق بالتجارة الإلكترونية
            </h2>
            <p>
              تخضع هذه المنصة لأحكام القانون رقم 18-05 المؤرخ في 10 مايو 2018 المتعلق بالتجارة الإلكترونية. يُسمح لجميع الزوار بتصفح المحتوى والمنتجات المتاحة للعموم دون إلزامية التسجيل، بينما يُلزم كل متعامل (مورد، مصنع، بائع، مشترٍ، ناقل) بإنشاء حساب والتحقق من بريده الإلكتروني لتنفيذ المعاملات.
            </p>
            <h3 className="font-bold text-sm text-[#BA824A]">الالتزامات والمسؤوليات:</h3>
            <ul className="list-disc list-inside space-y-1.5 pr-2">
              <li>يتحمل كل مورد كامل المسؤولية عن دقة البيانات المصرح بها بخصوص نوع المخلفات ونظافتها ونسبة رطوبتها.</li>
              <li>يُحظر عرض أي منتجات أو مخلفات غير مصرح بها أو من مصادر مجهولة أو تخالف القوانين البيئية.</li>
              <li>جميع المعاملات المالية مسجلة في سجل تدقيق إلكتروني مشفر لضمان سلامة الإثبات التجاري.</li>
            </ul>
          </div>
        )}

        {/* 2. GENERAL CONDITIONS OF SALE */}
        {activeTab === 'sale' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              الشروط العامة للبيع والضمان — الامتثال للقانون رقم 09-03 لحماية المستهلك
            </h2>
            <p>
              تطابق جميع منتجات الألواح المركبة والوحدات المسبقة الصنع المعايير التقنية ومواصفات المعهد الجزائري للتقييس IANOR والمركز الوطني للدراسات والأبحاث المتكاملة للبناء CNERIB.
            </p>
            <h3 className="font-bold text-sm text-[#BA824A]">الأسعار والضمان:</h3>
            <ul className="list-disc list-inside space-y-1.5 pr-2">
              <li>جميع الأسعار معلنة بالدينار الجزائري (DZD) شاملة لجميع الرسوم والضرائب (TVA 19%).</li>
              <li>تستفيد ألواح EcoBoard 18mm و 22mm من ضمان مصنعي لمدة خمس (05) سنوات ضد عيوب التفكك والتقشر عند التركيب المطابق لدفتر الإرشادات.</li>
              <li>تخضع الوحدات المسبقة الصنع لضمان هيكلي لمدة ثلاث (03) سنوات مع فحص دوري عند الطلب.</li>
            </ul>
          </div>
        )}

        {/* 3. PRIVACY POLICY */}
        {activeTab === 'privacy' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              سياسة حماية المعطيات الشخصية — الامتثال للقانون رقم 18-07 والمعدل بالقانون 25-11 لسنة 2025
            </h2>
            <p>
              تلتزم مؤسسة «خشبة» بالمعالجة العادلة والمشروعة للبيانات ذات الطابع الشخصي تحت إشراف <strong>السلطة الوطنية لحماية المعطيات ذات الطابع الشخصي (ANPDP)</strong>.
            </p>
            <h3 className="font-bold text-sm text-[#BA824A]">حقوق المستخدم:</h3>
            <ul className="list-disc list-inside space-y-1.5 pr-2">
              <li><strong>حق الولوج والاطلاع:</strong> يحق لكل مستخدم الاطلاع على بياناته الشخصية المسجلة وتاريخ نشاطه.</li>
              <li><strong>حق التصحيح والتحيين:</strong> يمكن تصحيح البيانات عبر لوحة التحكم أو بمراسلة مسؤول حماية البيانات.</li>
              <li><strong>حق الحذف:</strong> يمكن طلب حذف الحساب نهائياً وفق الشروط النظامية التي لا تتعارض مع واجبات الاحتفاظ بالسجلات المحاسبية والجبائية.</li>
              <li><strong>حظر النقل إلى الخارج:</strong> يتم تخزين واستضافة جميع قواعد البيانات داخل التراب الوطني الجزائري ولا يتم نقل أي معطيات شخصية إلى سحابات أجنبية غير مرخصة.</li>
            </ul>
          </div>
        )}

        {/* 4. WASTE ACCEPTANCE POLICY */}
        {activeTab === 'waste_policy' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              سياسة قبول وفرز المخلفات الخشبية — الامتثال للقانون 01-19 والمعدل بالقانون 25-02
            </h2>
            <p>
              وفقاً للقانون رقم 01-19 المتعلق بتسيير النفايات ومراقبتها وإزالتها وتعديلاته لسنة 2025، تتبع المنصة معايير صارمة لتصنيف المخلفات:
            </p>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-300 dark:border-amber-800 space-y-2 text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>منطقة العزل والمراقبة البيئية (Quarantine Zone):</span>
              </div>
              <p>
                يُمنع منعاً باتاً خلط الأخشاب المعالجة بزرنيخات النحاس والكرومات (CCA) أو المطلية بدهانات الرصاص أو الألواح الملوثة بمواد كيميائية سامة مع النشارة النظيفة. يتم توجيه هذه المخلفات إلى مسار حرق متحكم فيه مرخص أو معالجة خاصة تمنع تلوث خطوط كبس الألواح.
              </p>
            </div>
            <h3 className="font-bold text-sm text-[#4C956C]">المخلفات المقبولة للتثمين العادي:</h3>
            <ul className="list-disc list-inside space-y-1 pr-2">
              <li>نشارة خشب الصنوبر السويدي والصنوبر الحلبي الخالية من الغراء والمسامير.</li>
              <li>قصاصات الأخشاب الصلبة الطبيعية (الزان، البلوط، الماهوجني).</li>
              <li>الطبالي والصناديق الخشبية القياسية السليمة أو القابلة للتفكيك الميكانيكي.</li>
            </ul>
          </div>
        )}

        {/* 5. PAYMENT POLICY */}
        {activeTab === 'payment_policy' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              سياسة الدفع الإلكتروني والأمن المالي — الامتثال لنظام بنك الجزائر رقم 25-02
            </h2>
            <p>
              تخضع جميع عمليات الدفع المالي للمنظومة الوطنية للدفع الإلكتروني بإشراف <strong>GIE Monétique</strong> والمشغل التقني <strong>SATIM</strong> وبريد الجزائر.
            </p>
            <ul className="list-disc list-inside space-y-1.5 pr-2">
              <li>المنصة لا تخزن إطلاقاً أرقام البطاقات البنكية أو رموز CVV على خوادمها الخاصة.</li>
              <li>يتم تأكيد المعاملة المالية بواسطة صفحات الدفع المشفرة للمزود المعتمد ورموز OTP.</li>
              <li>الدينار الجزائري (DZD) هو العملة القانونية الحصرية لجميع المعاملات التجارية داخل التراب الوطني.</li>
            </ul>
          </div>
        )}

        {/* 6. MENTIONS LÉGALES */}
        {activeTab === 'mentions' && (
          <div className="space-y-4">
            <h2 className="text-base font-black text-[#173F35] dark:text-[#F5F1E8]">
              البيانات القانونية للمؤسسة الناشئة (Mentions Légales)
            </h2>
            <div className="p-4 bg-gray-50 dark:bg-[#1a211e] rounded-2xl border border-gray-200 dark:border-gray-700 space-y-2 text-xs font-mono">
              <div><strong>الاسم التجاري:</strong> SARL KHASHABA GREEN TECH | مؤسسة خشبة</div>
              <div><strong>الشكل القانوني:</strong> شركة ذات مسؤولية محدودة (SARL) برأسمال 10,000,000 دج</div>
              <div><strong>السجل التجاري (RC):</strong> 07/00-1289345B21 (المركز الوطني للسجل التجاري - بسكرة)</div>
              <div><strong>رقم التعريف الجبائي (NIF):</strong> 002107012345678</div>
              <div><strong>رقم التعريف الإحصائي (NIS):</strong> 002107012345001</div>
              <div><strong>رقم المادة الضريبية (Art):</strong> 07010023456</div>
              <div><strong>المقر الاجتماعي:</strong> المنطقة الصناعية، طولقة، ولاية بسكرة، الجزائر</div>
              <div><strong>البريد الإلكتروني الرسمي:</strong> contact@khashaba.dz / legal@khashaba.dz</div>
              <div><strong>رقم الهاتف المعتمد:</strong> +213 (0) 33 55 66 77</div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
