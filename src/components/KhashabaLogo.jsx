import React from 'react';

export default function KhashabaLogo({ className = "w-10 h-10", showText = true, textColor = "" }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`relative flex items-center justify-center ${className}`}>
        {/* Custom Circular Economy & Wood Grain Icon based on Arabic letter 'Khaa' خ */}
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          {/* Circular arrow loop (Circular Economy) */}
          <path
            d="M 50,10 A 40,40 0 1,1 15,35"
            stroke="#173F35"
            strokeWidth="7"
            strokeLinecap="round"
            className="dark:stroke-[#4C956C]"
          />
          <path
            d="M 12,24 L 15,36 L 27,34"
            fill="none"
            stroke="#4C956C"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Wood Rings */}
          <circle cx="50" cy="52" r="26" stroke="#BA824A" strokeWidth="4" strokeDasharray="6 4" opacity="0.85" />
          <circle cx="50" cy="52" r="16" stroke="#BA824A" strokeWidth="3" opacity="0.7" />
          
          {/* Stylized Arabic 'Khaa' curvature and tree leaf */}
          <path
            d="M 32,58 Q 50,76 68,58 Q 55,42 42,48"
            stroke="#173F35"
            strokeWidth="6"
            strokeLinecap="round"
            className="dark:stroke-[#F5F1E8]"
          />
          {/* Diacritic dot represented as a vibrant green sprouted leaf */}
          <path
            d="M 50,30 C 47,23 53,19 58,22 C 61,26 57,32 50,30 Z"
            fill="#4C956C"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col text-right">
          <div className="flex items-center gap-1.5">
            <span className={`text-2xl font-black tracking-tight font-cairo ${textColor || 'text-[#173F35] dark:text-[#F5F1E8]'}`}>
              خَـشَـبَـة
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded font-mono font-bold bg-[#BA824A]/20 text-[#BA824A] dark:bg-[#BA824A]/30">
              DZ
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#4C956C] dark:text-[#68B087] -mt-1 font-inter">
            KHASHABA GREEN TECH
          </span>
        </div>
      )}
    </div>
  );
}
