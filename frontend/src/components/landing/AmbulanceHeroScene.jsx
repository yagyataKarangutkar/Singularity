import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import heroPhoto from '../../assets/hero-ambulance.webp';

function createMedicalCross(color = 0xe8590c, scale = 1, emissive = false) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: emissive ? color : 0x000000,
    emissiveIntensity: emissive ? 0.85 : 0,
    roughness: 0.3,
    metalness: 0.1,
  });
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.15 * scale, 0.46 * scale, 0.05 * scale), mat);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.46 * scale, 0.15 * scale, 0.05 * scale), mat);
  group.add(vBar, hBar);
  return group;
}

function buildAmbulance() {
  const ambulance = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f1ea, roughness: 0.34, metalness: 0.08 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xe8590c, roughness: 0.32, metalness: 0.12 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xeae5de, roughness: 0.35, metalness: 0.08 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: 0.14, metalness: 0.65 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x191a1d, roughness: 0.72, metalness: 0.22 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.86, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.28, metalness: 0.65 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.8,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xe8590c,
    emissive: 0xe8590c,
    emissiveIntensity: 1.1,
  });

  // Lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.32, 1.76), chassisMat);
  chassis.position.set(0.05, 0.48, 0);
  chassis.castShadow = true;
  ambulance.add(chassis);

  // Rear patient compartment
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.58, 1.82), whiteMat);
  body.position.set(-0.55, 1.38, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  ambulance.add(body);

  // Roof cap
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.15, 1.66), sandMat);
  roofCap.position.set(-0.55, 2.22, 0);
  roofCap.castShadow = true;
  ambulance.add(roofCap);

  // Emergency orange & warm-sand side stripes (matching editorial palette)
  const stripeOrange = new THREE.Mesh(new THREE.BoxGeometry(2.77, 0.24, 1.84), emberMat);
  stripeOrange.position.set(-0.55, 1.06, 0);
  ambulance.add(stripeOrange);

  const stripeTrim = new THREE.Mesh(new THREE.BoxGeometry(2.77, 0.08, 1.85), chassisMat);
  stripeTrim.position.set(-0.55, 1.23, 0);
  ambulance.add(stripeTrim);

  // Side orange medical crosses
  const leftCross = createMedicalCross(0xe8590c, 1.2, true);
  leftCross.position.set(-0.55, 1.68, 0.92);
  ambulance.add(leftCross);

  const rightCross = createMedicalCross(0xe8590c, 1.2, true);
  rightCross.position.set(-0.55, 1.68, -0.92);
  ambulance.add(rightCross);

  // Patient window
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 1.84), glassMat);
  sideWin.position.set(-0.02, 1.7, 0);
  ambulance.add(sideWin);

  // Front cab & sloped hood
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.14, 1.72), whiteMat);
  cab.position.set(1.28, 1.18, 0);
  cab.castShadow = true;
  ambulance.add(cab);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 1.68), whiteMat);
  hood.position.set(1.94, 0.92, 0);
  hood.castShadow = true;
  ambulance.add(hood);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 1.52), glassMat);
  windshield.position.set(1.8, 1.46, 0);
  windshield.rotation.z = 0.28;
  ambulance.add(windshield);

  const cabSideWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 1.74), glassMat);
  cabSideWin.position.set(1.26, 1.44, 0);
  ambulance.add(cabSideWin);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 1.12), chassisMat);
  grille.position.set(2.28, 0.84, 0);
  ambulance.add(grille);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 1.78), chassisMat);
  frontBumper.position.set(2.26, 0.52, 0);
  ambulance.add(frontBumper);

  [-0.58, 0.58].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), headlightMat);
    hl.position.set(2.29, 0.86, z);
    ambulance.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.2), taillightMat);
    tl.position.set(-1.93, 0.88, z);
    ambulance.add(tl);
  });

  // Subtle warm road headlight illumination
  const headlightGlow = new THREE.PointLight(0xfef08a, 1.8, 8.5);
  headlightGlow.position.set(3.2, 0.8, 0);
  ambulance.add(headlightGlow);

  // Emergency roof lightbar (emergency orange #E8590C + warm amber)
  const lightbarBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 1.14), chassisMat);
  lightbarBase.position.set(0.98, 1.84, 0);
  ambulance.add(lightbarBase);

  const emberBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xe8590c,
    emissive: 0xe8590c,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });
  const amberBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.7,
    roughness: 0.15,
  });

  const leftBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.44), emberBeaconMat);
  leftBeacon.position.set(0.98, 1.92, 0.32);
  const rightBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.44), amberBeaconMat);
  rightBeacon.position.set(0.98, 1.92, -0.32);
  ambulance.add(leftBeacon, rightBeacon);

  const beaconGlow = new THREE.PointLight(0xe8590c, 2.8, 8.5);
  beaconGlow.position.set(0.98, 2.35, 0);
  ambulance.add(beaconGlow);

  // 4 rotating wheels
  const wheels = [];
  const wheelCoords = [
    [-1.18, 0.42, 0.88],
    [-1.18, 0.42, -0.88],
    [1.46, 0.42, 0.88],
    [1.46, 0.42, -0.88],
  ];

  wheelCoords.forEach(([x, y, z]) => {
    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 22), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 14), rimMat);
    rim.rotation.x = Math.PI / 2;

    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.32), emberMat);
    wheelGroup.add(tire, rim, spoke);
    wheelGroup.position.set(x, y, z);
    ambulance.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  ambulance.scale.set(1.12, 1.12, 1.12);
  return { ambulance, wheels, emberBeaconMat, amberBeaconMat, beaconGlow };
}

