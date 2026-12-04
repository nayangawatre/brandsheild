import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import worldCountries from 'world-atlas/countries-110m.json';

// Decode real Natural Earth country & continent polygons once
const COUNTRIES_GEO = feature(worldCountries, worldCountries.objects.countries);

// Trace a GeoJSON polygon (handling antimeridian crossings & polar ring safely)
function traceGeoPolygon(ctx, rings, texW, texH) {
  const lonToX = (lon) => ((lon + 180) / 360) * texW;
  const latToY = (lat) => ((90 - lat) / 180) * texH;

  rings.forEach((ring) => {
    if (!ring || ring.length === 0) return;

    let minLon = Infinity;
    let maxLon = -Infinity;
    for (let i = 0; i < ring.length; i++) {
      if (ring[i][0] < minLon) minLon = ring[i][0];
      if (ring[i][0] > maxLon) maxLon = ring[i][0];
    }

    const isPolarCap = maxLon - minLon > 350 && ring.every(([, lat]) => lat < -50);
    if (isPolarCap) {
      ctx.moveTo(lonToX(ring[0][0]), latToY(ring[0][1]));
      for (let i = 1; i < ring.length; i++) {
        const [prevLon] = ring[i - 1];
        const [lon, lat] = ring[i];
        if (Math.abs(lon - prevLon) > 180) {
          ctx.lineTo(lonToX(prevLon), texH);
          ctx.lineTo(lonToX(lon), texH);
        }
        ctx.lineTo(lonToX(lon), latToY(lat));
      }
      ctx.closePath();
      return;
    }

    const unwrapped = [ring[0]];
    for (let i = 1; i < ring.length; i++) {
      let [lon, lat] = ring[i];
      const prevLon = unwrapped[i - 1][0];
      while (lon - prevLon > 180) lon -= 360;
      while (lon - prevLon < -180) lon += 360;
      unwrapped.push([lon, lat]);
    }

    [-texW, 0, texW].forEach((offsetX) => {
      ctx.moveTo(lonToX(unwrapped[0][0]) + offsetX, latToY(unwrapped[0][1]));
      for (let i = 1; i < unwrapped.length; i++) {
        ctx.lineTo(lonToX(unwrapped[i][0]) + offsetX, latToY(unwrapped[i][1]));
      }
      ctx.closePath();
    });
  });
}

function drawWorldLandmasses(ctx, texW, texH) {
  ctx.beginPath();
  COUNTRIES_GEO.features.forEach((feat) => {
    const geom = feat.geometry;
    if (!geom) return;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    polys.forEach((rings) => traceGeoPolygon(ctx, rings, texW, texH));
  });
  ctx.fill('evenodd');
}

// Generate high-resolution equirectangular cyber halftone texture with real countries & continents
function createCyberEarthTexture() {
  const texW = 2048;
  const texH = 1024;

  // 1. Real-world landmass mask canvas
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = texW;
  maskCanvas.height = texH;
  const mCtx = maskCanvas.getContext('2d');
  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, texW, texH);

  const lonToX = (lon) => ((lon + 180) / 360) * texW;
  const latToY = (lat) => ((90 - lat) / 180) * texH;

  mCtx.fillStyle = '#ffffff';
  drawWorldLandmasses(mCtx, texW, texH);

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
  drawWorldLandmasses(ctx, texW, texH);

  // Crisp fine digital halftone micro-dots inside real country & continent shapes
  const stepX = 5;
  const stepY = 5;
  for (let y = 0; y < texH; y += stepY) {
    const lat = 90 - (y / texH) * 180;
    // Compensate horizontal spacing near poles
    const latScale = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const adjStepX = Math.max(4, Math.round(stepX / latScale));

    for (let x = 0; x < texW; x += adjStepX) {
      const idx = (y * texW + x) * 4;
      if (maskData[idx] > 128) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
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
