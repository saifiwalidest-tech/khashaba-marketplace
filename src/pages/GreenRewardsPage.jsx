import React, { useState, useEffect } from 'react';
import {
  Award, Sparkles, Gift, CheckCircle2, Trophy, ArrowRight,
  ShieldCheck, Trees, Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function GreenRewardsPage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  const [pointsData, setPointsData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [redeemedVoucher, setRedeemedVoucher] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRewards = () => {
    setLoading(true);
    const token = localStorage.getItem('khashaba_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch('/api/rewards/my-points', { headers })
      .then(res => res.json())
      .then(data => {
        if (data.success) setPointsData(data);
      })
      .catch(console.error);

    fetch('/api/rewards/leaderboard')
      .then(res => res.json())
      .then(data => {
        if (data.success) setLeaderboard(data.leaderboard);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleRedeem = async (rewardId) => {
    if (!isAuthenticated) {
      alert('يرجى تسجيل الدخول لاستبدال النقاط البيئية');
      setActiveTab('auth');
      return;
    }

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/rewards/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rewardId })
      });
      const data = await res.json();
      if (data.success) {
        setRedeemedVoucher(data);
        fetchRewards();
      } else {
        alert(data.message || 'حدث خطأ');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs">
      
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
            برنامج المكافآت والنقاط البيئية (Green Rewards)
          </h1>
          <span className="text-xs bg-[#BA824A]/20 text-[#BA824A] px-2.5 py-0.5 rounded-full font-bold">
            حوافز الاقتصاد الدائري
          </span>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
          اكسب نقاطاً بيئية عند تسليم مخلفات نظيفة ومفروزة أو شراء منتجات مستدامة واستبدلها بخصومات ومزايا حصرية
        </p>
      </div>

      {/* User Tier Status Banner */}
      <div className="bg-gradient-to-r from-[#173F35] via-[#1a443a] to-[#252D2A] text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-right">
          <span className="text-xs font-mono font-bold text-[#BA824A] uppercase">حسابك البيئي</span>
          <h2 className="text-xl sm:text-2xl font-black">
            {isAuthenticated ? user?.name : 'زائر كريم'}
          </h2>
          <div className="flex items-center justify-center md:justify-start gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-[#BA824A] text-[#173F35] font-black">
              {pointsData?.currentTier || 'عضو أخضر'}
            </span>
            <span className="text-white/70">رصيدك الحالي:</span>
            <span className="font-mono font-black text-lg text-amber-300">
              {pointsData?.userPoints || 0} نقطة
            </span>
          </div>
        </div>

        {/* How to earn points */}
        <div className="bg-white/10 p-4 rounded-2xl border border-white/10 max-w-sm text-[11px] space-y-1.5 leading-relaxed">
          <div className="font-bold text-amber-300 flex items-center gap-1.5">
            <Zap className="w-4 h-4" />
            <span>كيف تجمع النقاط البيئية؟</span>
          </div>
          <div>• تسليم كل 1 كغ نشارة نظيفة ومفروزة = <strong>2 نقطة بيئية</strong></div>
          <div>• الالتزام بمواعيد الشاحنات والجمع = <strong>50 نقطة إضافية</strong></div>
          <div>• شراء منتجات ألواح EcoBoard = <strong>10 نقاط لكل 1000 دج</strong></div>
        </div>
      </div>

      {redeemedVoucher && (
        <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-2xl border border-green-300 dark:border-green-800 text-green-900 dark:text-green-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <div>
              <div className="font-bold">{redeemedVoucher.message}</div>
              <div className="text-[11px] font-mono mt-0.5">رمز القسيمة: <strong>{redeemedVoucher.voucherCode}</strong></div>
            </div>
          </div>
          <button onClick={() => setRedeemedVoucher(null)} className="text-xs underline">إغلاق</button>
        </div>
      )}

      {/* Rewards Catalog & Tiers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Rewards Catalog (lg:col-span-8) */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-base font-black text-gray-900 dark:text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#BA824A]" />
            <span>كتالوج المكافآت والمزايا التجارية</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pointsData?.catalog?.map((rew) => (
              <div
                key={rew.id}
                className="p-5 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-[#4C956C]">مكافأة تجارية</span>
                    <span className="font-mono font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-full">
                      {rew.pointsCost} نقطة
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">{rew.title}</h4>
                </div>

                <button
                  onClick={() => handleRedeem(rew.id)}
                  disabled={!isAuthenticated || (pointsData?.userPoints || 0) < rew.pointsCost}
                  className="w-full py-2 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  استبدال المكافأة
                </button>
              </div>
            ))}
          </div>

          {/* Tier levels description */}
          <div className="pt-4 space-y-3">
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300">مستويات العضوية والامتيازات</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {pointsData?.tiers?.map((tr, idx) => (
                <div key={idx} className="p-3.5 bg-gray-50 dark:bg-[#1a211e] rounded-xl border border-gray-200 dark:border-gray-800 space-y-1">
                  <div className="font-bold text-xs text-[#BA824A]">{tr.name}</div>
                  <div className="text-[10px] text-gray-400">ابتداءً من {tr.minPoints} نقطة</div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-1">{tr.perks}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Circular Leaderboard (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#252D2A] p-5 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-gray-900 dark:text-white">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>لوحة شرف رواد الاقتصاد الدائري</span>
          </div>

          <div className="space-y-2">
            {leaderboard.map((ld, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-gray-50 dark:bg-[#1a211e] flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold font-mono text-[11px] ${
                    idx === 0 ? 'bg-amber-400 text-[#173F35]' : (idx === 1 ? 'bg-gray-300 text-gray-800' : 'bg-gray-200 text-gray-600')
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">{ld.name}</div>
                    <div className="text-[10px] text-gray-400">{ld.wilaya} • {ld.tier}</div>
                  </div>
                </div>

                <div className="font-mono font-bold text-xs text-[#4C956C]">
                  {ld.points} ن
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
