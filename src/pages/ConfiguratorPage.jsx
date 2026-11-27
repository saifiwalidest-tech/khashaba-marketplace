import React, { useState, useEffect } from 'react';
import {
  Home, Sliders, Calculator, Download, Sparkles, CheckCircle2,
  FileText, ShieldAlert, Layers, Trees, ShieldCheck, Sun, Info
} from 'lucide-react';
import ThreeDViewer from '../components/ThreeDViewer';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function ConfiguratorPage({ setActiveTab }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  // Customization parameters
  const [unitType, setUnitType] = useState('kiosk');
  const [length, setLength] = useState(4.0);
  const [width, setWidth] = useState(3.0);
  const [height, setHeight] = useState(2.8);
  const [panelType, setPanelType] = useState('ecoboard_18');
  const [structureType, setStructureType] = useState('treated_wood');
  const [insulationType, setInsulationType] = useState('wood_fiber');
  const [doorsCount, setDoorsCount] = useState(1);
  const [windowsCount, setWindowsCount] = useState(2);
  const [roofType, setRoofType] = useState('flat');
  const [selectedAddons, setSelectedAddons] = useState(['electricalWiring']);
  const [deliveryWilaya, setDeliveryWilaya] = useState('07 - بسكرة');
  const [includeInstallation, setIncludeInstallation] = useState(true);

  // Calculation Result
  const [calculation, setCalculation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedQuote, setSavedQuote] = useState(null);

  const calculateEstimate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/configurator/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitType,
          length,
          width,
          height,
          panelType,
          structureType,
          insulationType,
          doorsCount,
          windowsCount,
          roofType,
          selectedAddons,
          deliveryWilaya,
          includeInstallation
        })
      });
      const data = await res.json();
      if (data.success) {
        setCalculation(data.calculation);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateEstimate();
  }, [
    unitType, length, width, height, panelType, structureType,
    insulationType, doorsCount, windowsCount, roofType,
    selectedAddons, deliveryWilaya, includeInstallation
  ]);

  const toggleAddon = (key) => {
    setSelectedAddons(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleSaveQuotation = async () => {
    if (!isAuthenticated) {
      alert('يرجى تسجيل الدخول لحفظ عرض السعر الرسمي وتنزيل المستند');
      setActiveTab('auth');
      return;
    }

    try {
      const token = localStorage.getItem('khashaba_token');
      const res = await fetch('/api/configurator/save-quotation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          configuration: {
            unitType, length, width, height, panelType,
            structureType, insulationType, doorsCount,
            windowsCount, roofType, selectedAddons, deliveryWilaya
          },
          calculation
        })
      });
      const data = await res.json();
      if (data.success) {
        setSavedQuote(data.quotation);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrintQuote = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
            أداة تخصيص وحدات البناء الذكية (Smart 3D Configurator)
          </h1>
          <span className="text-xs bg-[#4C956C]/20 text-[#4C956C] px-2.5 py-0.5 rounded-full font-bold">
            تسعير لحظي بدينار DZD
          </span>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
          صمم كشكك التجاري أو كبينتك الصحراوية الإيكولوجية مسبقة الصنع واحسب تكلفتها وأثرها البيئي مباشرة
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 3D Model & Real-time Cost Breakdown (lg:col-span-6) */}
        <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
          
          {/* 3D Visualizer Component */}
          <ThreeDViewer
            length={length}
            width={width}
            height={height}
            panelType={panelType}
            roofType={roofType}
            doorsCount={doorsCount}
            windowsCount={windowsCount}
            hasSolar={selectedAddons.includes('solarLightingKit')}
          />

          {/* Environmental Impact Estimation Card */}
          {calculation && (
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-2xl border border-green-200 dark:border-green-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 flex items-center justify-center shrink-0">
                  <Trees className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-green-900 dark:text-green-200">
                    تثمين خشب مسترجع: {calculation.environmentalFootprint?.estimatedDivertedWoodKg} كغ
                  </div>
                  <div className="text-[11px] text-green-700 dark:text-green-400">
                    تفادي انبعاث <strong>{calculation.environmentalFootprint?.co2AvoidedKg} كغ CO2</strong> مكافئ
                  </div>
                </div>
              </div>
              <span className="text-[10px] bg-green-200/60 dark:bg-green-800/40 text-green-800 dark:text-green-300 font-bold px-2 py-1 rounded-lg">
                شهادة بيئية معتمدة
              </span>
            </div>
          )}

          {/* Pricing Summary Card */}
          <div className="bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-md space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <span className="font-bold text-gray-500">المساحة الإجمالية:</span>
              <span className="font-black text-sm font-mono text-[#BA824A]">
                {(length * width).toFixed(2)} م² (مساحة الجدران: {(2 * (length + width) * height).toFixed(2)} م²)
              </span>
            </div>

            {calculation && (
              <div className="space-y-2 text-gray-600 dark:text-gray-300 text-xs">
                <div className="flex justify-between">
                  <span>تكلفة الوحدة الأساسية والهيكل:</span>
                  <span className="font-mono">{(calculation.costs.basePrice + calculation.costs.structureCost).toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between">
                  <span>الألواح والعوازل الحرارية:</span>
                  <span className="font-mono">{(calculation.costs.panelsCost + calculation.costs.insulationCost).toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between">
                  <span>الأبواب والنوافذ والسقف:</span>
                  <span className="font-mono">{(calculation.costs.doorsCost + calculation.costs.windowsCost + calculation.costs.roofCost).toLocaleString()} دج</span>
                </div>
                {calculation.costs.addonsCost > 0 && (
                  <div className="flex justify-between text-amber-600 dark:text-amber-400">
                    <span>التجهيزات الإضافية (كهرباء/طاقة):</span>
                    <span className="font-mono">+{calculation.costs.addonsCost.toLocaleString()} دج</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>الشحن من قطب بسكرة والتركيب:</span>
                  <span className="font-mono">{(calculation.costs.shippingCost + calculation.costs.installationCost).toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between text-green-600 font-bold">
                  <span>خصم الاقتصاد الدائري (5% Eco-Discount):</span>
                  <span className="font-mono">-{calculation.costs.ecoDiscount.toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>الرسم على القيمة المضافة (TVA 19%):</span>
                  <span className="font-mono">{calculation.costs.vatAmount.toLocaleString()} دج</span>
                </div>

                <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center text-sm font-black text-[#173F35] dark:text-[#4C956C]">
                  <span>السعر الإجمالي التقديري:</span>
                  <span className="text-xl font-mono text-[#BA824A]">
                    {calculation.costs.totalAmountDzd.toLocaleString()} دج
                  </span>
                </div>
              </div>
            )}

            <div className="pt-2 flex gap-2">
              <button
                onClick={handleSaveQuotation}
                className="flex-1 py-3 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <FileText className="w-4 h-4" />
                <span>حفظ وتحميل عرض سعر رسمي PDF</span>
              </button>
            </div>

            {savedQuote && (
              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-xl border border-green-300 dark:border-green-800 text-[11px] text-green-800 dark:text-green-300 space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span>تم إصدار عرض السعر رقم: {savedQuote.quoteNumber}</span>
                  <button onClick={handlePrintQuote} className="underline text-green-700 dark:text-green-300">
                    طباعة المستند
                  </button>
                </div>
                <p>صالح لمدة 30 يوماً من تاريخ اليوم، ويمكنك استخدامه لتأكيد الشراء أو إرفاقه بملفات القروض والاستثمار.</p>
              </div>
            )}

            <div className="text-[10px] text-gray-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>السعر أولي تقديري، ولا يصبح نهائياً إلا بعد مراجعة المخطط الهندسي ومطابقة موقع التركيب.</span>
            </div>
          </div>

        </div>

        {/* Right Column: Customization Controls Form (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-white dark:bg-[#252D2A] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-md space-y-6 text-xs">
          
          {/* Unit Type Selection */}
          <div className="space-y-2">
            <label className="block font-black text-sm text-[#173F35] dark:text-[#F5F1E8]">
              1. نوع الوحدة المعمارية المستدامة
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'kiosk', title: 'كشك تجاري ذكي', desc: 'مناسب للأنشطة والساحات (6-25 م²)' },
                { id: 'cabin', title: 'كبينة صحراوية إيكولوجية', desc: 'عازلة لحرارة الصحراء (12-50 م²)' },
                { id: 'storage', title: 'مستودع تخزين خفيف', desc: 'سريع الفك والتركيب (15-80 م²)' },
                { id: 'studio', title: 'استوديو حدائقي / مكتب', desc: 'مساحة عمل عصرية للمنازل' }
              ].map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnitType(u.id)}
                  className={`p-3 rounded-2xl text-right border transition-all ${
                    unitType === u.id
                      ? 'border-[#BA824A] bg-[#BA824A]/10 font-bold'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                  }`}
                >
                  <div className="font-bold text-gray-900 dark:text-white">{u.title}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{u.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Dimensions Controls */}
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <label className="block font-black text-sm text-[#173F35] dark:text-[#F5F1E8]">
              2. الأبعاد الهندسية (بالمتر)
            </label>

            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>الطول: {length} متر</span>
                <span className="text-gray-400 font-mono">2.5م - 10.0م</span>
              </div>
              <input
                type="range"
                min="2.5"
                max="10.0"
                step="0.5"
                value={length}
                onChange={(e) => setLength(parseFloat(e.target.value))}
                className="w-full accent-[#BA824A]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>العرض: {width} متر</span>
                <span className="text-gray-400 font-mono">2.0م - 6.0م</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="6.0"
                step="0.5"
                value={width}
                onChange={(e) => setWidth(parseFloat(e.target.value))}
                className="w-full accent-[#BA824A]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>الارتفاع: {height} متر</span>
                <span className="text-gray-400 font-mono">2.4م - 3.5م</span>
              </div>
              <input
                type="range"
                min="2.4"
                max="3.5"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(parseFloat(e.target.value))}
                className="w-full accent-[#BA824A]"
              />
            </div>
          </div>

          {/* Wall Panels & Insulation */}
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <label className="block font-black text-sm text-[#173F35] dark:text-[#F5F1E8]">
              3. الألواح والعوازل الحرارية
            </label>

            <div>
              <label className="block font-bold mb-1">نوع ألواح الجدران</label>
              <select
                value={panelType}
                onChange={(e) => setPanelType(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              >
                <option value="ecoboard_18">ألواح EcoBoard 18mm المركبة القياسية</option>
                <option value="ecoboard_22">ألواح EcoBoard 22mm الصلبة المقاومة للرطوبة</option>
                <option value="acoustic_double">ألواح مزدوجة عازلة للصوت والحرارة</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1">العزل الحراري الداخلي</label>
              <select
                value={insulationType}
                onChange={(e) => setInsulationType(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              >
                <option value="wood_fiber">عازل ألياف الخشب الطبيعية المسترجعة (EcoFiber)</option>
                <option value="desert_thermal">حاجز حراري صحراوي متعدد الطبقات (مناخ الزيبان والجنوب)</option>
                <option value="none">بدون عازل إضافي (استخدام خفيف)</option>
              </select>
            </div>
          </div>

          {/* Openings & Roof */}
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <label className="block font-black text-sm text-[#173F35] dark:text-[#F5F1E8]">
              4. الأبواب والنوافذ وتصميم السقف
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">عدد الأبواب</label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={doorsCount}
                  onChange={(e) => setDoorsCount(parseInt(e.target.value) || 1)}
                  className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">عدد النوافذ (زجاج مزدوج)</label>
                <input
                  type="number"
                  min="0"
                  max="8"
                  value={windowsCount}
                  onChange={(e) => setWindowsCount(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">شكل السقف</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'flat', label: 'مستوٍ عصري' },
                  { id: 'sloped', label: 'مائل لتصريف المياه' },
                  { id: 'solar_ready', label: 'مهيأ للألواح الشمسية' }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoofType(r.id)}
                    className={`p-2 rounded-xl border text-center font-bold ${
                      roofType === r.id ? 'border-[#4C956C] bg-[#4C956C]/10 text-[#4C956C]' : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add-ons & Location */}
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <label className="block font-black text-sm text-[#173F35] dark:text-[#F5F1E8]">
              5. التجهيزات والموقع
            </label>

            <div className="space-y-2">
              {[
                { key: 'electricalWiring', label: 'تجهيزات كهربائية داخلية كاملة بمقابس وإنارة LED (+45,000 دج)' },
                { key: 'solarLightingKit', label: 'طاقم طاقة شمسية مستقل مع بطارية وألواح (+85,000 دج)' },
                { key: 'acPreInstall', label: 'تجهيز مسبق لشبكة التكييف الهوائي (+28,000 دج)' },
                { key: 'thermalFlooring', label: 'أرضية خشبية مركبة عازلة للرطوبة' }
              ].map(ad => (
                <label key={ad.key} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1a211e]">
                  <input
                    type="checkbox"
                    checked={selectedAddons.includes(ad.key)}
                    onChange={() => toggleAddon(ad.key)}
                    className="rounded text-[#4C956C]"
                  />
                  <span>{ad.label}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block font-bold mb-1">ولاية التسليم والتركيب</label>
              <select
                value={deliveryWilaya}
                onChange={(e) => setDeliveryWilaya(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
              >
                <option value="07 - بسكرة">07 - بسكرة (Pilot Hub - تسليم أسرع وأقل كلفة)</option>
                <option value="05 - باتنة">05 - باتنة</option>
                <option value="16 - الجزائر العاصمة">16 - الجزائر العاصمة</option>
                <option value="31 - وهران">31 - وهران</option>
                <option value="25 - قسنطينة">25 - قسنطينة</option>
                <option value="30 - ورقلة">30 - ورقلة</option>
              </select>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
