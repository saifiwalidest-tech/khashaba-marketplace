import React, { useState, useEffect, useRef } from 'react';
import {
  Layers, Shield, Home, ArrowLeft, Truck, Award, Trees,
  CheckCircle2, ChevronRight, BarChart3, Factory, FileCheck,
  MapPin, ShieldCheck, FlaskConical, Building2
} from 'lucide-react';
import InteractiveMap from '../components/InteractiveMap';
import { useLang } from '../context/LangContext';
import { useAuth } from '../context/AuthContext';
import { NumberTicker } from '../components/magicui/NumberTicker';
import { BorderBeam } from '../components/magicui/BorderBeam';
import { ShimmerButton } from '../components/magicui/ShimmerButton';
import { MagicCard } from '../components/magicui/MagicCard';
import { Marquee } from '../components/magicui/Marquee';
import { BlurFade } from '../components/magicui/BlurFade';
import { AnimatedShinyText } from '../components/magicui/AnimatedShinyText';
import { DotPattern } from '../components/magicui/DotPattern';
import { AnimatedCircularProgressBar } from '../components/magicui/AnimatedCircularProgressBar';
import { AnimatedBeam } from '../components/magicui/AnimatedBeam';

export default function HomePage({ setActiveTab }) {
  const { isRtl } = useLang();
  useAuth();

  const [metrics, setMetrics] = useState({
    totalWasteRecoveredKg: 845200,
    co2AvoidedTons: 1521.36,
    activeSuppliersCount: 48,
    productsManufacturedCount: 1620,
    collectionsCompletedCount: 382,
    ordersCompletedCount: 740,
    recoveryRatePercent: 91.4
  });

  const [featuredProducts, setFeaturedProducts] = useState([]);

  // Refs for AnimatedBeam circular economy flow
  const beamContainerRef = useRef(null);
  const node1Ref = useRef(null);
  const node2Ref = useRef(null);
  const node3Ref = useRef(null);
  const node4Ref = useRef(null);
  const node5Ref = useRef(null);

  useEffect(() => {
    fetch('/api/impact/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.metrics) setMetrics(data.metrics);
      })
      .catch(console.error);

    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.success) setFeaturedProducts(data.products.slice(0, 3));
      })
      .catch(console.error);
  }, []);

  const services = [
    {
      id: 'waste',
      title: 'سوق مخلفات الخشب',
      desc: 'بورصة رقمية لعرض وشراء النشارة والرقائق والطبالي المفروزة مع تصنيف الجودة ونسبة الرطوبة.',
      icon: Layers,
      color: 'bg-[#BA824A]/10 text-[#BA824A]'
    },
    {
      id: 'products',
      title: 'سوق المنتجات المستدامة',
      desc: 'ألواح الخشب المركب الإيكولوجي EcoBoard، العوازل الطبيعية والأثاث المصنع بأعلى المعايير.',
      icon: Factory,
      color: 'bg-[#4C956C]/10 text-[#4C956C]'
    },
    {
      id: 'configurator',
      title: 'تخصيص وحدات البناء (3D)',
      desc: 'أداة تفاعلية لتصميم الأكشاك والكبائن المسبقة الصنع وحساب الأسعار لحظياً بالدينار الجزائري.',
      icon: Home,
      color: 'bg-[#173F35]/10 text-[#173F35] dark:text-[#4C956C]'
    },
    {
      id: 'logistics',
      title: 'اللوجستيك الأخضر والعكسي',
      desc: 'جدولة رحلات الجمع الميداني، تحسين مسارات الشاحنات، والتوثيق بالأوزان ورمز الاستجابة QR.',
      icon: Truck,
      color: 'bg-amber-500/10 text-amber-600'
    },
    {
      id: 'production',
      title: 'نظام إدارة الإنتاج والجودة',
      desc: 'تتبع المراحل العشر من استلام المخلفات إلى الكبس والتبريد والفحوصات المخبرية المعتمدة.',
      icon: BarChart3,
      color: 'bg-emerald-500/10 text-emerald-600'
    },
    {
      id: 'impact',
      title: 'الشهادات الرقمية للأثر',
      desc: 'إصدار شهادات المساهمة البيئية الرسمية برقم تسلسلي ورمز QR مشفر لحساب مكافئ CO2 المتجنب.',
      icon: Award,
      color: 'bg-[#BA824A]/10 text-[#BA824A]'
    },
    {
      id: 'rfq',
      title: 'صفقات واستدراج عروض B2B',
      desc: 'منظومة الصفقات الخاصة بالشركات والمقاولين لطلب كميات كبيرة وتلقي عروض الأسعار والمقارنة.',
      icon: FileCheck,
      color: 'bg-blue-500/10 text-blue-600'
    },
    {
      id: 'community',
      title: 'مركز المعرفة والروابط الرسمية',
      desc: 'أدلة إرشادية حول الاقتصاد الدائري، وروابط مباشرة للهيئات الحكومية (AND, SATIM, CNRC...).',
      icon: Shield,
      color: 'bg-purple-500/10 text-purple-600'
    }
  ];

  const ecosystemPillars = [
    { code: 'AND', label: 'الوكالة الوطنية للنفايات' },
    { code: 'SATIM / CIB', label: 'منظومة الدفع الإلكتروني الوطني' },
    { code: 'IANOR', label: 'المعهد الجزائري للتقييس' },
    { code: 'CNERIB', label: 'أبحاث البناء المستدام' },
    { code: 'CNRC Sidjilcom', label: 'توثيق السجلات التجارية' },
    { code: 'ANPDP', label: 'حماية المعطيات الشخصية 18-07' },
    { code: 'Biskra Hub', label: 'جامعة محمد خيضر والحاضنة' }
  ];

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:py-24 bg-gradient-to-b from-[#173F35] via-[#1a443a] to-[#173F35] text-white">
        {/* Subtle DotPattern Grid */}
        <DotPattern className="opacity-40 [mask-image:radial-gradient(650px_circle_at_center,white,transparent)]" />

        {/* Background Decorative Rings */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full border-8 border-[#BA824A]" />
          <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full border-4 border-[#4C956C]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Text & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-right">
              
              {/* Pilot Hub Badge with AnimatedShinyText */}
              <BlurFade delay={0.05}>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BA824A]/20 border border-[#BA824A]/40 text-xs font-bold backdrop-blur-xs">
                  <MapPin className="w-3.5 h-3.5 text-[#BA824A]" />
                  <AnimatedShinyText className="text-xs font-bold">
                    القطب الصناعي النموذجي: ولاية بسكرة (طولقة والزيبان)
                  </AnimatedShinyText>
                </div>
              </BlurFade>

              <BlurFade delay={0.12}>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight font-cairo">
                  نحوّل مخلفات الخشب إلى{' '}
                  <span className="bg-linear-to-r from-[#BA824A] via-[#D8A472] to-[#68B087] bg-clip-text text-transparent">
                    فرص اقتصادية
                  </span>{' '}
                  وحلول بناء مستدامة
                </h1>
              </BlurFade>

              <BlurFade delay={0.2}>
                <p className="text-sm sm:text-base text-[#F5F1E8]/85 leading-relaxed font-tajawal max-w-2xl mx-auto lg:mx-0">
                  منصة رقمية متكاملة تربط ورشات النجارة وموردي المخلفات مع مصانع الألواح ووحدات البناء الجاهزة والمقاولين، لتفعيل الاقتصاد الدائري واللوجستيك العكسي في الجزائر.
                </p>
              </BlurFade>

              {/* Action Buttons */}
              <BlurFade delay={0.28}>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-4">
                  <ShimmerButton
                    onClick={() => setActiveTab('products')}
                    background="#BA824A"
                    shimmerColor="#FFFFFF"
                    className="text-[#173F35] font-black text-sm shadow-lg hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    <span>تصفح سوق المنتجات</span>
                    <ArrowLeft className="w-4 h-4" />
                  </ShimmerButton>

                  <button
                    onClick={() => setActiveTab('waste')}
                    className="px-6 py-3.5 bg-[#4C956C] hover:bg-[#68B087] text-white font-bold text-sm rounded-xl transition-all shadow-md hover:-translate-y-0.5"
                  >
                    اعرض مخلفاتك للبيع
                  </button>

                  <button
                    onClick={() => setActiveTab('configurator')}
                    className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition-all"
                  >
                    صمم وحدتك الخاصة (3D)
                  </button>

                  <button
                    onClick={() => setActiveTab('auth')}
                    className="px-5 py-3.5 text-[#BA824A] hover:text-white text-sm font-bold transition-colors"
                  >
                    انضم كشريك موثق ←
                  </button>
                </div>
              </BlurFade>

              {/* Compliance Badges */}
              <BlurFade delay={0.35}>
                <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-white/75 font-mono">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> دفع جزائري CIB & EDAHABIA
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> مطابقة القانون 01-19 و 18-05
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> شهادات مساهمة بيئية بالـ QR
                  </span>
                </div>
              </BlurFade>

            </div>

            {/* Visual Hero Showcase with BorderBeam & Circular Recovery Gauge */}
            <div className="lg:col-span-5 relative">
              <BlurFade delay={0.2} direction="left">
                <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-2xl border border-[#BA824A]/40 bg-[#252D2A]">
                  <img
                    src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800"
                    alt="Khashaba Sustainable Wood Transformation"
                    className="w-full h-80 sm:h-96 object-cover opacity-90 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-6">
                    <div className="flex items-center gap-2 text-[#BA824A] text-xs font-bold uppercase tracking-wider mb-1 font-inter">
                      <Trees className="w-4 h-4" /> Eco-Industrial Innovation
                    </div>
                    <h3 className="text-white text-lg font-bold">
                      من نشارة وبقايا الخشب إلى ألواح بناء وكبائن صحراوية عصرية
                    </h3>
                    <p className="text-white/80 text-xs mt-1">
                      فحص مخبري معتمد للكثافة والمتانة ومقاومة الرطوبة والحريق.
                    </p>
                  </div>
                  <BorderBeam size={110} duration={8} colorFrom="#BA824A" colorTo="#4C956C" borderWidth={2} />
                </div>

                {/* Floating Eco Gauge Badge */}
                <div className="absolute -bottom-6 -right-4 sm:bottom-4 sm:-left-6 bg-white/95 dark:bg-[#252D2A]/95 backdrop-blur-md text-gray-900 dark:text-white p-3 rounded-2xl shadow-xl border border-[#BA824A]/40 flex items-center gap-3">
                  <AnimatedCircularProgressBar
                    value={Math.round(metrics.recoveryRatePercent || 91)}
                    gaugePrimaryColor="#4C956C"
                    gaugeSecondaryColor="rgba(186,130,74,0.2)"
                    className="size-16 text-xs"
                  />
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400">نسبة التثمين الصناعي</div>
                    <div className="text-sm font-black text-[#173F35] dark:text-[#4C956C]">
                      {metrics.recoveryRatePercent}% استرجاع
                    </div>
                    <div className="text-[10px] text-[#BA824A] font-semibold">قطب بسكرة النموذجي</div>
                  </div>
                </div>
              </BlurFade>
            </div>

          </div>
        </div>
      </section>

      {/* 2. REAL-TIME IMPACT METRICS SECTION WITH NUMBER TICKER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="relative bg-white dark:bg-[#252D2A] rounded-2xl shadow-xl border border-[#BA824A]/20 p-6 md:p-8 overflow-hidden">
          <BorderBeam size={90} duration={10} colorFrom="#4C956C" colorTo="#BA824A" />
          <div className="flex flex-col sm:flex-row items-center justify-between pb-6 mb-6 border-b border-gray-100 dark:border-gray-800 gap-4">
            <div>
              <h2 className="text-lg font-black text-[#173F35] dark:text-[#F5F1E8]">
                مؤشرات الأثر البيئي الفعلي للمنظومة
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                بيانات حية مرتبطة بعمليات الاستلام والتصنيع الميدانية المنفذة في ولاية بسكرة وشبكة الشركاء
              </p>
            </div>
            <button
              onClick={() => setActiveTab('impact')}
              className="text-xs font-bold text-[#BA824A] hover:underline flex items-center gap-1"
            >
              <span>عرض لوحة الأثر والشهادات الرقمية</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#4C956C] font-mono">
                <NumberTicker value={metrics.totalWasteRecoveredKg || 845200} />{' '}
                <span className="text-xs font-cairo">كغ</span>
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                {(metrics.totalWasteRecoveredKg / 1000).toFixed(1)} طن خشب مسترجع
              </p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#4C956C] font-mono">
                <NumberTicker value={metrics.co2AvoidedTons || 1521.36} decimalPlaces={2} />{' '}
                <span className="text-xs font-cairo">طن</span>
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                انبعاثات مكافئ CO2 متجنبة
              </p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#BA824A] font-mono">
                <NumberTicker value={metrics.activeSuppliersCount || 48} />
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                ورشة ومورد نشط وموثق
              </p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-gray-100 font-mono">
                <NumberTicker value={metrics.productsManufacturedCount || 1620} />
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                وحدة ومنتج معاد تصنيعه
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* OFFICIAL ALGERIAN ECOSYSTEM MARQUEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white/70 dark:bg-[#252D2A]/70 border border-[#BA824A]/20 py-3 px-4 overflow-hidden">
          <div className="text-center text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-2">
            إطار الامتثال والمعايير المعتمدة في المنظومة الوطنية الجزائرية
          </div>
          <Marquee pauseOnHover className="[--duration:30s]">
            {ecosystemPillars.map((item) => (
              <div
                key={item.code}
                className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#F5F1E8] dark:bg-[#173F35] border border-[#BA824A]/30 text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#4C956C]" />
                <span className="font-mono font-black text-[#BA824A]">{item.code}</span>
                <span className="font-semibold text-[#173F35] dark:text-[#F5F1E8]">{item.label}</span>
              </div>
            ))}
          </Marquee>
        </div>
      </section>

      {/* 3. CORE PLATFORM SERVICES (MAGIC CARDS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <BlurFade>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              خدمات المنظومة المتكاملة
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              تغطي منصة «خشبة» دورة القيمة كاملة من المصدر إلى المنتج النهائي وفق مبادئ الاقتصاد الدائري
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <BlurFade key={srv.id} delay={0.04 * idx}>
                <MagicCard
                  onClick={() => setActiveTab(srv.id)}
                  className="p-6 cursor-pointer h-full"
                >
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${srv.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2 group-hover:text-[#4C956C] transition-colors">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                        {srv.desc}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-[#BA824A]">
                      <span>استكشف الخدمة</span>
                      <ChevronRight className={`w-4 h-4 transition-transform group-hover:${isRtl ? '-translate-x-1' : 'translate-x-1'}`} />
                    </div>
                  </div>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>
      </section>

      {/* 4. CIRCULAR VALUE CYCLE DIAGRAM WITH ANIMATED BEAM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={beamContainerRef}
          className="relative bg-gradient-to-r from-[#173F35] to-[#252D2A] text-white rounded-3xl p-8 sm:p-12 shadow-xl overflow-hidden"
        >
          <DotPattern className="opacity-20" />

          <div className="relative z-10 text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold text-[#BA824A] uppercase tracking-wider">سلسلة القيمة الدائرية</span>
            <h2 className="text-2xl sm:text-3xl font-black">كيف تعمل المنظومة من الورشة إلى البناء؟</h2>
            <p className="text-xs sm:text-sm text-white/70">تتبع مسار الأخشاب خطوة بخطوة لضمان الجودة والشفافية التامة</p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-center">
            
            <div ref={node1Ref} className="p-4 rounded-xl bg-[#173F35]/90 border border-white/15 space-y-2 backdrop-blur-xs">
              <div className="w-10 h-10 rounded-full bg-[#BA824A]/20 text-[#BA824A] flex items-center justify-center mx-auto font-black font-mono">1</div>
              <h4 className="font-bold text-xs">توليد المخلفات</h4>
              <p className="text-[11px] text-white/60">ورشات النجارة ومصانع الأثاث في بسكرة والولايات</p>
            </div>

            <div ref={node2Ref} className="p-4 rounded-xl bg-[#173F35]/90 border border-white/15 space-y-2 backdrop-blur-xs">
              <div className="w-10 h-10 rounded-full bg-[#4C956C]/20 text-[#4C956C] flex items-center justify-center mx-auto font-black font-mono">2</div>
              <h4 className="font-bold text-xs">الجمع والوزن بالـ QR</h4>
              <p className="text-[11px] text-white/60">شاحنات النقل اللوجستي العكسي مع توثيق الأوزان</p>
            </div>

            <div ref={node3Ref} className="p-4 rounded-xl bg-[#173F35]/90 border border-[#BA824A]/50 space-y-2 backdrop-blur-xs shadow-lg">
              <div className="w-10 h-10 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center mx-auto font-black font-mono">3</div>
              <h4 className="font-bold text-xs">الفرز والمعالجة</h4>
              <p className="text-[11px] text-white/60">فصل الشوائب، الطحن، الكبس الحراري عند 180°م</p>
            </div>

            <div ref={node4Ref} className="p-4 rounded-xl bg-[#173F35]/90 border border-white/15 space-y-2 backdrop-blur-xs">
              <div className="w-10 h-10 rounded-full bg-blue-400/20 text-blue-400 flex items-center justify-center mx-auto font-black font-mono">4</div>
              <h4 className="font-bold text-xs">فحص الجودة المخبري</h4>
              <p className="text-[11px] text-white/60">اختبارات الكثافة ومقاومة الحريق والانبعاثات E0</p>
            </div>

            <div ref={node5Ref} className="p-4 rounded-xl bg-[#173F35]/90 border border-white/15 space-y-2 backdrop-blur-xs">
              <div className="w-10 h-10 rounded-full bg-emerald-400/20 text-emerald-400 flex items-center justify-center mx-auto font-black font-mono">5</div>
              <h4 className="font-bold text-xs">المنتج والشهادة</h4>
              <p className="text-[11px] text-white/60">ألواح ووحدات بناء جاهزة مع شهادة مساهمة بيئية</p>
            </div>

          </div>

          {/* Animated Beams connecting the 5 circular economy stages on desktop */}
          <div className="hidden md:block">
            <AnimatedBeam containerRef={beamContainerRef} fromRef={node1Ref} toRef={node2Ref} duration={3} />
            <AnimatedBeam containerRef={beamContainerRef} fromRef={node2Ref} toRef={node3Ref} duration={3} delay={0.6} />
            <AnimatedBeam containerRef={beamContainerRef} fromRef={node3Ref} toRef={node4Ref} duration={3} delay={1.2} />
            <AnimatedBeam containerRef={beamContainerRef} fromRef={node4Ref} toRef={node5Ref} duration={3} delay={1.8} />
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE ECOSYSTEM MAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              خريطة المنظومة وشبكة التثمين في الجزائر
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              استكشف مواقع المعالجة في بسكرة وموردي المخلفات ونقاط التوزيع اللوجستي
            </p>
          </div>
          <button
            onClick={() => setActiveTab('logistics')}
            className="px-4 py-2 bg-[#173F35] dark:bg-[#4C956C] text-white rounded-lg text-xs font-bold"
          >
            طلب جمع مخلفات ميداني
          </button>
        </div>

        <InteractiveMap />
      </section>

      {/* 6. FEATURED SUSTAINABLE PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              منتجات متميزة من الخشب المعاد تثمينه
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              ألواح وكبائن جاهزة مطابقة للمواصفات التقنية ومعتمدة مخبرياً
            </p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-[#BA824A] hover:underline flex items-center gap-1"
          >
            <span>عرض كل المنتجات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((p, idx) => (
            <BlurFade key={p.id} delay={0.08 * idx}>
              <MagicCard className="shadow-md h-full">
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <img src={p.images[0]} alt={p.title} loading="lazy" decoding="async" className="w-full h-48 object-cover" />
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#4C956C] bg-green-50 dark:bg-green-950/30 px-2 py-0.5 rounded-full">
                          {p.categoryName}
                        </span>
                        <span className="font-bold text-[#BA824A]">
                          {p.recycledWoodPercent}% خشب معاد تدويره
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">
                        {p.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {p.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-gray-100 dark:border-gray-800 mt-2 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-gray-400">السعر النظامي</div>
                      <div className="text-base font-black text-[#173F35] dark:text-[#4C956C]">
                        {p.priceDzd.toLocaleString()} دج
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('products')}
                      className="px-4 py-2 bg-[#173F35] hover:bg-[#4C956C] text-white text-xs font-bold rounded-xl transition-colors"
                    >
                      تفاصيل المنتج
                    </button>
                  </div>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* 7. VERIFIED COMMUNITY & OFFICIAL BACKING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F5F1E8] dark:bg-[#1f2824] p-8 sm:p-10 rounded-3xl border border-[#BA824A]/30 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h3 className="text-xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              بيئة أعمال نظامية موثوقة في الجزائر
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              تعتمد المنصة معايير الشفافية الكاملة، ولا تمنح شارات الحسابات الموثقة إلا بعد التحقق من السجل التجاري والبطاقة الجبائية
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-xs">
            <div className="p-4 bg-white dark:bg-[#252D2A] rounded-xl border border-gray-200 dark:border-gray-700 space-y-2">
              <div className="font-bold text-[#173F35] dark:text-[#4C956C] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>ورشة الزيبان للنجارة (بسكرة)</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                «منذ انضمامنا لمنصة خشبة، تخلصنا من عبء تراكم النشارة وخطر الحريق، وأصبحنا نكسب عائداً مالياً ونقاطاً بيئية ونساهم في تثمين الأخشاب.»
              </p>
              <div className="text-[10px] text-gray-400 font-mono">سفيان زراري - مورد معتمد</div>
            </div>

            <div className="p-4 bg-white dark:bg-[#252D2A] rounded-xl border border-gray-200 dark:border-gray-700 space-y-2">
              <div className="font-bold text-[#173F35] dark:text-[#4C956C] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>مؤسسة الساحل للبناء (الجزائر العاصمة)</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                «ألواح EcoBoard وفرت لنا بديلاً محلياً ممتازاً للألواح المستوردة بأسعار تنافسية وشهادة أثر بيئي موثقة استخدمناها في ملفات المشاريع الخضراء.»
              </p>
              <div className="text-[10px] text-gray-400 font-mono">المهندس عمارة - عميل B2B</div>
            </div>

            <div className="p-4 bg-white dark:bg-[#252D2A] rounded-xl border border-gray-200 dark:border-gray-700 space-y-2">
              <div className="font-bold text-[#173F35] dark:text-[#4C956C] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>مخبر تحاليل الجودة والميكانيك</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                «نتائج اختبارات المتانة والانبعاثات E0 تثبت أن ألواح الخشب المسترجع تتطابق مع معايير IANOR للسلامة والاستخدام في الديكور والتأثيث.»
              </p>
              <div className="text-[10px] text-gray-400 font-mono">د. نادية قادري - مراقبة الجودة</div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