function buildDuskMumbaiEnvironment(scene) {
  // Wet dusk ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 56),
    new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.72, metalness: 0.12 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Wet Marine Drive asphalt with subtle specular sheen
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 5.4),
    new THREE.MeshStandardMaterial({ color: 0x17191f, roughness: 0.38, metalness: 0.24 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.015, 0.6);
  road.receiveShadow = true;
  scene.add(road);

  // Charcoal sidewalk curbs
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x262830, roughness: 0.75 });
  const backCurb = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 0.4), curbMat);
  backCurb.position.set(0, 0.07, -2.2);
  const frontCurb = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 0.4), curbMat);
  frontCurb.position.set(0, 0.07, 3.4);
  scene.add(backCurb, frontCurb);

  // Warm off-white dashed lane markings
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xeae5de, transparent: true, opacity: 0.7 });
  for (let x = -28; x <= 28; x += 2.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.12), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.025, 0.6);
    scene.add(dash);
  }

  // Hospital emergency entrance on right midground (warm stone + charcoal + emergency orange)
  const hospital = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd8d3cb, roughness: 0.55 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x191a1d, roughness: 0.4 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xe8590c,
    emissive: 0xe8590c,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.38,
    roughness: 0.22,
  });

  const tower = new THREE.Mesh(new THREE.BoxGeometry(8.2, 6.2, 4.2), wallMat);
  tower.position.set(0, 3.1, 0);
  tower.castShadow = true;
  tower.receiveShadow = true;
  hospital.add(tower);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.34, 4.4), darkTrimMat);
  roofCap.position.set(0, 6.32, 0);
  hospital.add(roofCap);

  for (let row = 0; row < 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.78, 0.08), warmGlassMat);
      w.position.set(col * 1.05, 2.45 + row * 1.18, 2.12);
      hospital.add(w);
    }
  }

  // Emergency portico canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.24, 2.2), darkTrimMat);
  canopy.position.set(-1.3, 1.6, 2.9);
  canopy.castShadow = true;
  hospital.add(canopy);

  const canopyStrip = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.09, 2.22), emberMat);
  canopyStrip.position.set(-1.3, 1.74, 2.9);
  hospital.add(canopyStrip);

  const doorway = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.45, 0.12), warmGlassMat);
  doorway.position.set(-1.3, 0.72, 2.12);
  hospital.add(doorway);

  const entryLight = new THREE.PointLight(0xf59e0b, 2.4, 10);
  entryLight.position.set(-1.3, 1.35, 3.2);
  hospital.add(entryLight);

  const hospitalCross = createMedicalCross(0xe8590c, 1.75, true);
  hospitalCross.position.set(2.55, 5.2, 2.18);
  hospital.add(hospitalCross);

  hospital.position.set(7.4, 0, -5.2);
  scene.add(hospital);

  // Dark Mumbai dusk skyline silhouettes with warm amber windows
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.88 });
  const litWinMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.42,
  });

  const skylineSpecs = [
    [-13.5, 4.2, -9.8, 4.2, 8.4, 3.2],
    [-8.6, 3.0, -9.2, 3.6, 6.0, 2.8],
    [-4.2, 4.8, -10.4, 3.8, 9.6, 3.2],
    [0.6, 2.8, -9.8, 3.4, 5.6, 2.8],
    [13.4, 4.5, -8.8, 4.0, 9.0, 3.2],
    [18.0, 3.2, -9.5, 3.6, 6.4, 2.8],
  ];

  skylineSpecs.forEach(([x, y, z, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat);
    b.position.set(x, y, z);
    scene.add(b);

    for (let wy = 1.6; wy < h - 0.8; wy += 1.4) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.2, 0.06), litWinMat);
      strip.position.set(x, wy, z + d / 2 + 0.02);
      scene.add(strip);
    }
  });

  // Dusk trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2c2f36, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1c2b22, roughness: 0.85 });
  [-11.2, -6.5, -1.8, 12.2].forEach((x) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.0, 8), trunkMat);
    trunk.position.set(x, 0.5, -3.2);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.75, 8), leafMat);
    crown.position.set(x, 1.7, -3.2);
    crown.castShadow = true;
    scene.add(trunk, crown);
  });

  // Warm dusk streetlights along Marine Drive
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x33363f, metalness: 0.45, roughness: 0.5 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
  });

  [-9.5, -3.0, 3.5, 10.5].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.4, 8), poleMat);
    pole.position.set(x, 1.7, -2.5);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.7), poleMat);
    arm.position.set(x, 3.36, -2.2);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.22), lampMat);
    lamp.position.set(x, 3.3, -1.92);
    scene.add(pole, arm, lamp);

    if (x === -3.0 || x === 3.5) {
      const pLight = new THREE.PointLight(0xf59e0b, 1.35, 9.5);
      pLight.position.set(x, 3.1, -1.6);
      scene.add(pLight);
    }
  });

  return { entryLight };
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
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e0f12);
    scene.fog = new THREE.FogExp2(0x111318, 0.024);

    const isMobile = width < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 48 : 38, width / height, 0.1, 80);
    camera.position.set(-4.2, 3.6, isMobile ? 14.5 : 11.4);
    camera.lookAt(1.6, 1.35, -0.8);

    const hemiLight = new THREE.HemisphereLight(0xeae5de, 0x191a1d, 0.9);
    scene.add(hemiLight);

    const duskKeyLight = new THREE.DirectionalLight(0xfef3c7, 1.15);
    duskKeyLight.position.set(10, 14, 10);
    duskKeyLight.castShadow = true;
    duskKeyLight.shadow.mapSize.set(1024, 1024);
    duskKeyLight.shadow.camera.near = 2;
    duskKeyLight.shadow.camera.far = 36;
    duskKeyLight.shadow.camera.left = -16;
    duskKeyLight.shadow.camera.right = 16;
    duskKeyLight.shadow.camera.top = 12;
    duskKeyLight.shadow.camera.bottom = -12;
    scene.add(duskKeyLight);

    const rimLight = new THREE.DirectionalLight(0xe8590c, 0.35);
    rimLight.position.set(-10, 6, -4);
    scene.add(rimLight);

    const { entryLight } = buildDuskMumbaiEnvironment(scene);
    const { ambulance, wheels, emberBeaconMat, amberBeaconMat, beaconGlow } = buildAmbulance();

    const startX = -13.5;
    const endX = isMobile ? 0.4 : 2.1;
    const wheelRadius = 0.42;

    ambulance.position.set(prefersReducedMotion ? endX : startX, 0, 0.85);
    scene.add(ambulance);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = Math.max(1, entry.contentRect.width);
        const nextH = Math.max(1, entry.contentRect.height);
        camera.fov = nextW < 768 ? 48 : 38;
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let startTime = null;
    let prevX = ambulance.position.x;
    const arrivalDuration = 3.0;
    let isVisible = !document.hidden;

    const handleVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = (timestamp) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const scrollP = scrollProgressRef?.current ?? 0;
      if (scrollP > 1.15 && startTime !== null) return;

      if (startTime === null) startTime = timestamp;
      const elapsed = (timestamp - startTime) / 1000;

      if (!prefersReducedMotion) {
        const progress = Math.min(1, elapsed / arrivalDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextX = startX + (endX - startX) * eased;
        const deltaX = nextX - prevX;
        prevX = nextX;

        ambulance.position.x = nextX;
        ambulance.position.y =
          progress < 1 ? Math.sin(elapsed * 11) * 0.012 * (1 - progress) : 0;

        // Rotate wheels in sync with linear movement
        const wheelAngle = deltaX / (wheelRadius * 1.12);
        for (const w of wheels) {
          w.rotation.z -= wheelAngle;
        }

        // Restrained orange/amber emergency beacon pulse
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6.0);
        emberBeaconMat.emissiveIntensity = 0.9 + pulse * 1.5;
        amberBeaconMat.emissiveIntensity = 0.8 + (1 - pulse) * 1.3;
        beaconGlow.color.setHex(pulse > 0.5 ? 0xe8590c : 0xf59e0b);
        beaconGlow.intensity = 1.9 + pulse * 1.1;
        entryLight.intensity = 2.2 + 0.3 * Math.sin(elapsed * 2.0);

        // Smooth camera follow + scroll parallax
        const baseCamX = -4.2 + 2.4 * eased;
        const subtleDrift = Math.sin(elapsed * 0.45) * 0.12;
        camera.position.x = baseCamX + subtleDrift + scrollP * 1.8;
        camera.position.y = 3.55 - scrollP * 0.7;
        camera.position.z = (container.clientWidth < 768 ? 14.5 : 11.4) + scrollP * 1.6;
        camera.lookAt(1.6 + scrollP * 0.6, 1.35, -0.8);
      } else {
        camera.position.set(-1.8, 3.55, isMobile ? 14.5 : 11.4);
        camera.lookAt(1.6, 1.35, -0.8);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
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
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0E0F12]">
      {webglFailed ? (
        <img
          src={heroPhoto}
          alt="Emergency ambulance driving on Marine Drive in Mumbai at dusk"
          className="h-full w-full object-cover object-right"
        />
      ) : (
        <div
          ref={containerRef}
          className="h-full w-full"
          aria-label="Full-screen 3D dusk scene showing an emergency-orange Golden Hour ambulance arriving at a hospital entrance"
        />
      )}
      {/* Left legibility scrim keeping the moving ambulance unobstructed on the right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(14,15,18,0.88) 0%, rgba(14,15,18,0.52) 44%, rgba(14,15,18,0.12) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0E0F12] to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
