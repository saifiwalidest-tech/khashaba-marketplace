import React, { useState } from 'react';
import { ShieldCheck, Mail, MapPin, Phone, ExternalLink, Leaf, Award, FileText } from 'lucide-react';
import KhashabaLogo from './KhashabaLogo';
import { useLang } from '../context/LangContext';

export default function Footer({ setActiveTab }) {
  const { t, tr } = useLang();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-[#173F35] text-[#F5F1E8] pt-16 pb-8 border-t border-[#BA824A]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand & Slogans */}
          <div className="lg:col-span-2 space-y-4">
            <KhashabaLogo className="w-12 h-12" showMessage={true} textColor="text-white" />
            
            <p className="text-sm font-semibold text-[#F5F1E8]/90 leading-relaxed max-w-md">
              {tr(
                'منصة رقمية متكاملة تربط سلسلة توريد الخشب من الشجرة إلى المنتوج النهائي لتثمين الأخشاب ومخلفاتها وفق الاقتصاد الدائري في الجزائر، انطلاقاً من ولاية بسكرة.',
                'Plateforme numérique reliant toute la chaîne du bois de l\'arbre au produit final selon l\'économie circulaire en Algérie, à partir de Biskra.',
                'Integrated digital platform connecting the wood supply chain from tree to final product under the circular economy in Algeria, starting from Biskra.',
                'ⵜⴰⵖⴻⵔⵖⴻⵔⵜ ⵜⴰⵎⴹⴰⵏⵜ ⵉ ⵢⴻⵙⵙⴰⵡⴰⴹⴻⵏ ⴰⵣⵔⴰⵔ ⵏ ⵓⵙⴰⵖⵓⵔ ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴰⵔ ⵓⴼⴰⵔⵉⵙ ⴰⵏⴻⴳⴳⴰⵔⵓ ⴷⴻⴳ ⵍⴻⵣⵣⴰⵢⴻⵔ.'
              )}
            </p>

            <div className="space-y-1 text-xs text-[#BA824A] font-inter">
              <p className="font-bold">« Des déchets à la valeur, construisons un avenir durable »</p>
              <p className="text-[#F5F1E8]/70">« From Waste to Value, Building a Sustainable Future »</p>
            </div>

            <div className="flex items-center gap-3 pt-2 text-xs text-[#F5F1E8]/80">
              <MapPin className="w-4 h-4 text-[#4C956C] shrink-0" />
              <span>القطب الصناعي النموذجي، طولقة، ولاية بسكرة، الجزائر</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#F5F1E8]/80">
              <Phone className="w-4 h-4 text-[#4C956C] shrink-0" />
              <span dir="ltr">+213 (0) 33 55 66 77 / +213 (0) 550 12 34 56</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#BA824A] mb-4">
              أقسام المنظومة
            </h4>
            <ul className="space-y-2.5 text-xs text-[#F5F1E8]/80">
              <li>
                <button onClick={() => setActiveTab('waste')} className="hover:text-white transition-colors">
                  سوق مخلفات الخشب
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('products')} className="hover:text-white transition-colors">
                  سوق المنتجات المستدامة
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('configurator')} className="hover:text-white transition-colors">
                  أداة تخصيص وحدات البناء
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('logistics')} className="hover:text-white transition-colors">
                  اللوجستيك الأخضر والعكسي
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('production')} className="hover:text-white transition-colors">
                  إدارة الإنتاج والجودة (المراحل العشر)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tracking')} className="hover:text-white transition-colors">
                  تتبع الشحنات والطلبات
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('impact')} className="hover:text-white transition-colors">
                  لوحة الأثر والشهادات البيئية
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#BA824A] mb-4">
              التشريعات والامتثال
            </h4>
            <ul className="space-y-2.5 text-xs text-[#F5F1E8]/80">
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  قانون التجارة الإلكترونية 18-05
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  حماية البيانات الشخصية 18-07 / 25-11
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  تسيير النفايات 01-19 / 25-02
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  نظام بنك الجزائر لخدمات الدفع 25-02
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  سياسة قبول وفرز المخلفات والعزل
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  الشروط العامة للبيع والضمان
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('legal')} className="hover:text-white transition-colors">
                  البيانات القانونية للمؤسسة
                </button>
              </li>
            </ul>
          </div>

          {/* Official Partners & Newsletter */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#BA824A] mb-4">
              الموارد الرسمية والاشتراك
            </h4>
            
            <p className="text-xs text-[#F5F1E8]/70 mb-3">
              تابع تقارير الاقتصاد الدائري وفرص التثمين الصناعي في الجزائر:
            </p>

            {subscribed ? (
              <div className="p-2.5 rounded-lg bg-[#4C956C]/30 text-[#4C956C] text-xs font-bold border border-[#4C956C]">
                ✓ شكراً لاشتراكك في النشرة الدورية!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="بريدك الإلكتروني المهني..."
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg bg-black/20 border border-white/20 text-white placeholder-white/40 focus:outline-hidden focus:border-[#4C956C]"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-[#4C956C] hover:bg-[#68B087] text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                >
                  اشتراك اختياري
                </button>
              </form>
            )}

            <div className="pt-4 space-y-1.5">
              <button
                onClick={() => setActiveTab('community')}
                className="text-xs text-[#BA824A] hover:underline flex items-center gap-1"
              >
                <span>دليل الهيئات والروابط الرسمية (AND, SATIM...)</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>

        {/* Regulatory Badges */}
        <div className="py-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F5F1E8]/70">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4C956C]" />
            <span>متوافق مع المنظومة الوطنية المعتمدة من GIE Monétique وSATIM</span>
          </div>
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#4C956C]" />
            <span>شهادات المساهمة البيئية صادرة حصرياً بعد التحقق الميداني والوزن الفعلي</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#4C956C]" />
            <span>خاضع للقانون الجزائري ومعايير مخابر IANOR وCNERIB</span>
          </div>
        </div>

        {/* Copyright & Intellectual Property */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F1E8]/80">
          <div className="font-bold">
            © {new Date().getFullYear()} <span className="text-[#BA824A] font-mono">mechounechmansouriaymen</span> —{' '}
            {tr(
              'جميع حقوق الملكية الفكرية محفوظة لمنصة خشبة',
              'Tous droits de propriété intellectuelle réservés',
              'All Intellectual Property Rights Reserved',
              'ⵉⵣⴻⵔⴼⴰⵏ ⵏ ⵜⵉⵍⵉⵜ ⵜⴰⵎⴻⴳⵣⵓⵜ ⵃⴻⵔⵣⴻⵏ'
            )}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('legal')} className="hover:text-white">{tr('سياسة الخصوصية', 'Confidentialité', 'Privacy', 'ⵜⴰⵙⴻⵔⵜⵉⵜ ⵏ ⵜⵓⴼⴼⵔⴰ')}</button>
            <span>•</span>
            <button onClick={() => setActiveTab('legal')} className="hover:text-white">{tr('شروط الاستخدام', 'Conditions', 'Terms', 'ⵜⵉⵡⵜⵉⵍⵉⵏ')}</button>
            <span>•</span>
            <button onClick={() => setActiveTab('legal')} className="hover:text-white">ANPDP</button>
          </div>
        </div>

      </div>
    </footer>
  );
}
