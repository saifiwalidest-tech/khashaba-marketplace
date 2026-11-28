import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, X, SkipForward, SkipBack, Headphones, Volume2, VolumeX } from 'lucide-react';
import { useLang } from '../context/LangContext';

// Exact chapter timestamps matching the uploaded MP3 audio file
const AUDIO_CHAPTERS = [
  {
    startSec: 0,
    titleAr: '1. ما هو الاقتصاد الدائري؟',
    titleFr: '1. Qu\'est-ce que l\'économie circulaire ?',
    titleEn: '1. What is the Circular Economy?',
    titleTzm: '1. D acu-tt tdamsa tameɣrudt?',
    textAr: 'يقوم الاقتصاد الدائري على إبقاء الخشب داخل دورة إنتاج متجددة لأطول فترة ممكنة بحيث تصبح مخلفات مرحلة ما مادةً أوليةً ذات قيمة لمرحلة أخرى.'
  },
  {
    startSec: 25,
    titleAr: '2. الفوائد البيئية والاقتصادية',
    titleFr: '2. Bénéfices écologiques et économiques',
    titleEn: '2. Environmental & Economic Benefits',
    titleTzm: '2. Abaɣur awennaḍan d udamsan',
    textAr: 'تثمين مخلفات الخشب يقلل قطع الأشجار ويمنع الحرق العشوائي للنشارة ويخفض كلفة المواد الأولية للمصانع ويخلق دخلاً إضافياً ومناصب شغل خضراء.'
  },
  {
    startSec: 48,
    titleAr: '3. سلسلة التوريد من الشجرة إلى المنتوج',
    titleFr: '3. Chaîne d\'approvisionnement : de l\'arbre au produit',
    titleEn: '3. Supply Chain: From Tree to Final Product',
    titleTzm: '3. Azrar seg uddag ar ufaris',
    textAr: 'من الشجرة وتقليم البساتين والنخيل، مروراً بالمناشر وورشات النجارة ومصانع الأثاث، وصولاً إلى الناقلين والمصانع والمخابر والمقاول والمواطن.'
  },
  {
    startSec: 71,
    titleAr: '4. سوق المخلفات والربط المباشر',
    titleFr: '4. Marché des gisements et mise en relation',
    titleEn: '4. Waste Exchange & Direct Connection',
    titleTzm: '4. Agduz n tursin d umsawaḍ usrid',
    textAr: 'عرض النشارة والرقائق والطبالي مع تحديد الرطوبة والموقع، وعزل الأخشاب المعالجة كيميائياً، مع إمكانية التواصل المباشر مع المورد بنقرة واحدة.'
  },
  {
    startSec: 94,
    titleAr: '5. التصنيع، الجودة وتخصيص الوحدات',
    titleFr: '5. Fabrication, qualité et configurateur 3D',
    titleEn: '5. Manufacturing, Quality & 3D Configurator',
    titleTzm: '5. Asnulfu, taɣara d useɣwen 3D',
    textAr: 'تحويل المخلفات عبر 10 مراحل إلى ألواح مركبة وعوازل وأكشاك صحراوية مع أداة تخصيص ثلاثية الأبعاد وفحوصات مخبرية معتمدة.'
  },
  {
    startSec: 119,
    titleAr: '6. اللوجستيك، التتبع والشهادات البيئية',
    titleFr: '6. Logistique, suivi et certificats d\'impact',
    titleEn: '6. Logistics, Tracking & Eco-Certificates',
    titleTzm: '6. Talujistit, aḍfar d tiselkimin',
    textAr: 'تنسيق شاحنات الجمع وتأكيد التسليم برمز QR، تتبع الطلبات، الدفع الوطني الآمن، وإصدار شهادات مساهمة بيئية موثقة ونقاط مكافآت.'
  }
];

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function AudioGuidePlayer({ isOpen, setIsOpen }) {
  const { lang, t, tr, isRtl } = useLang();
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(143);

  // Determine active chapter based on audio currentTime
  let currentChapterIndex = 0;
  for (let i = AUDIO_CHAPTERS.length - 1; i >= 0; i--) {
    if (currentTime >= AUDIO_CHAPTERS[i].startSec) {
      currentChapterIndex = i;
      break;
    }
  }
  const currentChapter = AUDIO_CHAPTERS[currentChapterIndex];

  const getChapterTitle = (ch) => {
    if (lang === 'fr') return ch.titleFr;
    if (lang === 'en') return ch.titleEn;
    if (lang === 'tzm') return ch.titleTzm;
    return ch.titleAr;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isOpen) {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [isOpen]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const jumpChapter = (idx) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(AUDIO_CHAPTERS.length - 1, idx));
    audio.currentTime = AUDIO_CHAPTERS[clamped].startSec;
    setCurrentTime(AUDIO_CHAPTERS[clamped].startSec);
    if (!isPlaying) {
      audio.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  if (!isOpen) {
    return (
      <audio
        ref={audioRef}
        src="/audio/khashaba-guide.mp3"
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 143)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
      />
    );
  }

  return (
    <div
      role="region"
      aria-label={t('audioGuideTitle')}
      className={`fixed bottom-24 ${isRtl ? 'right-4 sm:right-6' : 'left-4 sm:left-6'} z-50 w-96 max-w-[calc(100vw-2rem)] bg-[#173F35] text-white rounded-3xl shadow-2xl border-2 border-[#BA824A] p-4 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-200`}
    >
      <audio
        ref={audioRef}
        src="/audio/khashaba-guide.mp3"
        preload="auto"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 143)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#BA824A] text-[#173F35] flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black">{tr('الدليل الصوتي لمنصة خشبة', 'Guide Audio Khashaba', 'Khashaba Audio Guide', 'ⴰⵎⴰⵡⴰⵢ ⴰⵎⴻⵙⵍⴰⵢ')}</div>
            <div className="text-[10px] text-[#F5F1E8]/75">
              {tr('الاقتصاد الدائري وعمل المنصة ووظائفها', 'Économie circulaire & plateforme', 'Circular economy & platform', 'ⵜⴰⴷⴰⵎⵙⴰ ⵜⴰⵎⴻⵖⵔⵓⴷⵜ')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label={tr('إغلاق المشغل الصوتي', 'Fermer', 'Close', 'Mdel')}
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Synchronized Chapter & Summary */}
      <div className="bg-black/25 rounded-2xl p-3 space-y-1.5 border border-white/10">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#BA824A]">
          <span>{getChapterTitle(currentChapter)}</span>
          <span className="font-mono">{currentChapterIndex + 1}/{AUDIO_CHAPTERS.length}</span>
        </div>
        <p className="text-xs text-[#F5F1E8]/90 leading-relaxed min-h-[48px]">
          {currentChapter.textAr}
        </p>
      </div>

      {/* Progress Scrubber */}
      <div className="space-y-1">
        <input
          type="range"
          min="0"
          max={Math.floor(duration)}
          value={Math.floor(currentTime)}
          aria-label={tr('شريط التقدم الصوتي', 'Progression audio', 'Audio progress', 'Afeggag')}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (audioRef.current) audioRef.current.currentTime = val;
            setCurrentTime(val);
          }}
          className="w-full accent-[#BA824A] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-white/75">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-between px-4">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-300" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => jumpChapter(currentChapterIndex - 1)}
            aria-label={tr('الفصل السابق', 'Précédent', 'Previous', 'Yezrin')}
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
            aria-label={tr('الفصل التالي', 'Suivant', 'Next', 'D-itteddun')}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="w-9" />
      </div>
    </div>
  );
}
