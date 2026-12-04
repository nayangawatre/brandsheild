import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Detailed continent contours (lat, lon) for crisp halftone & coastline rendering
const CONTINENT_CONTOURS = [
  // North America
  [
    [70, -162], [71, -135], [68, -95], [62, -76], [53, -56], [45, -62], [41, -70],
    [35, -75], [26, -80], [29, -85], [29, -95], [21, -97], [21, -87], [15, -84],
    [9, -78], [14, -92], [19, -104], [24, -110], [32, -117], [40, -124],
    [49, -125], [58, -137], [60, -150], [65, -166], [70, -162]
  ],
  // Greenland
  [
    [82, -32], [78, -18], [70, -22], [60, -44], [66, -54], [76, -68], [82, -50], [82, -32]
  ],
  // South America
  [
    [11, -74], [10, -62], [5, -52], [-1, -48], [-5, -35], [-13, -38], [-23, -42],
    [-34, -53], [-42, -64], [-54, -68], [-52, -74], [-40, -73], [-22, -70],
    [-12, -77], [-4, -81], [4, -77], [11, -74]
  ],
  // Europe
  [
    [70, 26], [65, 25], [60, 22], [55, 20], [54, 14], [52, 5], [48, -4],
    [43, -9], [36, -6], [37, -1], [41, 2], [43, 6], [44, 12], [40, 18],
    [38, 22], [41, 29], [46, 31], [55, 32], [62, 30], [68, 18], [70, 26]
  ],
  // UK & Ireland
  [
    [58, -5], [57, -2], [53, 0], [51, 1], [50, -5], [54, -5], [58, -5]
  ],
  // Africa
  [
    [35, -6], [37, 10], [32, 15], [31, 32], [22, 37], [12, 44], [11, 51],
    [2, 45], [-10, 40], [-20, 35], [-28, 32], [-34, 24], [-34, 18],
    [-22, 14], [-12, 13], [-2, 9], [4, 7], [5, -4], [7, -12],
    [15, -17], [23, -16], [31, -10], [35, -6]
  ],
  // Madagascar
  [
    [-12, 49], [-18, 49], [-25, 47], [-24, 44], [-16, 45], [-12, 49]
  ],
  // Asia & India
  [
    [73, 42], [74, 80], [76, 105], [72, 135], [69, 172], [62, 168], [55, 160],
    [54, 140], [45, 136], [39, 128], [35, 128], [38, 122], [31, 122],
    [23, 117], [21, 107], [14, 109], [9, 105], [13, 100], [2, 103],
    [8, 98], [16, 97], [22, 91], [19, 85], [12, 80], [8, 77],
    [16, 73], [22, 69], [25, 62], [26, 56], [29, 48], [20, 41],
    [13, 44], [16, 54], [24, 58], [30, 48], [36, 36], [41, 29],
    [45, 38], [55, 40], [65, 42], [73, 42]
  ],
  // Japan
  [
    [45, 142], [42, 144], [38, 141], [35, 139], [33, 130], [35, 134], [40, 140], [45, 142]
  ],
  // Australia
  [
    [-12, 131], [-12, 137], [-16, 138], [-11, 142], [-18, 146], [-26, 153],
    [-35, 151], [-38, 145], [-35, 136], [-32, 126], [-34, 115], [-22, 114],
    [-16, 123], [-12, 131]
  ],
  // Indonesia / Southeast Asia Islands
  [
    [5, 96], [1, 103], [-6, 106], [-8, 115], [-6, 120], [1, 124], [6, 117], [5, 96]
  ],
  // Philippines
  [
    [18, 121], [14, 122], [8, 126], [6, 122], [13, 120], [18, 121]
  ],
  // New Zealand
  [
    [-35, 174], [-41, 176], [-46, 168], [-42, 171], [-37, 174], [-35, 174]
  ],
];

