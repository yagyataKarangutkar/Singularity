import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function createMedicalCross(color = 0xf0605d, scale = 1) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.1,
  });
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 0.44 * scale, 0.04 * scale), mat);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.44 * scale, 0.14 * scale, 0.04 * scale), mat);
  group.add(vBar, hBar);
  return group;
}

function buildAmbulance() {
  const ambulance = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 });
  const brandMat = new THREE.MeshStandardMaterial({ color: 0x3765e0, roughness: 0.35, metalness: 0.15 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x22d3cf, roughness: 0.3, metalness: 0.15 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.55 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.2 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x020b22, roughness: 0.85, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.65 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 0.9,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xf0605d,
    emissive: 0xf0605d,
    emissiveIntensity: 0.6,
  });

  // Lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.32, 1.72), chassisMat);
  chassis.position.set(0.05, 0.48, 0);
  chassis.castShadow = true;
  ambulance.add(chassis);

  // Rear patient compartment
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.55, 1.78), whiteMat);
  body.position.set(-0.55, 1.38, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  ambulance.add(body);

  // Roof bevel cap
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.62), whiteMat);
  roofCap.position.set(-0.55, 2.2, 0);
  roofCap.castShadow = true;
  ambulance.add(roofCap);

  // Side brand-blue and teal stripes
  const stripeBlue = new THREE.Mesh(new THREE.BoxGeometry(2.67, 0.22, 1.8), brandMat);
  stripeBlue.position.set(-0.55, 1.05, 0);
  ambulance.add(stripeBlue);

  const stripeTeal = new THREE.Mesh(new THREE.BoxGeometry(2.67, 0.09, 1.81), tealMat);
  stripeTeal.position.set(-0.55, 1.22, 0);
  ambulance.add(stripeTeal);

  // Side medical crosses
  const leftCross = createMedicalCross(0x3765e0, 1.15);
  leftCross.position.set(-0.55, 1.66, 0.9);
  ambulance.add(leftCross);

  const rightCross = createMedicalCross(0x3765e0, 1.15);
  rightCross.position.set(-0.55, 1.66, -0.9);
  ambulance.add(rightCross);

  // Side patient windows
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.8), glassMat);
  sideWin.position.set(-0.05, 1.68, 0);
  ambulance.add(sideWin);

  // Front cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 1.68), whiteMat);
  cab.position.set(1.25, 1.18, 0);
  cab.castShadow = true;
  ambulance.add(cab);

  // Sloped hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 1.64), whiteMat);
  hood.position.set(1.9, 0.92, 0);
  hood.castShadow = true;
  ambulance.add(hood);

  // Front windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.48), glassMat);
  windshield.position.set(1.76, 1.45, 0);
  windshield.rotation.z = 0.28;
  ambulance.add(windshield);

  // Cab side windows
  const cabSideWin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 1.7), glassMat);
  cabSideWin.position.set(1.24, 1.42, 0);
  ambulance.add(cabSideWin);

  // Front grille & bumper
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.1), chassisMat);
  grille.position.set(2.22, 0.84, 0);
  ambulance.add(grille);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.74), chassisMat);
  frontBumper.position.set(2.2, 0.52, 0);
  ambulance.add(frontBumper);

  // Headlights & taillights
  [-0.58, 0.58].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.26), headlightMat);
    hl.position.set(2.23, 0.86, z);
    ambulance.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.2), taillightMat);
    tl.position.set(-1.89, 0.88, z);
    ambulance.add(tl);
  });

  // Emergency roof lightbar
  const lightbarBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 1.1), chassisMat);
  lightbarBase.position.set(0.95, 1.82, 0);
  ambulance.add(lightbarBase);

  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x3765e0,
    emissive: 0x3765e0,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const coralBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xf0605d,
    emissive: 0xf0605d,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  const leftBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.42), blueBeaconMat);
  leftBeacon.position.set(0.95, 1.9, 0.3);
  const rightBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.42), coralBeaconMat);
  rightBeacon.position.set(0.95, 1.9, -0.3);
  ambulance.add(leftBeacon, rightBeacon);

  // 4 rotating wheels
  const wheels = [];
  const wheelCoords = [
    [-1.15, 0.42, 0.86],
    [-1.15, 0.42, -0.86],
    [1.42, 0.42, 0.86],
    [1.42, 0.42, -0.86],
  ];

  wheelCoords.forEach(([x, y, z]) => {
    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 20), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 12), rimMat);
    rim.rotation.x = Math.PI / 2;

    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.3), brandMat);

    wheelGroup.add(tire, rim, spoke);
    wheelGroup.position.set(x, y, z);
    ambulance.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  return { ambulance, wheels, blueBeaconMat, coralBeaconMat };
}

