import React from 'react';
import { useLang } from '../context/LangContext';

/**
 * Simple, symbolic KHASHABA Logo
 * Message: Tree & Wood Growth Rings evolving inside a Circular Economy loop
 * ("From Tree & Wood Waste to Sustainable Value")
 */
export default function KhashabaLogo({ className = "w-10 h-10", showText = true, showMessage = false, textColor = "" }) {
  const { t } = useLang();

  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Circular Economy Arrow (Outer Loop) */}
          <path
            d="M 50 10 A 40 40 0 1 1 18 26"
            stroke="#4C956C"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 14 14 L 17 28 L 31 25"
            stroke="#4C956C"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Minimalist Wood Ring (Inner Core) */}
          <circle cx="50" cy="52" r="21" stroke="#BA824A" strokeWidth="5.5" />
          {/* Simple Tree / Sprout inside the wood ring */}
          <path
            d="M 50 64 L 50 40"
            stroke="#173F35"
            strokeWidth="5"
            strokeLinecap="round"
            className="dark:stroke-[#F5F1E8]"
          />
          <path
            d="M 50 44 C 42 42 40 33 48 31 C 52 30 53 38 50 44 Z"
            fill="#4C956C"
          />
          <path
            d="M 50 49 C 58 47 60 39 53 37 C 49 36 48 43 50 49 Z"
            fill="#BA824A"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`text-xl sm:text-2xl font-black tracking-tight font-cairo ${textColor || 'text-[#173F35] dark:text-[#F5F1E8]'}`}>
              {t('brandName')}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-[#BA824A]/20 text-[#BA824A]">
              DZ
            </span>
          </div>
          <span className="text-[10px] font-bold text-[#4C956C] dark:text-[#68B087] -mt-0.5 leading-tight">
            {showMessage ? t('tagline') : 'KHASHABA CIRCULAR WOOD'}
          </span>
        </div>
      )}
    </div>
  );
}
