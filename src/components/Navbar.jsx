import React, { useState } from 'react';
import {
  Menu, X, Sun, Moon, Globe, ShoppingBag, User, LogOut,
  Sparkles, ShieldCheck, ChevronDown, Bell, Layers, Truck,
  Cpu, FileCheck, Award, Users, Scale, Volume2
} from 'lucide-react';
import KhashabaLogo from './KhashabaLogo';
import { useAuth } from '../context/AuthContext';
import { useLang, LANGUAGE_LIST } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ activeTab, setActiveTab, onOpenAudio }) {
  const { user, isAuthenticated, logout, activeRole, demoLogin, switchRole } = useAuth();
  const { lang, setLang, t, tr, isRtl } = useLang();
  const { theme, toggleTheme } = useTheme();
  const { totalItemsCount, setIsCartOpen } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: t('navHome') },
    { id: 'waste', label: t('navWaste') },
    { id: 'products', label: t('navProducts') },
    { id: 'configurator', label: t('navConfigurator') },
    { id: 'logistics', label: t('navLogistics') },
    { id: 'production', label: t('navProduction') },
    { id: 'tracking', label: t('navTracking') },
    { id: 'impact', label: t('navImpact') },
    { id: 'rfq', label: t('navRfq') },
    { id: 'rewards', label: t('navRewards') },
    { id: 'community', label: t('navCommunity') },
    { id: 'legal', label: t('navLegal') }
  ];

  const demoAccounts = [
    { role: 'super_admin', label: 'المدير العام (Super Admin)', email: 'admin@khashaba.dz', badge: 'Admin' },
    { role: 'supplier', label: 'مورد مخلفات - بسكرة (ورشة الزيبان)', email: 'supplier.biskra@khashaba.dz', badge: 'Biskra' },
    { role: 'manufacturer', label: 'مصنع الألواح - بسكرة (وحدة النخيل)', email: 'factory@khashaba.dz', badge: 'Factory' },
    { role: 'transporter', label: 'ناقل لوجستي (لوجستيك الصحراء)', email: 'transporter@khashaba.dz', badge: 'Logistics' },
    { role: 'qc', label: 'مخبر مراقبة الجودة (د. قادري)', email: 'qc@khashaba.dz', badge: 'QC Lab' },
    { role: 'business_customer', label: 'مؤسسة مقاولات B2B (شركة الساحل)', email: 'client.b2b@khashaba.dz', badge: 'B2B' },
    { role: 'customer', label: 'عميل فردي (ياسين)', email: 'client@khashaba.dz', badge: 'Client' }
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const handleDemoSwitch = async (email) => {
    await demoLogin(email);
    setDemoMenuOpen(false);
    setActiveTab('dashboard');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#F5F1E8]/90 dark:bg-[#173F35]/95 backdrop-blur-md border-b border-[#BA824A]/20 dark:border-[#4C956C]/30 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div className="cursor-pointer" onClick={() => handleSelectTab('home')}>
            <KhashabaLogo />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 2xl:gap-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleSelectTab(link.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === link.id
                    ? 'bg-[#173F35] text-white dark:bg-[#4C956C] shadow-xs'
                    : 'text-[#252D2A] dark:text-[#F5F1E8] hover:text-[#4C956C] dark:hover:text-[#68B087] hover:bg-[#BA824A]/10'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Action Tools: Lang, Theme, Cart, Demo Roles & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Quick Demo Switcher Button for Evaluation Committee */}
            <div className="relative">
              <button
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#BA824A]/15 text-[#BA824A] dark:bg-[#BA824A]/30 dark:text-[#D8A472] border border-[#BA824A]/30 hover:bg-[#BA824A]/25 transition-all"
                title="التبديل التجريبي السريع بين الحسابات والأدوار"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">تبديل الحساب التجريبي</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {demoMenuOpen && (
                <div className="absolute top-full mt-2 w-72 bg-white dark:bg-[#252D2A] rounded-xl shadow-xl border border-[#BA824A]/20 py-2 z-50">
                  <div className="px-3 py-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                    أدوار العرض التجريبي والتقييم:
                  </div>
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.email}
                      onClick={() => handleDemoSwitch(acc.email)}
                      className="w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F5F1E8] dark:hover:bg-[#173F35] transition-colors"
                    >
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{acc.label}</span>
                      <span className="text-[10px] bg-[#4C956C]/15 text-[#4C956C] px-1.5 py-0.5 rounded font-mono font-bold">
                        {acc.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3-Minute Audio Guide Icon Button */}
            <button
              onClick={onOpenAudio}
              aria-label={t('audioGuideBtn')}
              title={t('audioGuideBtn')}
              className="min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#4C956C]/15 text-[#173F35] dark:text-[#68B087] hover:bg-[#4C956C]/25 border border-[#4C956C]/30 transition-colors cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-[#4C956C]" />
              <span className="hidden lg:inline text-[11px] font-bold font-mono">3:00</span>
            </button>

            {/* Language Selector (AR / FR / EN / TZM) */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                aria-label={tr('تغيير اللغة', 'Changer de langue', 'Change language', 'ⴱⴻⴷⴷⴻⵍ ⵜⵓⵜⵍⴰⵢⵜ')}
                aria-expanded={langMenuOpen}
                className="min-w-[44px] min-h-[44px] px-2 flex items-center justify-center gap-1 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title={tr('تغيير اللغة', 'Changer de langue', 'Change language', 'ⴱⴻⴷⴷⴻⵍ ⵜⵓⵜⵍⴰⵢⵜ')}
              >
                <Globe className="w-5 h-5" />
                <span className="text-[10px] font-mono font-bold uppercase">{lang}</span>
              </button>
              {langMenuOpen && (
                <div className="absolute top-full mt-2 w-36 bg-white dark:bg-[#252D2A] rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-50">
                  {LANGUAGE_LIST.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => { setLang(item.code); setLangMenuOpen(false); }}
                      className={`w-full text-center px-3 py-2 text-xs font-bold flex items-center justify-between hover:bg-[#F5F1E8] dark:hover:bg-[#173F35] ${
                        lang === item.code ? 'text-[#4C956C] bg-green-50 dark:bg-green-900/20' : ''
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] font-mono opacity-60 uppercase">{item.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title="الوضع المظلم / الفاتح"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-gray-700" />}
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="فتح سلة المشتريات"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title="سلة المشتريات"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#BA824A] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {totalItemsCount}
                </span>
              )}
            </button>

            {/* User Dashboard / Auth CTA */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleSelectTab('dashboard')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#173F35] text-white dark:bg-[#4C956C] text-xs font-bold hover:opacity-90 shadow-xs"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user?.name?.split(' ')[0] || t('navDashboard')}</span>
                </button>
                <button
                  onClick={logout}
                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  title={t('logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleSelectTab('auth')}
                className="px-3.5 py-1.5 rounded-lg bg-[#173F35] text-white dark:bg-[#4C956C] text-xs font-bold hover:opacity-90 transition-all shadow-xs"
              >
                {t('navLogin')}
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة الرئيسية'}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#F5F1E8] dark:bg-[#173F35] border-t border-[#BA824A]/20 px-4 pt-2 pb-6 space-y-1 shadow-lg">
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleSelectTab(link.id)}
                className={`text-right px-3 py-2.5 rounded-lg text-xs font-bold ${
                  activeTab === link.id
                    ? 'bg-[#BA824A] text-white'
                    : 'text-gray-800 dark:text-gray-100 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center text-xs">
            <span className="text-[#BA824A] font-bold">القطب التجريبي: بسكرة</span>
            {isAuthenticated ? (
              <button
                onClick={() => handleSelectTab('dashboard')}
                className="font-bold text-[#4C956C] dark:text-[#68B087]"
              >
                لوحة التحكم ({user?.role})
              </button>
            ) : (
              <button
                onClick={() => handleSelectTab('auth')}
                className="font-bold text-[#173F35] dark:text-[#F5F1E8]"
              >
                تسجيل الدخول / فتح حساب
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