function buildHospitalAndEnvironment(scene) {
  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 28),
    new THREE.MeshStandardMaterial({ color: 0xe6effa, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Road
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, 0.3);
  road.receiveShadow = true;
  scene.add(road);

  // Dashed lane markings
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let x = -16; x <= 16; x += 2.2) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.02, 0.3);
    scene.add(dash);
  }

  // Hospital building in right-rear background
  const hospitalGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x3765e0, roughness: 0.35 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x22d3cf, roughness: 0.35 });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0xbfdbfe, roughness: 0.2, metalness: 0.3 });

  const mainTower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 3.6), wallMat);
  mainTower.position.set(0, 2.6, 0);
  mainTower.castShadow = true;
  mainTower.receiveShadow = true;
  hospitalGroup.add(mainTower);

  // Roof band
  const roofBand = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.28, 3.8), accentMat);
  roofBand.position.set(0, 5.25, 0);
  hospitalGroup.add(roofBand);

  // Hospital windows grid
  for (let row = 0; row < 3; row++) {
    for (let col = -2; col <= 2; col++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.08), windowMat);
      win.position.set(col * 1.18, 2.1 + row * 1.08, 1.82);
      hospitalGroup.add(win);
    }
  }

  // Emergency canopy & entrance
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.0), accentMat);
  canopy.position.set(-1.1, 1.45, 2.55);
  canopy.castShadow = true;
  hospitalGroup.add(canopy);

  const canopyEdge = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.08, 2.02), tealMat);
  canopyEdge.position.set(-1.1, 1.56, 2.55);
  hospitalGroup.add(canopyEdge);

  const doorGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.25, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x22d3cf, emissive: 0x22d3cf, emissiveIntensity: 0.4 })
  );
  doorGlow.position.set(-1.1, 0.63, 1.82);
  hospitalGroup.add(doorGlow);

  // Glowing emergency cross on building
  const signCross = createMedicalCross(0xf0605d, 1.55);
  signCross.position.set(2.1, 4.35, 1.86);
  hospitalGroup.add(signCross);

  hospitalGroup.position.set(4.8, 0, -4.6);
  scene.add(hospitalGroup);

  // Subtle background city blocks for depth
  const bgMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.85 });
  [
    [-7.5, 2.2, -7.8, 3.2, 4.4, 2.4],
    [-3.2, 1.8, -8.2, 2.6, 3.6, 2.2],
    [10.2, 2.4, -7.6, 2.8, 4.8, 2.4],
  ].forEach(([x, y, z, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bgMat);
    b.position.set(x, y, z);
    scene.add(b);
  });

  // Stylized low-poly trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  [
    [-6.2, -2.9],
    [-2.4, -3.1],
    [9.4, -3.0],
  ].forEach(([x, z]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 8), trunkMat);
    trunk.position.set(x, 0.45, z);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.5, 8), leafMat);
    crown.position.set(x, 1.5, z);
    crown.castShadow = true;
    scene.add(trunk, crown);
  });

  // Streetlights along road
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.5 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.75,
  });
  [-5.5, 0.2, 6.2].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 8), poleMat);
    pole.position.set(x, 1.4, -2.2);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.55), poleMat);
    arm.position.set(x, 2.78, -1.96);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.18), lampMat);
    lamp.position.set(x, 2.72, -1.75);
    scene.add(pole, arm, lamp);
  });
}

function FallbackHeroIllustration() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl2 border border-brand/15 bg-gradient-to-b from-soft to-white p-6 text-center">
      <svg viewBox="0 0 420 220" className="w-full max-w-md" aria-hidden="true">
        <rect x="0" y="160" width="420" height="40" rx="4" fill="#1E293B" />
        <line x1="16" y1="180" x2="404" y2="180" stroke="#F8FAFC" strokeWidth="3" strokeDasharray="16 14" />
        <rect x="265" y="48" width="120" height="112" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="265" y="48" width="120" height="12" rx="4" fill="#3765E0" />
        <rect x="312" y="120" width="32" height="40" rx="4" fill="#22D3CF" opacity="0.7" />
        <path d="M354 68h10v10h10v10h-10v10h-10V88h-10V78h10z" fill="#F0605D" />
        <g transform="translate(80, 108)">
          <rect x="0" y="8" width="94" height="46" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M94 20h26l14 14v20H94z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="0" y="34" width="134" height="7" fill="#3765E0" />
          <rect x="46" y="4" width="18" height="5" rx="2" fill="#F0605D" />
          <circle cx="28" cy="56" r="11" fill="#020B22" />
          <circle cx="110" cy="56" r="11" fill="#020B22" />
        </g>
      </svg>
      <p className="mt-2 text-xs font-medium text-navy/65">
        Simulated ambulance routing preview (WebGL fallback)
      </p>
    </div>
  );
}

