import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ThreePalette } from './theme';

const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

/**
 * Generates and caches a studio PMREM environment map per WebGLRenderer so
 * machined metallic surfaces have crisp studio reflections.
 */
export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  intensity = 0.78
) {
  let tex = envCache.get(renderer);
  if (!tex) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new RoomEnvironment();
    tex = pmrem.fromScene(envScene, 0.04).texture;
    envScene.dispose();
    pmrem.dispose();
    envCache.set(renderer, tex);
  }
  scene.environment = tex;
  scene.environmentIntensity = intensity;
}

export interface StudioLightRig {
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  cursorLight: THREE.PointLight;
  applyTheme: (palette: ThreePalette, factor?: number) => void;
}

export function addStudioLights(
  scene: THREE.Scene,
  palette: ThreePalette,
  options?: { castShadow?: boolean; keyIntensity?: number }
): StudioLightRig {
  const castShadow = options?.castShadow ?? false;
  const keyBase = options?.keyIntensity ?? 2.3;

  const hemi = new THREE.HemisphereLight(palette.ambient, palette.desk, 0.9);
  const key = new THREE.DirectionalLight(palette.keyLight, keyBase);
  key.position.set(-3.8, 6.2, 5.2);
  if (castShadow) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
  }

  const fill = new THREE.DirectionalLight(palette.ambient, 0.7);
  fill.position.set(4.5, 2.5, 3.8);

  const rim = new THREE.DirectionalLight(palette.rimLight, 1.45);
  rim.position.set(3.8, 3.2, -4.4);

  const cursorLight = new THREE.PointLight(palette.accentGlow, 1.2, 9, 1.6);
  cursorLight.position.set(0, 1.8, 3.2);

  scene.add(hemi, key, fill, rim, cursorLight);

  return {
    hemi,
    key,
    fill,
    rim,
    cursorLight,
    applyTheme(next: ThreePalette, factor = 1) {
      hemi.color.set(next.ambient);
      hemi.groundColor.set(next.desk);
      hemi.intensity = 0.9 * (0.65 + 0.35 * factor);
      key.color.set(next.keyLight);
      key.intensity = keyBase * factor;
      fill.color.set(next.ambient);
      fill.intensity = 0.7 * factor;
      rim.color.set(next.rimLight);
      rim.intensity = 1.45 * (0.75 + 0.25 * factor);
      cursorLight.color.set(next.accentGlow);
    },
  };
}

/** Procedural brushed anodized metal bump/roughness map. */
export function createBrushedMetalMap(width = 256, height = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, width, height);

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < height; y++) {
    const shade = 112 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, width, 1);
  }
  for (let i = 0; i < 400; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 24 + rand() * 88;
    const a = 0.04 + rand() * 0.08;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Procedural PCB / signal trace texture for internal 3D hardware modules. */
export function createSignalBoardTexture(
  baseColor = '#11191f',
  traceColor = '#25394a',
  viaColor = '#60a5fa'
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = traceColor;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 16; i++) {
    const y0 = 36 + i * 28;
    const bend = 110 + ((i * 73) % 240);
    const dy = (i % 2 === 0 ? 1 : -1) * 18;
    ctx.beginPath();
    ctx.moveTo(16, y0);
    ctx.lineTo(bend, y0);
    ctx.lineTo(bend + 22, y0 + dy);
    ctx.lineTo(size - 24, y0 + dy);
    ctx.stroke();

    ctx.fillStyle = viaColor;
    ctx.beginPath();
    ctx.arc(bend - 10, y0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Draws the live SpendWise Campaign Allocation Telemetry screen onto a CanvasTexture.
 * Called only when theme or quantized scroll progress changes.
 */
export function drawLedgerScreen(
  canvas: HTMLCanvasElement,
  palette: ThreePalette,
  scrollProgress: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = palette.isDark ? '#0b1018' : '#111827';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = palette.accentGlow;
  ctx.beginPath();
  ctx.arc(28, 27, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('SPENDWISE // OPTIMIZER v3', 46, 33);

  const stageLabel =
    scrollProgress < 0.33
      ? 'STAGE 01 · BRIEF PARSE'
      : scrollProgress < 0.66
        ? 'STAGE 02 · 3-AGENT AUDIT'
        : 'STAGE 03 · ALLOCATION LOCKED';
  ctx.fillStyle = palette.success;
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText(stageLabel, w - 255, 32);

  // Portfolio total
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px sans-serif';
  ctx.fillText('ALLOCATED PORTFOLIO (INR)', 28, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 34px "IBM Plex Mono", monospace';
  ctx.fillText('₹9,60,000', 28, 132);

  ctx.fillStyle = palette.warning;
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('BUFFER: ₹40,000  ·  3 CREATORS', 260, 128);

  // Animated creator bars
  const rows = [
    { id: 'Creator-012', cat: 'Howto & Style', share: 0.86, point: 0.58, amt: '₹3,20,000' },
    { id: 'Creator-047', cat: 'Education', share: 0.72, point: 0.52, amt: '₹2,40,000' },
    { id: 'Creator-108', cat: 'Howto & Style', share: 0.64, point: 0.48, amt: '₹2,20,000' },
    { id: 'Creator-189', cat: 'Beauty & Care', share: 0.52, point: 0.41, amt: '₹1,80,000' },
  ];

  const barMaxW = w - 220;
  const animFactor = 0.65 + 0.35 * Math.min(1, scrollProgress * 1.6 + 0.25);

  rows.forEach((row, idx) => {
    const y = 178 + idx * 74;
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(row.id, 28, y);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 13px sans-serif';
    ctx.fillText(row.cat, 28, y + 20);

    // Track
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(180, y - 8, barMaxW, 10);

    // Confidence interval fill
    const fillW = barMaxW * row.share * animFactor;
    ctx.fillStyle = palette.accentGlow;
    ctx.globalAlpha = 0.32;
    ctx.fillRect(180, y - 8, fillW, 10);
    ctx.globalAlpha = 1;

    // Point estimate dot
    const ptX = 180 + barMaxW * row.point * animFactor;
    ctx.fillStyle = palette.accentGlow;
    ctx.beginPath();
    ctx.arc(ptX, y - 3, 6, 0, Math.PI * 2);
    ctx.fill();

    // Amount
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(row.amt, w - 122, y + 2);
  });
}

/** Recursively disposes geometries, materials, and texture maps on a Three.js object tree. */
export function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (mat) {
      const materials = Array.isArray(mat) ? mat : [mat];
      for (const m of materials) {
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.bumpMap?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        std.alphaMap?.dispose();
        std.emissiveMap?.dispose();
        m.dispose();
      }
    }
  });
}
