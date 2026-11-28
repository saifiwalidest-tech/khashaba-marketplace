import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, X, SkipForward, SkipBack, Headphones } from 'lucide-react';
import { useLang } from '../context/LangContext';

const TOTAL_DURATION_SEC = 180; // 3 minutes exact

const AUDIO_CHAPTERS = [
  {
    startSec: 0,
    titleAr: '1. ما هو الاقتصاد الدائري؟',
    titleFr: '1. Qu\'est-ce que l\'économie circulaire ?',
    titleEn: '1. What is the Circular Economy?',
    titleTzm: '1. D acu-tt tdamsa tameɣrudt?',
    textAr: 'مرحباً بكم في الدليل الصوتي لمنصة خشبة. يقوم الاقتصاد الدائري على مبدأ بسيط وعميق: بدلاً من استخراج الخشب ثم تصنيعه ثم رميه وحرقه عند انتهاء استعماله، نُبقي المادة داخل دورة إنتاج متجددة لأطول فترة ممكنة بحيث تصبح مخلفات مرحلة ما مادةً أوليةً ذات قيمة لمرحلة أخرى.',
    textFr: 'Bienvenue dans le guide audio de Khashaba. L\'économie circulaire remplace le modèle linéaire par une boucle régénérative : chaque résidu de bois devient une matière première de valeur.',
    textEn: 'Welcome to the Khashaba audio guide. The circular economy replaces the linear take-make-waste model with a regenerative loop where every wood residue becomes a valuable raw material.',
    textTzm: 'Ansuf ɣer umaway ameslay n Xacaba. Tadamsa tameɣrudt tessawal-d belli tursin n usaɣur ur ttwanḍayent ara, ttuɣalent d tanga tamezwarut.'
  },
  {
    startSec: 30,
    titleAr: '2. الفوائد البيئية والاقتصادية',
    titleFr: '2. Bénéfices écologiques et économiques',
    titleEn: '2. Environmental & Economic Benefits',
    titleTzm: '2. Abaɣur awennaḍan d udamsan',
    textAr: 'تثمين مخلفات الخشب يحقق فائدتين متلازمتين: بيئياً يقلل قطع الأشجار ويمنع الحرق العشوائي للنشارة في الورشات ويخفض انبعاثات ثاني أكسيد الكربون، واقتصادياً يخفض كلفة المواد الأولية للمصانع ويخلق دخلاً إضافياً للنجارين ومناصب شغل خضراء للشباب.',
    textFr: 'Valoriser le bois réduit la déforestation, évite l\'incinération sauvage, diminue le CO2 et crée de nouveaux revenus pour les menuiseries et les industriels.',
    textEn: 'Recovering wood waste protects forests, prevents open burning, lowers CO2 emissions, and creates extra revenue for carpentry workshops while reducing industrial raw material costs.',
    textTzm: 'Asmuṭṭen n tursin n usaɣur yeḥrez tiẓegwa, yessenqes CO2, yerna yesnernay tadamsa i tnemmsal n tnejjaṛt.'
  },
  {
    startSec: 60,
    titleAr: '3. سلسلة التوريد من الشجرة إلى المنتوج',
    titleFr: '3. Chaîne d\'approvisionnement : de l\'arbre au produit',
    titleEn: '3. Supply Chain: From Tree to Final Product',
    titleTzm: '3. Azrar seg uddag ar ufaris',
    textAr: 'صُممت منصة خشبة لتشمل سلسلة التوريد كاملة: بدءاً من الشجرة وتقليم البساتين والنخيل، مروراً بالمناشر وورشات النجارة ومصانع الأثاث، وصولاً إلى الناقلين والمصانع التحويلية والمخابر، حتى يصل المنتوج النهائي إلى المقاول والمواطن ثم يعاد تدويره مجدداً.',
    textFr: 'Khashaba couvre toute la chaîne : de l\'arbre et de l\'élagage agricole aux scieries, menuiseries, transporteurs, usines de panneaux et constructeurs.',
    textEn: 'Khashaba covers the complete wood chain: from trees and orchard pruning to sawmills, workshops, logistics fleets, factories, labs, and sustainable builders.',
    textTzm: 'Xacaba tessawaḍ azrar s lekmal-is: seg uddag d tnezzarin ar tnemmsal, imesniyen, iseqdacen d yimseɣayen.'
  },
  {
    startSec: 90,
    titleAr: '4. سوق المخلفات والربط المباشر',
    titleFr: '4. Marché des gisements et mise en relation',
    titleEn: '4. Waste Exchange & Direct Connection',
    titleTzm: '4. Agduz n tursin d umsawaḍ usrid',
    textAr: 'في سوق المخلفات، يعرض كل متدخل ما لديه من نشارة أو رقائق أو طبالي، مع تحديد الرطوبة والموقع الجغرافي، بينما تُعزل الأخشاب المطلية أو المعالجة كيميائياً لحماية الصحة العامة. ويمكن لأي مشتري التواصل مباشرة مع المورد بنقرة واحدة لإتمام الاتفاق.',
    textFr: 'Sur la bourse des résidus, chaque acteur publie ses lots avec taux d\'humidité et localisation, tout en isolant les bois traités. Un bouton de contact direct relie vendeurs et acheteurs.',
    textEn: 'On the waste exchange, suppliers list sawdust, chips, and pallets with moisture and location details, isolating chemically treated wood. One-click direct messaging connects buyers and sellers.',
    textTzm: 'Deg ugduz n tursin, yal amsiweḍ yessumur-d ayen yesɛa, yerna yezmer umesɣay ad yemsawaḍ srid yid-s.'
  },
  {
    startSec: 120,
    titleAr: '5. التصنيع، الجودة وتخصيص الوحدات',
    titleFr: '5. Fabrication, qualité et configurateur 3D',
    titleEn: '5. Manufacturing, Quality & 3D Configurator',
    titleTzm: '5. Asnulfu, taɣara d useɣwen 3D',
    textAr: 'تتحول المخلفات المفروزة عبر عشر مراحل إنتاجية دقيقة إلى ألواح مركبة وعوازل طبيعية وأكشاك صحراوية. وتوفر المنصة أداة تخصيص ثلاثية الأبعاد لحساب سعر وحدتك بالدينار الجزائري، مع فحوصات مخبرية معتمدة للكثافة والمتانة وانعدام الانبعاثات الضارة.',
    textFr: 'Les résidus triés passent par dix étapes industrielles pour devenir des panneaux EcoBoard et modules préfabriqués, configurables en 3D avec contrôle qualité en laboratoire.',
    textEn: 'Sorted wood flows through ten manufacturing stages into EcoBoard panels and modular units, customizable in 3D with real-time pricing and accredited lab quality tests.',
    textTzm: 'Tursin tteddunt-d deg mraw n talliyin i usnulfu n yifelfulen EcoBoard d yixxamen s 3D d usefqed n tɣara.'
  },
  {
    startSec: 150,
    titleAr: '6. اللوجستيك، التتبع والشهادات البيئية',
    titleFr: '6. Logistique, suivi et certificats d\'impact',
    titleEn: '6. Logistics, Tracking & Eco-Certificates',
    titleTzm: '6. Talujistit, aḍfar d tiselkimin',
    textAr: 'أخيراً، تنسق المنصة شاحنات الجمع وتؤكد التسليم برمز QR، وتتيح تتبع الطلبات خطوة بخطوة مع خيارات دفع وطنية آمنة، وتمنح شهادات مساهمة بيئية موثقة ونقاط مكافآت لكل متدخل يساهم في بناء مستقبل مستدام. شكراً لاختياركم منصة خشبة.',
    textFr: 'Enfin, Khashaba coordonne la collecte par QR code, le suivi des commandes, le paiement national et délivre des certificats écologiques vérifiables. Merci d\'utiliser Khashaba.',
    textEn: 'Finally, Khashaba coordinates truck pickups with QR handover proof, full order tracking, local payments, and verifiable eco-certificates with green rewards. Thank you for choosing Khashaba.',
    textTzm: 'Deg taggara, Xacaba tessudus imesniyen s QR, aḍfar n tladnin, d tiselkimin tawennaḍanin. Tanemmirt!'
  }
];

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // ignore audio context restrictions
  }
}

