import React, { useState, useEffect, useRef } from 'react';
import {
  Layers, Shield, Home, ArrowLeft, Truck, Award, Trees,
  CheckCircle2, ChevronRight, BarChart3, Factory, FileCheck,
  MapPin, ShieldCheck, Volume2, MessageSquare
} from 'lucide-react';
import InteractiveMap from '../components/InteractiveMap';
import KhashabaLogo from '../components/KhashabaLogo';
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

export default function HomePage({ setActiveTab, onOpenAudio }) {
  const { lang, t, tr, isRtl } = useLang();
  useAuth();

  const [metrics, setMetrics] = useState({
    totalWasteListedKg: 0,
    totalWasteRecoveredKg: 0,
    co2AvoidedTons: 0,
    activeSuppliersCount: 0,
    catalogProductsCount: 0,
    productsManufacturedCount: 0,
    recoveryRatePercent: 0
  });

  const [supplyChain, setSupplyChain] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  const beamContainerRef = useRef(null);
  const nodeRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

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

    fetch('/api/ai/supply-chain')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.stages) setSupplyChain(data.stages);
      })
      .catch(console.error);
  }, []);

  const services = [
    {
      id: 'waste',
      title: t('navWaste'),
      desc: tr(
        'بورصة رقمية لعرض وشراء الأخشاب والنشارة والطبالي مع التواصل المباشر بين البائع والمشتري.',
        'Bourse numérique pour acheter et vendre bois, sciure et palettes avec mise en relation directe.',
        'Digital exchange to buy and sell wood, sawdust, and pallets with direct supplier messaging.',
        'ⴰⴳⴷⵓⵣ ⴰⵎⴹⴰⵏ ⵉ ⵜⵎⴻⵙⵖⵉⵡⵜ ⴷ ⵓⵣⴻⵏⵣⵉ ⵏ ⵓⵙⴰⵖⵓⵔ ⵙ ⵓⵎⵙⴰⵡⴰⴹ ⵓⵙⵔⵉⴷ.'
      ),
      icon: Layers,
      color: 'bg-[#BA824A]/10 text-[#BA824A]'
    },
    {
      id: 'products',
      title: t('navProducts'),
      desc: tr(
        'ألواح الخشب المركب EcoBoard، العوازل الطبيعية والأثاث المصنع وفق معايير الجودة.',
        'Panneaux composites EcoBoard, isolants naturels et mobilier certifiés en laboratoire.',
        'EcoBoard composite panels, natural insulation, and lab-certified sustainable furniture.',
        'ⵉⴼⴻⵍⴼⵓⵍⴻⵏ EcoBoard ⴷ ⵢⵉⴼⴰⵔⵉⵙⴻⵏ ⵉⵎⴻⵣⴳⵉⵢⴻⵏ ⵢⴻⵜⵜⵓⵙⴻⵏⵜⵎⴻⵏ.'
      ),
      icon: Factory,
      color: 'bg-[#4C956C]/10 text-[#4C956C]'
    },
    {
      id: 'configurator',
      title: t('navConfigurator'),
      desc: tr(
        'أداة تفاعلية لتصميم الأكشاك والكبائن المسبقة الصنع وحساب الأسعار لحظياً بالدينار.',
        'Configurateur 3D pour concevoir kiosques et cabines avec tarif instantané en DZD.',
        'Interactive 3D designer for kiosks and cabins with real-time Algerian DZD pricing.',
        'ⴰⵙⴻⵖⵡⴻⵏ 3D ⵉ ⵓⵙⵏⵓⵍⴼⵓ ⵏ ⵢⵉⵅⵅⴰⵎⴻⵏ ⵙ ⵙⵙⵓⵎⴰ ⵙ DZD.'
      ),
      icon: Home,
      color: 'bg-[#173F35]/10 text-[#173F35] dark:text-[#4C956C]'
    },
    {
      id: 'logistics',
      title: t('navLogistics'),
      desc: tr(
        'جدولة رحلات الجمع الميداني، تحسين مسارات الشاحنات، والتوثيق بالأوزان ورمز QR.',
        'Planification de la collecte, optimisation des tournées et preuve de pesée par QR.',
        'Field pickup scheduling, route optimization, and QR-verified weight slips.',
        'ⴰⵙⵎⵓⵏ ⵏ ⵜⵓⵔⵙⵉⵏ, ⴰⵙⵓⴷⴻⵙ ⵏ ⵢⵉⴱⴻⵔⴷⴰⵏ ⴷ ⵓⵙⴻⵏⵜⴻⵎ ⵙ QR.'
      ),
      icon: Truck,
      color: 'bg-amber-500/10 text-amber-600'
    },
    {
      id: 'production',
      title: t('navProduction'),
      desc: tr(
        'تتبع المراحل العشر من استلام الخشب إلى الكبس والتبريد والفحوصات المخبرية.',
        'Suivi des 10 étapes industrielles, du broyage et pressage aux tests de laboratoire.',
        '10-stage manufacturing traceability from milling and pressing to lab testing.',
        'ⴰⴹⴼⴰⵔ ⵏ ⵎⵔⴰⵡ ⵏ ⵜⴰⵍⵍⵉⵢⵉⵏ ⵏ ⵓⵙⵏⵓⵍⴼⵓ ⴷ ⵜⵖⴰⵔⴰ.'
      ),
      icon: BarChart3,
      color: 'bg-emerald-500/10 text-emerald-600'
    },
    {
      id: 'impact',
      title: t('navImpact'),
      desc: tr(
        'إصدار شهادات المساهمة البيئية برقم تسلسلي ورمز QR لحساب مكافئ CO2 المتجنب.',
        'Certificats numériques d\'impact écologique avec QR code et bilan CO2 vérifié.',
        'Digital ecological contribution certificates with QR verification and avoided CO2.',
        'ⵜⵉⵙⴻⵍⴽⵉⵎⵉⵏ ⵜⴰⵡⴻⵏⵏⴰⴹⴰⵏⵉⵏ ⵙ QR Code.'
      ),
      icon: Award,
      color: 'bg-[#BA824A]/10 text-[#BA824A]'
    },
    {
      id: 'rfq',
      title: t('navRfq'),
      desc: tr(
        'منظومة الصفقات الخاصة بالمؤسسات والمقاولين لطلب كميات كبيرة ومقارنة العروض.',
        'Appels d\'offres B2B et demandes de devis pour les entreprises du bâtiment.',
        'B2B Request for Quotations for contractors to compare bids on bulk orders.',
        'ⵉⵎⵀⴰⵡⴰⴹⴻⵏ B2B ⵉ ⵜⵕⵎⵉⵙⵉⵏ ⵏ ⵜⵓⵚⴽⴰ.'
      ),
      icon: FileCheck,
      color: 'bg-blue-500/10 text-blue-600'
    },
    {
      id: 'community',
      title: t('navCommunity'),
      desc: tr(
        'شبكة تواصل مباشرة بين جميع متدخلي سلسلة التوريد وروابط الهيئات الرسمية الجزائرية.',
        'Réseau direct entre acteurs de la filière bois et annuaire des institutions algériennes.',
        'Direct network linking all wood supply-chain actors plus official Algerian resources.',
        'ⴰⵥⴻⵟⵟⴰ ⵏ ⵓⵎⵙⴰⵡⴰⴹ ⵓⵙⵔⵉⴷ ⴳⴰⵔ ⵢⵉⵎⴻⴷⵔⴰⵡⴻⵏ ⵏ ⵓⵙⴰⵖⵓⵔ.'
      ),
      icon: Shield,
      color: 'bg-purple-500/10 text-purple-600'
    }
  ];

  const ecosystemPillars = [
    { code: 'AND', label: tr('الوكالة الوطنية للنفايات', 'Agence Nationale des Déchets', 'National Waste Agency', 'AND') },
    { code: 'SATIM / CIB', label: tr('الدفع الإلكتروني الوطني', 'Paiement électronique national', 'National E-Payment', 'SATIM / CIB') },
    { code: 'IANOR', label: tr('المعهد الجزائري للتقييس', 'Institut de Normalisation', 'Algerian Standards Inst.', 'IANOR') },
    { code: 'CNERIB', label: tr('أبحاث البناء المستدام', 'Recherche Bâtiment', 'Building Research Ctr', 'CNERIB') },
    { code: 'CNRC Sidjilcom', label: tr('توثيق السجلات التجارية', 'Registre du Commerce', 'Trade Register', 'CNRC') },
    { code: 'ANPDP', label: tr('حماية المعطيات الشخصية', 'Protection des données', 'Data Protection', 'ANPDP') }
  ];

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:py-24 bg-gradient-to-b from-[#173F35] via-[#1a443a] to-[#173F35] text-white">
        <DotPattern className="opacity-35 [mask-image:radial-gradient(650px_circle_at_center,white,transparent)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              
              {/* Simple Meaningful Brand Emblem & Message */}
              <BlurFade delay={0.03}>
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-4">
                  <KhashabaLogo className="w-11 h-11" showMessage={true} textColor="text-white" />
                </div>
              </BlurFade>

              <BlurFade delay={0.07}>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BA824A]/20 border border-[#BA824A]/40 text-xs font-bold backdrop-blur-xs">
                  <MapPin className="w-3.5 h-3.5 text-[#BA824A]" />
                  <AnimatedShinyText className="text-xs font-bold">
                    {t('pilotHubBadge')}
                  </AnimatedShinyText>
                </div>
              </BlurFade>

              <BlurFade delay={0.12}>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight font-cairo">
                  {t('heroTitle')}
                </h1>
              </BlurFade>

              <BlurFade delay={0.2}>
                <p className="text-sm sm:text-base text-[#F5F1E8]/85 leading-relaxed font-tajawal max-w-2xl mx-auto lg:mx-0">
                  {t('heroSubtitle')}
                </p>
              </BlurFade>

              {/* Action Buttons + 3-Minute Audio Guide Button */}
              <BlurFade delay={0.28}>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                  <ShimmerButton
                    onClick={() => setActiveTab('products')}
                    background="#BA824A"
                    shimmerColor="#FFFFFF"
                    className="text-[#173F35] font-black text-sm shadow-lg hover:-translate-y-0.5 flex items-center gap-2 min-h-[44px]"
                  >
                    <span>{t('heroBrowseMarket')}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </ShimmerButton>

                  <button
                    onClick={() => setActiveTab('waste')}
                    className="px-5 py-3 min-h-[44px] bg-[#4C956C] hover:bg-[#68B087] text-white font-bold text-sm rounded-xl transition-all shadow-md hover:-translate-y-0.5 cursor-pointer"
                  >
                    {t('heroOfferWaste')}
                  </button>

                  <button
                    onClick={onOpenAudio}
                    className="px-5 py-3 min-h-[44px] bg-white/15 hover:bg-white/25 text-white font-bold text-sm rounded-xl border border-[#BA824A]/60 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#BA824A]" />
                    <span>{t('audioGuideBtn')}</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('configurator')}
                    className="px-5 py-3 min-h-[44px] bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition-all cursor-pointer"
                  >
                    {t('heroCustomUnit')}
                  </button>
                </div>
              </BlurFade>

              <BlurFade delay={0.35}>
                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-white/75 font-mono">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> CIB & EDAHABIA
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> {tr('القانون 01-19 و 18-05', 'Loi 01-19 & 18-05', 'Law 01-19 & 18-05', 'ⴰⵙⴰⴹⵓⴼ 01-19')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4C956C]" /> {tr('شهادات أثر بالـ QR', 'Certificats QR', 'QR Eco-Certs', 'ⵜⵉⵙⴻⵍⴽⵉⵎⵉⵏ QR')}
                  </span>
                </div>
              </BlurFade>

            </div>

            {/* Hero Visual Card */}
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
                      <Trees className="w-4 h-4" /> Circular Wood Value Chain
                    </div>
                    <h3 className="text-white text-lg font-bold">
                      {tr(
                        'من الشجرة وبقايا النجارة إلى ألواح ووحدات بناء مستدامة',
                        'De l\'arbre et des résidus vers des panneaux et modules durables',
                        'From trees and wood residues to sustainable boards & modules',
                        'ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴷ ⵜⵓⵔⵙⵉⵏ ⴰⵔ ⵜⵓⵚⴽⴰ ⵜⴰⵣⴻⴳⵣⴰⵡⵜ'
                      )}
                    </h3>
                  </div>
                  <BorderBeam size={110} duration={8} colorFrom="#BA824A" colorTo="#4C956C" borderWidth={2} />
                </div>

                {/* Live Calculated Completion Rate Gauge */}
                <div className="absolute -bottom-6 -right-4 sm:bottom-4 sm:-left-6 bg-white/95 dark:bg-[#252D2A]/95 backdrop-blur-md text-gray-900 dark:text-white p-3 rounded-2xl shadow-xl border border-[#BA824A]/40 flex items-center gap-3">
                  <AnimatedCircularProgressBar
                    value={Math.round(metrics.recoveryRatePercent || 0)}
                    gaugePrimaryColor="#4C956C"
                    gaugeSecondaryColor="rgba(186,130,74,0.2)"
                    className="size-16 text-xs"
                  />
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                      {tr('نسبة إنجاز طلبات الجمع', 'Taux de collecte réalisée', 'Verified Collection Rate', 'ⴰⴼⵎⵉⴹⵉ ⵏ ⵓⵙⵎⵓⵏ')}
                    </div>
                    <div className="text-sm font-black text-[#173F35] dark:text-[#4C956C]">
                      {metrics.recoveryRatePercent}%
                    </div>
                    <div className="text-[10px] text-[#BA824A] font-semibold">
                      {tr('محسوبة من السجلات الفعلية', 'Calculé depuis la base réelle', 'Live from DB records', 'ⵙⴻⴳ ⵜⵏⴻⴼⴽⵉⵢⵉⵏ ⵜⵉⴷⴻⵜⵜⵉⵏ')}
                    </div>
                  </div>
                </div>
              </BlurFade>
            </div>

          </div>
        </div>
      </section>

      {/* 2. REAL DATABASE-COMPUTED METRICS (NO FABRICATED NUMBERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="relative bg-white dark:bg-[#252D2A] rounded-2xl shadow-xl border border-[#BA824A]/20 p-6 md:p-8 overflow-hidden">
          <BorderBeam size={90} duration={10} colorFrom="#4C956C" colorTo="#BA824A" />
          <div className="flex flex-col sm:flex-row items-center justify-between pb-6 mb-6 border-b border-gray-100 dark:border-gray-800 gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-black text-[#173F35] dark:text-[#F5F1E8]">
                  {tr('مؤشرات السجلات المسجلة في المنصة', 'Indicateurs réels enregistrés', 'Live Platform Record Metrics', 'ⵉⵎⵓⵍⴰ ⵏ ⵜⵏⴻⴼⴽⵉⵢⵉⵏ ⵜⵉⴷⴻⵜⵜⵉⵏ')}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 font-bold">
                  {tr('بيئة عرض تجريبية — محسوبة آلياً دون أرقام وهمية', 'Données démo calculées en direct', 'Demo DB — Dynamically Computed', 'ⵜⴰⵏⴻⴼⴽⵉⵜ ⵜⴰⵔⵎⴰⵏⵜ ⵜⴰⴷⴻⵜⵜⴰⵏⵜ')}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {tr(
                  'تتغير هذه القيم لحظياً عند إضافة أي عرض مخلفات أو تأكيد وزن شحنة أو إتمام أمر إنتاج',
                  'Ces chiffres évoluent automatiquement à chaque ajout de lot, pesée validée ou production.',
                  'Values update automatically whenever a waste lot, verified pickup, or production batch is recorded.',
                  'ⴰⵣⴰⵍⴻⵏ-ⴰⴳⵉ ⵜⵜⴱⴻⴷⴷⵉⵍⴻⵏ ⵙ ⵓⵎⴻⵙⴽⵉⵔ ⵎⵉ ⴰⵔⴰ ⵜⴻⵔⵏⵓⴹ ⴰⵙⵓⵎⴻⵔ ⵏⴻⵖ ⵜⴰⵍⴰⴷⵏⴰ.'
                )}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('impact')}
              className="text-xs font-bold text-[#BA824A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t('navImpact')}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#4C956C] font-mono">
                <NumberTicker value={metrics.totalWasteListedKg} /> <span className="text-xs font-cairo">كغ</span>
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">{t('statsListed')}</p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#4C956C] font-mono">
                <NumberTicker value={metrics.totalWasteRecoveredKg} /> <span className="text-xs font-cairo">كغ</span>
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                {t('statsRecovered')} ({metrics.co2AvoidedTons} t CO2)
              </p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#BA824A] font-mono">
                <NumberTicker value={metrics.activeSuppliersCount} />
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">{t('statsSuppliers')}</p>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-gray-100 font-mono">
                <NumberTicker value={metrics.catalogProductsCount} />
              </div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-300">{t('navProducts')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* OFFICIAL ECOSYSTEM MARQUEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white/70 dark:bg-[#252D2A]/70 border border-[#BA824A]/20 py-3 px-4 overflow-hidden">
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

      {/* 3. CORE PLATFORM SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <BlurFade>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              {tr('خدمات المنظومة المتكاملة', 'Services de la plateforme', 'Integrated Platform Services', 'ⵉⵎⴻⵥⵍⴰ ⵏ ⵜⵖⴻⵔⵖⴻⵔⵜ')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              {tr(
                'كل متدخل في قطاع الخشب يمكنه أن يفيد ويستفيد عبر ربط العرض بالطلب والتصنيع المستدام',
                'Chaque acteur de la filière bois peut contribuer et bénéficier grâce à la mise en relation directe.',
                'Every wood-sector actor can contribute and benefit through direct supply-demand linkage.',
                'ⵢⴰⵍ ⴰⵎⴻⴷⵔⴰⵡ ⴷⴻⴳ ⵓⵙⴰⵖⵓⵔ ⵢⴻⵣⵎⴻⵔ ⴰⴷ ⵢⴻⴼⴽ ⵢⴻⵔⵏⴰ ⴰⴷ ⵢⴻⵙⴼⴰⵢⴷⵉ.'
              )}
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
                      <span>{tr('استكشف الخدمة', 'Explorer', 'Explore', 'ⵙⴻⴼⵇⴻⴷ')}</span>
                      <ChevronRight className={`w-4 h-4 transition-transform group-hover:${isRtl ? '-translate-x-1' : 'translate-x-1'}`} />
                    </div>
                  </div>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>
      </section>

      {/* 4. COMPLETE 7-STAGE WOOD SUPPLY CHAIN (FROM TREE TO FINAL PRODUCT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={beamContainerRef}
          className="relative bg-gradient-to-r from-[#173F35] to-[#252D2A] text-white rounded-3xl p-8 sm:p-10 shadow-xl overflow-hidden space-y-8"
        >
          <DotPattern className="opacity-20" />

          <div className="relative z-10 text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-[#BA824A] uppercase tracking-wider">
              {tr('سلسلة توريد الخشب الكاملة', 'Chaîne complète du bois', 'Full Wood Supply Chain', 'ⴰⵣⵔⴰⵔ ⵏ ⵓⵙⴰⵖⵓⵔ')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black">
              {tr('من الشجرة إلى المنتوج النهائي — ربط كل المتدخلين', 'De l\'arbre au produit final — tous les acteurs connectés', 'From Tree to Final Product — Connecting Every Actor', 'ⵙⴻⴳ ⵓⴷⴷⴰⴳ ⴰⵔ ⵓⴼⴰⵔⵉⵙ ⴰⵏⴻⴳⴳⴰⵔⵓ')}
            </h2>
            <p className="text-xs sm:text-sm text-white/75">
              {tr(
                'مسار دائري يربط الفلاح والمنشرة والنجار والناقل والمصنع والمخبر والمقاول لبيع وشراء الأخشاب ومخلفاتها',
                'Un circuit reliant forestiers, scieries, menuiseries, transporteurs, usines, laboratoires et acheteurs.',
                'A circular loop linking foresters, sawmills, carpenters, transporters, factories, labs, and builders.',
                'ⴰⴱⵔⵉⴷ ⴰⵎⴻⵖⵔⵓⴷ ⵉ ⵢⴻⵙⵙⴰⵡⴰⴹⴻⵏ ⵉⵎⴻⴽⵔⴰⵣⴻⵏ, ⵜⵉⵏⴻⵎⵙⴰⵍ, ⵉⵎⴻⵙⵏⵉⵢⴻⵏ ⴷ ⵢⵉⵎⴻⵙⵖⴰⵢⴻⵏ.'
              )}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 text-center">
            {supplyChain.map((st, idx) => (
              <div
                key={st.code}
                ref={nodeRefs[idx]}
                className="p-3.5 rounded-2xl bg-[#173F35]/90 border border-white/15 space-y-2 backdrop-blur-xs flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="w-8 h-8 rounded-full bg-[#BA824A]/25 text-[#BA824A] flex items-center justify-center mx-auto font-black font-mono text-xs">
                    {st.stage}
                  </div>
                  <h4 className="font-bold text-xs leading-snug">
                    {lang === 'fr' ? st.fr : (lang === 'en' ? st.en : (lang === 'tzm' ? st.tzm : st.ar))}
                  </h4>
                </div>
                <div className="text-[10px] text-white/65 pt-2 border-t border-white/10">
                  {st.outputs[0]}
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('waste')}
              className="px-5 py-2.5 bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] rounded-xl font-black text-xs flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{tr('تواصل مع موردي الأخشاب والمخلفات الآن', 'Contacter les fournisseurs de bois', 'Connect with Wood Suppliers Now', 'ⵎⵙⴰⵡⴰⴹ ⴷ ⵢⵉⵎⵙⵉⵡⴹⴻⵏ ⵏ ⵓⵙⴰⵖⵓⵔ')}</span>
            </button>
          </div>

          <div className="hidden lg:block">
            {supplyChain.length >= 7 && nodeRefs.slice(0, 6).map((refItem, idx) => (
              <AnimatedBeam
                key={idx}
                containerRef={beamContainerRef}
                fromRef={refItem}
                toRef={nodeRefs[idx + 1]}
                duration={3.2}
                delay={idx * 0.45}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE ECOSYSTEM MAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              {tr('خريطة المنظومة وشبكة التثمين في الجزائر', 'Carte de l\'écosystème en Algérie', 'Algeria Circular Ecosystem Map', 'ⵜⴰⴽⴰⵕⴹⴰ ⵏ ⵓⵏⴰⴳⵔⴰⵡ ⴷⴻⴳ ⵍⴻⵣⵣⴰⵢⴻⵔ')}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {tr('مواقع المعالجة في بسكرة وموردو المخلفات ونقاط التوزيع اللوجستي', 'Sites de traitement à Biskra, fournisseurs et hubs logistiques', 'Processing units in Biskra, verified suppliers & logistics hubs', 'ⵉⵎⴻⴹⵇⴰⵏ ⵏ ⵓⵙⵎⵓⴽⴻⵏ ⴷⴻⴳ ⴱⴻⵙⴽⵔⴰ')}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('logistics')}
            className="px-4 py-2 bg-[#173F35] dark:bg-[#4C956C] text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            {tr('طلب جمع مخلفات ميداني', 'Demander une collecte', 'Request Pickup', 'ⵙⵓⵜⴻⵔ ⴰⵙⵎⵓⵏ')}
          </button>
        </div>

        <InteractiveMap />
      </section>

      {/* 6. FEATURED SUSTAINABLE PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              {tr('منتجات من الخشب المعاد تثمينه', 'Produits en bois valorisé', 'Reclaimed Wood Products', 'ⵉⴼⴰⵔⵉⵙⴻⵏ ⵏ ⵓⵙⴰⵖⵓⵔ ⵉⵎⴻⵣⴳⵉ')}
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-[#BA824A] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{tr('عرض كل المنتجات', 'Voir tout', 'View all', 'ⵥⴻⵔ ⴰⴽⴽ')}</span>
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
                          {p.recycledWoodPercent}%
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
                      <div className="text-[10px] text-gray-400">{t('currency')}</div>
                      <div className="text-base font-black text-[#173F35] dark:text-[#4C956C]">
                        {p.priceDzd.toLocaleString()} {t('currency')}
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('products')}
                      className="px-4 py-2 bg-[#173F35] hover:bg-[#4C956C] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      {t('viewDetails')}
                    </button>
                  </div>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

    </div>
  );
}
