import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LangProvider } from './context/LangContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AIModal from './components/AIModal';
import { ScrollProgress } from './components/magicui/ScrollProgress';

import HomePage from './pages/HomePage';
import WasteMarketplacePage from './pages/WasteMarketplacePage';
import ProductsMarketplacePage from './pages/ProductsMarketplacePage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import LogisticsPage from './pages/LogisticsPage';
import ProductionERPPage from './pages/ProductionERPPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import ImpactCertificatesPage from './pages/ImpactCertificatesPage';
import B2BRfqPage from './pages/B2BRfqPage';
import GreenRewardsPage from './pages/GreenRewardsPage';
import CommunityHubPage from './pages/CommunityHubPage';
import LegalPages from './pages/LegalPages';
import DashboardRouter from './pages/DashboardRouter';
import AuthPages from './pages/AuthPages';

function MainApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [isAiOpen, setIsAiOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage setActiveTab={setActiveTab} />;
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
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="animate-in fade-in duration-150">
          {renderContent()}
        </main>
      </div>

      <Footer setActiveTab={setActiveTab} />
      <CartDrawer setActiveTab={setActiveTab} />
      <AIModal isOpen={isAiOpen} setIsOpen={setIsAiOpen} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AuthProvider>
          <CartProvider>
            <MainApp />
          </CartProvider>
        </AuthProvider>
      </LangProvider>
    </ThemeProvider>
  );
}