export default function AudioGuidePlayer({ isOpen, setIsOpen }) {
  const { lang, t, tr, isRtl } = useLang();
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const timerRef = useRef(null);
  const lastSpokenChapterRef = useRef(-1);

  const currentChapterIndex = Math.min(
    AUDIO_CHAPTERS.length - 1,
    Math.floor(elapsedSec / 30)
  );
  const currentChapter = AUDIO_CHAPTERS[currentChapterIndex];

  const getChapterText = (ch) => {
    if (lang === 'fr') return ch.textFr;
    if (lang === 'en') return ch.textEn;
    if (lang === 'tzm') return ch.textTzm;
    return ch.textAr;
  };

  const getChapterTitle = (ch) => {
    if (lang === 'fr') return ch.titleFr;
    if (lang === 'en') return ch.titleEn;
    if (lang === 'tzm') return ch.titleTzm;
    return ch.titleAr;
  };

  const speakChapter = (idx) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const ch = AUDIO_CHAPTERS[idx];
      if (!ch) return;
      const utter = new SpeechSynthesisUtterance(getChapterText(ch));
      utter.lang = lang === 'fr' ? 'fr-FR' : (lang === 'en' ? 'en-US' : 'ar-DZ');
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // fallback silently to timed visual captions
    }
  };

  // Trigger speech whenever chapter changes while playing
  useEffect(() => {
    if (isOpen && isPlaying && lastSpokenChapterRef.current !== currentChapterIndex) {
      lastSpokenChapterRef.current = currentChapterIndex;
      speakChapter(currentChapterIndex);
    }
  }, [isOpen, isPlaying, currentChapterIndex, lang]);

  // 1-second timer for exact 3:00 (180s) playback
  useEffect(() => {
    if (isOpen && isPlaying) {
      timerRef.current = setInterval(() => {
        setElapsedSec(prev => {
          if (prev + 1 >= TOTAL_DURATION_SEC) {
            setIsPlaying(false);
            lastSpokenChapterRef.current = -1;
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isOpen, isPlaying]);

  // Auto-start when opened
  useEffect(() => {
    if (isOpen) {
      playSoftChime();
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      lastSpokenChapterRef.current = -1;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
  }, [isOpen]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } else {
      lastSpokenChapterRef.current = -1;
      setIsPlaying(true);
    }
  };

  const jumpChapter = (idx) => {
    const clamped = Math.max(0, Math.min(AUDIO_CHAPTERS.length - 1, idx));
    lastSpokenChapterRef.current = -1;
    setElapsedSec(clamped * 30);
    if (!isPlaying) setIsPlaying(true);
  };

  if (!isOpen) return null;

  const progressPct = (elapsedSec / TOTAL_DURATION_SEC) * 100;

  return (
    <div
      role="region"
      aria-label={t('audioGuideTitle')}
      className={`fixed bottom-24 ${isRtl ? 'right-4 sm:right-6' : 'left-4 sm:left-6'} z-50 w-96 max-w-[calc(100vw-2rem)] bg-[#173F35] text-white rounded-3xl shadow-2xl border-2 border-[#BA824A] p-4 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-200`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#BA824A] text-[#173F35] flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black">{t('audioGuideTitle')}</div>
            <div className="text-[10px] text-[#F5F1E8]/75">
              {tr('الاقتصاد الدائري وعمل منصة خشبة', 'Économie circulaire & plateforme', 'Circular economy & platform guide', 'Tadamsa tameɣrudt & Xacaba')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label={tr('إغلاق المشغل الصوتي', 'Fermer le lecteur audio', 'Close audio player', 'Mdel ameslay')}
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chapter Title & Synchronized Script */}
      <div className="bg-black/25 rounded-2xl p-3 space-y-1.5 border border-white/10">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#BA824A]">
          <span>{getChapterTitle(currentChapter)}</span>
          <span className="font-mono">{currentChapterIndex + 1}/{AUDIO_CHAPTERS.length}</span>
        </div>
        <p className="text-xs text-[#F5F1E8]/90 leading-relaxed min-h-[54px]">
          {getChapterText(currentChapter)}
        </p>
      </div>

      {/* Progress Scrubber */}
      <div className="space-y-1">
        <input
          type="range"
          min="0"
          max={TOTAL_DURATION_SEC}
          value={elapsedSec}
          aria-label={tr('شريط التقدم الصوتي', 'Barre de progression audio', 'Audio progress bar', 'Afeggag n tɣuri')}
          onChange={(e) => {
            lastSpokenChapterRef.current = -1;
            setElapsedSec(parseInt(e.target.value, 10));
          }}
          className="w-full accent-[#BA824A] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-white/75">
          <span>{formatTime(elapsedSec)}</span>
          <span>03:00</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => jumpChapter(currentChapterIndex - 1)}
          aria-label={tr('الفصل السابق', 'Chapitre précédent', 'Previous chapter', 'Ixf yezrin')}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? tr('إيقاف مؤقت', 'Pause', 'Pause', 'Sbedd') : tr('تشغيل', 'Lire', 'Play', 'Ɣer')}
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-[#BA824A] hover:bg-[#D8A472] text-[#173F35] shadow-lg cursor-pointer"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => jumpChapter(currentChapterIndex + 1)}
          aria-label={tr('الفصل التالي', 'Chapitre suivant', 'Next chapter', 'Ixf d-itteddun')}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
