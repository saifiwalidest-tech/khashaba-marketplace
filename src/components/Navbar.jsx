import React from 'react';
import KhashabaLogo from './KhashabaLogo';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#F5F1E8]/90 dark:bg-[#173F35]/95 backdrop-blur-md border-b border-[#BA824A]/20 dark:border-[#4C956C]/30 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <KhashabaLogo />
        </div>
      </div>
    </header>
  );
}
