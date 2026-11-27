import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function InteractiveMap({ onSelectPoint }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Algeria ecosystem key sites centered around Pilot Hub Biskra
  const points = [
    {
      id: 'biskra_factory',
      name: 'وحدة النخيل والخشب للمعالجة والكبس (Pilot Hub)',
      category: 'factory',
      wilaya: '07 - بسكرة (طولقة)',
      lat: 34.7214,
      lng: 5.3789,
      details: 'المصنع النموذجي لإنتاج ألواح EcoBoard والوحدات المسبقة الصنع',
      status: 'نشط ويعمل بكامل الطاقة'
    },
    {
      id: 'biskra_workshop_1',
      name: 'ورشة الزيبان للنجارة العصرية (مورد معتمد)',
      category: 'supplier',
      wilaya: '07 - بسكرة (حي العالية)',
      lat: 34.8504,
      lng: 5.7281,
      details: 'توليد أسبوعي لنشارة خشب الصنوبر السويدي النظيفة (800 كغ/أسبوع)',
      status: 'شريك فضي موثق'
    },
    {
      id: 'biskra_transporter',
      name: 'لوجستيك الصحراء الخضراء (مركز النقل اللوجستي)',
      category: 'logistics',
      wilaya: '07 - بسكرة (المحطة)',
      lat: 34.8450,
      lng: 5.7200,
      details: 'أسطول شاحنات 4.5 طن و 10 طن مجهزة لجمع ونقل المخلفات',
      status: 'مركز التجميع والإرسال'
    },
    {
      id: 'biskra_okba',
      name: 'نقطة فرز وتجميع الطبالي (سيدي عقبة)',
      category: 'collection',
      wilaya: '07 - بسكرة',
      lat: 34.7500,
      lng: 5.9000,
      details: 'مركز استلام الطبالي والصناديق الخشبية المسترجعة من الفلاحين والتجار',
      status: 'نقطة تجميع وسيطة'
    },
    {
      id: 'batna_factory',
      name: 'شركة الأوراس للأثاث (مورد مخلفات ومصنع شريك)',
      category: 'supplier',
      wilaya: '05 - باتنة (كشيدة)',
      lat: 35.5559,
      lng: 6.1741,
      details: 'قصاصات وأطراف خشب الزان الأحمر والبلوط الطبيعي (6.2 طن)',
      status: 'شريك ذهبي موثق'
    },
    {
      id: 'algiers_hub',
      name: 'مركز توزيع وتسليم العاصمة (باب الزوار)',
      category: 'distribution',
      wilaya: '16 - الجزائر العاصمة',
      lat: 36.7262,
      lng: 3.1829,
      details: 'مستودع التسليم واستقبال طلبيات المقاولين والمؤسسات B2B',
      status: 'توزيع مركزي'
    },
    {
      id: 'ouargla_hub',
      name: 'نقطة تثمين مخلفات النخيل والواحات (حاسي مسعود - ورقلة)',
      category: 'collection',
      wilaya: '30 - ورقلة',
      lat: 31.9527,
      lng: 5.3340,
      details: 'تجميع بقايا الخشب الجاف والألياف الفلاحية الصحراوية',
      status: 'توسع مستقبلي'
    }
  ];

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Centered at Biskra (Lat 34.85, Lng 5.73) with Algeria scope
    const map = L.map(mapContainerRef.current).setView([34.85, 5.73], 7);
    mapInstanceRef.current = map;

    // OpenStreetMap tiles with friendly styling
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors | KHASHABA Green Tech',
      maxZoom: 18,
    }).addTo(map);

    // Custom Icon helper (Crisp inline SVG icons — UI/UX Pro Max standard)
    const getPinColor = (cat) => {
      switch (cat) {
        case 'factory': return '#173F35'; // Dark forest
        case 'supplier': return '#BA824A'; // Wood brown
        case 'logistics': return '#4C956C'; // Green
        case 'collection': return '#D8A472';
        default: return '#252D2A';
      }
    };

    const getPinSvg = (cat) => {
      if (cat === 'factory') return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>';
      if (cat === 'supplier') return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>';
      if (cat === 'logistics') return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
    };

    points.forEach(pt => {
      const pinColor = getPinColor(pt.category);
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div style="background-color: ${pinColor}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
            ${getPinSvg(pt.category)}
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = L.marker([pt.lat, pt.lng], { icon: customIcon }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: Cairo, sans-serif; text-align: right; padding: 4px; min-width: 180px;">
          <h4 style="font-weight: bold; font-size: 13px; margin: 0 0 4px 0; color: #173F35;">${pt.name}</h4>
          <p style="font-size: 11px; color: #BA824A; font-weight: bold; margin: 0 0 4px 0;">${pt.wilaya}</p>
          <p style="font-size: 11px; margin: 0 0 6px 0; color: #444;">${pt.details}</p>
          <div style="background: #e8f5e9; color: #2e7d32; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; display: inline-block;">
            ${pt.status}
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectPoint) onSelectPoint(pt);
      });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#BA824A]/30 shadow-lg">
      <div ref={mapContainerRef} className="w-full h-[450px] z-10" />

      {/* Floating Legend */}
      <div className="absolute bottom-4 right-4 z-20 bg-white/95 dark:bg-[#1f2824]/95 backdrop-blur-md p-3 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 text-xs space-y-1.5 font-cairo">
        <div className="font-bold text-[#173F35] dark:text-[#F5F1E8] mb-1">خريطة المنظومة البيئية (الجزائر)</div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#173F35]" />
          <span>مصنع ومعالجة (طولقة - بسكرة)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#BA824A]" />
          <span>موردو مخلفات خشبية معتمدون</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#4C956C]" />
          <span>مراكز النقل والأسطول اللوجستي</span>
        </div>
      </div>
    </div>
  );
}
