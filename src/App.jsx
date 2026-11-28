import React, { useState, Suspense, lazy } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LangProvider } from './context/LangContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AIModal from './components/AIModal';
import AudioGuidePlayer from './components/AudioGuidePlayer';
import { ScrollProgress } from './components/magicui/ScrollProgress';

// Code-split pages for fast initial load & Core Web Vitals (UI/UX Pro Max Performance)
const HomePage = lazy(() => import('./pages/HomePage'));
const WasteMarketplacePage = lazy(() => import('./pages/WasteMarketplacePage'));
const ProductsMarketplacePage = lazy(() => import('./pages/ProductsMarketplacePage'));
const ConfiguratorPage = lazy(() => import('./pages/ConfiguratorPage'));
const LogisticsPage = lazy(() => import('./pages/LogisticsPage'));
const ProductionERPPage = lazy(() => import('./pages/ProductionERPPage'));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage'));
const ImpactCertificatesPage = lazy(() => import('./pages/ImpactCertificatesPage'));
const B2BRfqPage = lazy(() => import('./pages/B2BRfqPage'));
const GreenRewardsPage = lazy(() => import('./pages/GreenRewardsPage'));
const CommunityHubPage = lazy(() => import('./pages/CommunityHubPage'));
const LegalPages = lazy(() => import('./pages/LegalPages'));
const DashboardRouter = lazy(() => import('./pages/DashboardRouter'));
const AuthPages = lazy(() => import('./pages/AuthPages'));

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center justify-center gap-3 text-sm text-[#173F35] dark:text-[#68B087]">
      <div className="w-10 h-10 rounded-full border-4 border-[#BA824A]/30 border-t-[#4C956C] animate-spin" />
      <span className="font-bold">جاري تحميل القسم...</span>
    </div>
  );
}

function MainApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage setActiveTab={setActiveTab} onOpenAudio={() => setIsAudioOpen(true)} />;
      case 'waste':
        return <WasteMarketplacePage setActiveTab={setActiveTab} />;
      case 'products':
        return <ProductsMarketplacePage setActiveTab={setActiveTab} />;
      case 'configurator':
        return <ConfiguratorPage setActiveTab={setActiveTab} />;
      case 'logistics':
        return <LogisticsPage setActiveTab={setActiveTab} />;
      case 'production':
        return <ProductionERPPage setActiveTab={setActiveTab} />;
      case 'tracking':
        return <OrderTrackingPage setActiveTab={setActiveTab} />;
      case 'impact':
        return <ImpactCertificatesPage setActiveTab={setActiveTab} />;
      case 'rfq':
        return <B2BRfqPage setActiveTab={setActiveTab} />;
      case 'rewards':
        return <GreenRewardsPage setActiveTab={setActiveTab} />;
      case 'community':
        return <CommunityHubPage setActiveTab={setActiveTab} />;
      case 'legal':
        return <LegalPages setActiveTab={setActiveTab} />;
      case 'dashboard':
        return <DashboardRouter setActiveTab={setActiveTab} />;
      case 'auth':
        return <AuthPages setActiveTab={setActiveTab} />;
      default:
        return <HomePage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between transition-colors">
      <ScrollProgress />
      <div>
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onOpenAudio={() => setIsAudioOpen(true)} />
        <main className="animate-in fade-in duration-150">
          <Suspense fallback={<PageLoader />}>
            {renderContent()}
          </Suspense>
        </main>
      </div>

      <Footer setActiveTab={setActiveTab} />
      <CartDrawer setActiveTab={setActiveTab} />
      <AIModal isOpen={isAiOpen} setIsOpen={setIsAiOpen} setActiveTab={setActiveTab} />
      <AudioGuidePlayer isOpen={isAudioOpen} setIsOpen={setIsAudioOpen} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <MainApp />
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </LangProvider>
    </ThemeProvider>
  );
}