// Generate high-resolution equirectangular cyber halftone texture matching reference Earth
function createCyberEarthTexture() {
  const texW = 2048;
  const texH = 1024;

  // 1. Landmass mask canvas
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = texW;
  maskCanvas.height = texH;
  const mCtx = maskCanvas.getContext('2d');
  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, texW, texH);

  const lonToX = (lon) => ((lon + 180) / 360) * texW;
  const latToY = (lat) => ((90 - lat) / 180) * texH;

  mCtx.fillStyle = '#ffffff';
  CONTINENT_CONTOURS.forEach((poly) => {
    mCtx.beginPath();
    poly.forEach(([lat, lon], idx) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (idx === 0) mCtx.moveTo(x, y);
      else mCtx.lineTo(x, y);
    });
    mCtx.closePath();
    mCtx.fill();
  });

  const maskData = mCtx.getImageData(0, 0, texW, texH).data;

  // 2. Final Earth Texture Canvas
  const texCanvas = document.createElement('canvas');
  texCanvas.width = texW;
  texCanvas.height = texH;
  const ctx = texCanvas.getContext('2d');

  // Deep midnight cyber ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, texH);
  oceanGrad.addColorStop(0, '#041230');
  oceanGrad.addColorStop(0.5, '#030c22');
  oceanGrad.addColorStop(1, '#041230');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, texW, texH);

  // Faint ocean latitude/longitude grid lines
  ctx.strokeStyle = 'rgba(14, 116, 204, 0.16)';
  ctx.lineWidth = 1;
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = latToY(lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(texW, y);
    ctx.stroke();
  }
  for (let lon = -165; lon <= 180; lon += 15) {
    const x = lonToX(lon);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, texH);
    ctx.stroke();
  }

  // Subtle glowing landmass fill
  ctx.fillStyle = 'rgba(0, 145, 255, 0.18)';
  CONTINENT_CONTOURS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lat, lon], idx) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  });

  // Crisp fine digital halftone micro-dots inside continents
  const stepX = 6;
  const stepY = 6;
  for (let y = 0; y < texH; y += stepY) {
    const lat = 90 - (y / texH) * 180;
    // Compensate horizontal spacing near poles
    const latScale = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const adjStepX = Math.max(4, Math.round(stepX / latScale));

    for (let x = 0; x < texW; x += adjStepX) {
      const idx = (y * texW + x) * 4;
      if (maskData[idx] > 128) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    }
  }

  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Soft circular glowing star-node sprite for the geodesic orbital cage
function createStarGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(103, 232, 249, 0.95)');
  grad.addColorStop(0.5, 'rgba(0, 180, 255, 0.4)');
  grad.addColorStop(1, 'rgba(0, 180, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function CyberGlobe({ className = '', interactive = true }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 720;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 6, 252);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const globeGroup = new THREE.Group();
    globeGroup.rotation.x = 0.25;
    globeGroup.rotation.y = 2.05;
    scene.add(globeGroup);

    const GLOBE_RADIUS = 82;

    // 1. Textured Cyber Earth Sphere (fine halftone landmasses + glowing coastlines)
    const earthTexture = createCyberEarthTexture();
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMat = new THREE.MeshBasicMaterial({
      map: earthTexture,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // 2. Inner Horizon Rim Shader (creates the sharp electric-blue glowing edge around the Earth)
    const innerRimGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.003, 64, 64);
    const innerRimMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
          float glow = pow(rim, 3.6);
          gl_FragColor = vec4(0.0, 0.82, 1.0, glow * 0.95);
        }
      `,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const innerRimMesh = new THREE.Mesh(innerRimGeo, innerRimMat);
    scene.add(innerRimMesh);

    // 3. Outer Aqua Atmospheric Glow Shell
    const outerHaloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.06, 64, 64);
    const outerHaloMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.6);
          gl_FragColor = vec4(0.0, 0.78, 1.0, 1.0) * intensity * 0.95;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerHaloMat);
    scene.add(outerHaloMesh);

    // 4. Outer Geodesic Wireframe Network Shell + Glowing Vertex Nodes (Image 1 signature cage)
    const cageGroup = new THREE.Group();
    const cageGeo = new THREE.IcosahedronGeometry(GLOBE_RADIUS * 1.11, 2);
    const wireGeo = new THREE.WireframeGeometry(cageGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
    });
    const wireLines = new THREE.LineSegments(wireGeo, wireMat);
    cageGroup.add(wireLines);

    // Deduplicate geodesic vertex positions for glowing star-nodes
    const posAttr = cageGeo.getAttribute('position');
    const uniqueVerts = [];
    const seen = new Set();
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const key = `${vx.toFixed(1)},${vy.toFixed(1)},${vz.toFixed(1)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueVerts.push(new THREE.Vector3(vx, vy, vz));
      }
    }

    const starTexture = createStarGlowTexture();
    const starGeo = new THREE.BufferGeometry().setFromPoints(uniqueVerts);
    const starMat = new THREE.PointsMaterial({
      map: starTexture,
      size: 9.5,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    cageGroup.add(starPoints);
    scene.add(cageGroup);

    // 5. Interactive Drag-to-Rotate
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = globeGroup.rotation.x;
    let targetRotationY = globeGroup.rotation.y;
    let autoRotate = true;

    const onPointerDown = (e) => {
      isDragging = true;
      autoRotate = false;
      previousMousePosition = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.0045;
      targetRotationX += deltaY * 0.0045;
      targetRotationX = Math.max(-0.85, Math.min(0.85, targetRotationX));
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
      setTimeout(() => {
        if (!isDragging) autoRotate = true;
      }, 2500);
    };

    canvas.style.cursor = interactive ? 'grab' : 'default';
    if (interactive) {
      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    }

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 720;
      height = container.clientHeight || 720;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId;
    let time = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      time += 0.02;

      if (autoRotate) {
        targetRotationY += 0.0012;
      }
      globeGroup.rotation.y += (targetRotationY - globeGroup.rotation.y) * 0.08;
      globeGroup.rotation.x += (targetRotationX - globeGroup.rotation.x) * 0.08;

      // Subtle synced drift on outer geodesic network shell & gentle pulsing of connection points
      cageGroup.rotation.y = globeGroup.rotation.y * 0.65;
      cageGroup.rotation.x = globeGroup.rotation.x * 0.65;
      starMat.opacity = 0.72 + Math.sin(time * 1.4) * 0.22;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (interactive) {
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      }
      resizeObserver.disconnect();
      renderer.dispose();
      earthTexture.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      innerRimGeo.dispose();
      innerRimMat.dispose();
      outerHaloGeo.dispose();
      outerHaloMat.dispose();
      cageGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      starTexture.dispose();
      starGeo.dispose();
      starMat.dispose();
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      {/* Aqua Earth Shadow & Atmospheric Aura */}
      <div
        className="absolute pointer-events-none rounded-full"
        style={{
          width: '84%',
          height: '84%',
          boxShadow:
            '-32px -20px 130px 24px rgba(0, 212, 255, 0.36), 0 0 150px 35px rgba(14, 165, 233, 0.25)',
          background:
            'radial-gradient(circle at 46% 46%, rgba(0, 212, 255, 0.32) 0%, rgba(2, 132, 199, 0.16) 50%, rgba(4, 13, 33, 0) 76%)',
          filter: 'blur(32px)',
          transform: 'translate3d(0, 0, 0)',
          zIndex: 0,
        }}
      />

      <canvas
        ref={canvasRef}
        data-engine="three.js r185"
        className="relative z-10 block w-full h-full"
        style={{
          cursor: interactive ? 'grab' : 'default',
          pointerEvents: interactive ? 'auto' : 'none',
        }}
      />
    </div>
  );
}
