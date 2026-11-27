import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeDViewer({
  length = 4.0,
  width = 3.0,
  height = 2.8,
  panelType = 'ecoboard_18',
  roofType = 'flat',
  doorsCount = 1,
  windowsCount = 2,
  hasSolar = false
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const widthPx = mountRef.current.clientWidth || 400;
    const heightPx = mountRef.current.clientHeight || 350;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f1e8);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, widthPx / heightPx, 0.1, 1000);
    camera.position.set(length * 1.5, height * 1.6, width * 2.2);
    camera.lookAt(0, height * 0.4, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(widthPx, heightPx);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Ground Plane with wood platform
    const groundGeo = new THREE.PlaneGeometry(15, 15);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xeae3d2, roughness: 0.8 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Unit Group
    const unitGroup = new THREE.Group();
    scene.add(unitGroup);

    // Colors according to panel type
    let wallColor = 0xba824a; // default wood
    if (panelType === 'ecoboard_22') wallColor = 0x8f5e2b;
    if (panelType === 'acoustic_double') wallColor = 0x5c3d1e;

    const wallMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 0.6,
      metalness: 0.1
    });

    // Main Unit Walls (Box)
    const wallGeo = new THREE.BoxGeometry(length, height, width);
    const wallsMesh = new THREE.Mesh(wallGeo, wallMat);
    wallsMesh.position.y = height / 2;
    wallsMesh.castShadow = true;
    wallsMesh.receiveShadow = true;
    unitGroup.add(wallsMesh);

    // Wooden Frame Beams (Corners)
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x173f35, roughness: 0.5 });
    const beamSize = 0.18;
    const corners = [
      [-length / 2, -width / 2],
      [length / 2, -width / 2],
      [-length / 2, width / 2],
      [length / 2, width / 2]
    ];
    corners.forEach(([cx, cz]) => {
      const beamGeo = new THREE.BoxGeometry(beamSize, height + 0.1, beamSize);
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(cx, height / 2, cz);
      unitGroup.add(beam);
    });

    // Roof
    if (roofType === 'sloped') {
      const roofGeo = new THREE.ConeGeometry(Math.max(length, width) * 0.75, 0.9, 4);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x4c956c, roughness: 0.4 });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = height + 0.45;
      roof.rotation.y = Math.PI / 4;
      unitGroup.add(roof);
    } else {
      // Flat Modern Roof
      const roofGeo = new THREE.BoxGeometry(length + 0.3, 0.15, width + 0.3);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x252d2a, roughness: 0.3 });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = height + 0.08;
      unitGroup.add(roof);

      // Solar Panel on flat roof if selected
      if (hasSolar || roofType === 'solar_ready') {
        const solarGeo = new THREE.BoxGeometry(length * 0.7, 0.05, width * 0.6);
        const solarMat = new THREE.MeshStandardMaterial({ color: 0x1a365d, roughness: 0.2, metalness: 0.8 });
        const solar = new THREE.Mesh(solarGeo, solarMat);
        solar.position.set(0, height + 0.18, 0);
        unitGroup.add(solar);
      }
    }

    // Door (Front wall +Z)
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x252d2a, roughness: 0.3 });
    const doorGeo = new THREE.BoxGeometry(0.9, 2.0, 0.05);
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(-length * 0.25, 1.0, width / 2 + 0.03);
    unitGroup.add(door);

    // Windows
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x81d4fa, roughness: 0.1, transparent: true, opacity: 0.7 });
    for (let i = 0; i < Math.min(windowsCount, 4); i++) {
      const winGeo = new THREE.BoxGeometry(0.8, 0.9, 0.05);
      const win = new THREE.Mesh(winGeo, glassMat);
      const posX = (i === 0 ? length * 0.25 : (i === 1 ? -length * 0.35 : length * 0.35));
      win.position.set(posX, 1.4, width / 2 + 0.03);
      unitGroup.add(win);
    }

    // Gentle Auto-Rotation & Interaction
    let isDragging = false;
    let prevMouseX = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
    };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      unitGroup.rotation.y += deltaX * 0.01;
      prevMouseX = e.clientX;
    };
    const onMouseUp = () => { isDragging = false; };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isDragging) {
        unitGroup.rotation.y += 0.003;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [length, width, height, panelType, roofType, doorsCount, windowsCount, hasSolar]);

  return (
    <div className="relative w-full h-[360px] rounded-2xl overflow-hidden border border-[#BA824A]/30 bg-[#F5F1E8] shadow-inner">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/80 px-2.5 py-1 rounded-lg text-[10px] font-mono text-[#173F35] dark:text-[#4C956C] border border-[#BA824A]/30 pointer-events-none">
        3D Interactive Model (Three.js) • اسحب للتدوير
      </div>
      <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono">
        {length}م × {width}م × {height}م ({(length * width).toFixed(1)} م²)
      </div>
    </div>
  );
}