export default function AmbulanceHeroScene({ scrollProgressRef }) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 440;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf3f8fd, 18, 36);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(-1.2, 4.1, 10.2);
    camera.lookAt(0.8, 1.3, -0.5);

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 1.15);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(8, 12, 9);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 30;
    dirLight.shadow.camera.left = -12;
    dirLight.shadow.camera.right = 12;
    dirLight.shadow.camera.top = 10;
    dirLight.shadow.camera.bottom = -10;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x22d3cf, 0.35);
    rimLight.position.set(-8, 5, -4);
    scene.add(rimLight);

    buildHospitalAndEnvironment(scene);
    const { ambulance, wheels, blueBeaconMat, coralBeaconMat } = buildAmbulance();
    const startX = -10.5;
    const endX = 0.5;
    const wheelRadius = 0.42;

    ambulance.position.set(prefersReducedMotion ? endX : startX, 0, 0.65);
    scene.add(ambulance);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = Math.max(1, entry.contentRect.width);
        const nextH = Math.max(1, entry.contentRect.height);
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let startTime = null;
    let prevX = ambulance.position.x;
    const arrivalDuration = 2.6;

    const animate = (timestamp) => {
      rafId = requestAnimationFrame(animate);
      if (startTime === null) startTime = timestamp;
      const elapsed = (timestamp - startTime) / 1000;

      if (!prefersReducedMotion) {
        const progress = Math.min(1, elapsed / arrivalDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextX = startX + (endX - startX) * eased;
        const deltaX = nextX - prevX;
        prevX = nextX;

        ambulance.position.x = nextX;
        // Slight suspension settle at arrival
        ambulance.position.y = progress < 1 ? Math.sin(elapsed * 10) * 0.012 * (1 - progress) : 0;

        // Rotate wheels strictly in sync with linear travel
        const wheelAngle = deltaX / wheelRadius;
        for (const w of wheels) {
          w.rotation.z -= wheelAngle;
        }

        // Restrained beacon pulse
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6.5);
        blueBeaconMat.emissiveIntensity = 0.7 + pulse * 1.1;
        coralBeaconMat.emissiveIntensity = 0.7 + (1 - pulse) * 1.0;

        // Camera follow during arrival + gentle scroll parallax after
        const scrollP = scrollProgressRef?.current ?? 0;
        const baseCamX = -1.2 + 1.5 * eased;
        camera.position.x = baseCamX + scrollP * 1.4;
        camera.position.y = 4.1 - scrollP * 0.6;
        camera.position.z = 10.2 + scrollP * 1.2;
        camera.lookAt(0.8 + scrollP * 0.5, 1.3, -0.5);
      } else {
        camera.position.set(0.3, 4.1, 10.2);
        camera.lookAt(0.8, 1.3, -0.5);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-xl2 border border-brand/15 bg-gradient-to-b from-soft via-white/80 to-soft shadow-card sm:h-[390px] lg:h-[490px]">
      {webglFailed ? (
        <FallbackHeroIllustration />
      ) : (
        <div
          ref={containerRef}
          className="pointer-events-none h-full w-full"
          aria-label="Interactive 3D illustration of a Golden Hour ambulance arriving at a prepared hospital"
        />
      )}

      {/* Tasteful contextual simulated telemetry overlays */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-navy shadow-sm backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-teal" />
          Simulated 3D Scene · Ambulance en route
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="rounded-xl bg-white/92 px-3 py-2 text-xs shadow-sm backdrop-blur-sm">
          <span className="font-semibold text-brand">Plan A:</span>{' '}
          <span className="font-semibold text-navy">Chembur (59.5 min)</span>{' '}
          <span className="text-navy/60">· 90% ready</span>
        </div>
        <div className="rounded-xl bg-navy/90 px-3 py-2 text-xs text-white shadow-sm backdrop-blur-sm">
          <span className="font-semibold text-teal">Plan B ready:</span> Sion (40 min backup)
        </div>
      </div>
    </div>
  );
}
