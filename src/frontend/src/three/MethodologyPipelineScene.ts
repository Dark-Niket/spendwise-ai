import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { FrameController } from '../hooks/useThreeCanvas';
import {
  addStudioLights,
  applyStudioEnvironment,
  createBrushedMetalMap,
  disposeObjectTree,
  type StudioLightRig,
} from './studio';
import type { ThreePalette } from './theme';

export type MethodologyStageIndex = 0 | 1 | 2 | 3;

const BASE_PITCH = 0.28;
const BASE_YAW = -0.22;

function createStageLabelTexture(
  code: string,
  title: string,
  bgHex: string,
  inkHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = accentHex;
    ctx.font = '700 42px "IBM Plex Mono", monospace';
    ctx.fillText(code, 34, 86);

    ctx.fillStyle = inkHex;
    ctx.font = '800 68px "Space Grotesk", sans-serif';
    ctx.fillText(title, 34, 198);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export class MethodologyPipelineScene implements FrameController {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rig: StudioLightRig;
  private root = new THREE.Group();

  private stageGroups: THREE.Group[] = [];
  private stageHighlightMats: THREE.MeshStandardMaterial[] = [];
  private stageLabelMats: { mat: THREE.MeshStandardMaterial; code: string; title: string }[] = [];
  private conduitMats: THREE.MeshStandardMaterial[] = [];
  private portfolioBars: THREE.Mesh[] = [];
  private agentBlades: THREE.Mesh[] = [];

  private activeStage: MethodologyStageIndex = 0;
  private pointer = { x: 0, y: 0 };
  private smooth = { x: 0, y: 0 };
  private targetCamX = 0;
  private time = 0;
  private lastNow = performance.now();
  private palette: ThreePalette;

  private chassisMat: THREE.MeshStandardMaterial;
  private glassMat: THREE.MeshPhysicalMaterial;

  constructor(canvas: HTMLCanvasElement, initialPalette: ThreePalette) {
    this.palette = initialPalette;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.5 : 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    applyStudioEnvironment(this.renderer, this.scene, 0.9);

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    this.camera.position.set(0, 1.85, 8.8);
    this.camera.lookAt(0, 0.02, 0);

    this.rig = addStudioLights(this.scene, this.palette, { castShadow: true, keyIntensity: 2.35 });

    const brushed = createBrushedMetalMap();
    this.chassisMat = new THREE.MeshStandardMaterial({
      color: this.palette.chassis,
      metalness: 0.72,
      roughness: 0.3,
      bumpMap: brushed,
      bumpScale: 0.008,
    });

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0.04,
      roughness: 0.08,
      transmission: 0.78,
      thickness: 0.45,
      ior: 1.48,
      transparent: true,
      opacity: 0.88,
    });

    this.buildPipeline();
    this.root.rotation.set(BASE_PITCH, BASE_YAW, 0);
    this.scene.add(this.root);
  }

  private buildPipeline() {
    // Base liquid-glass plinth (compact footprint so all 4 stages fit comfortably)
    const basePlinth = new THREE.Mesh(
      new RoundedBoxGeometry(6.3, 0.16, 2.15, 5, 0.06),
      this.chassisMat
    );
    basePlinth.position.set(0, -0.52, 0);
    basePlinth.receiveShadow = true;
    this.root.add(basePlinth);

    const stagePositions = [-2.16, -0.72, 0.72, 2.16];
    const getStageColors = (p: ThreePalette) => [
      p.accentGlow,
      p.success,
      p.warning,
      p.accent,
    ];
    const stageColors = getStageColors(this.palette);
    const stageMeta: { code: string; title: string; color: string }[] = [
      { code: '01 · INPUT', title: 'BRIEF PARSER', color: stageColors[0] },
      { code: '02 · SIGNALS', title: '3 AGENTS', color: stageColors[1] },
      { code: '03 · SOLVER', title: 'OPTIMIZER', color: stageColors[2] },
      { code: '04 · OUTPUT', title: 'PORTFOLIO', color: stageColors[3] },
    ];

    stageMeta.forEach((meta, idx) => {
      const group = new THREE.Group();
      group.position.set(stagePositions[idx], 0, 0);

      const accentMat = new THREE.MeshStandardMaterial({
        color: meta.color,
        emissive: meta.color,
        emissiveIntensity: idx === 0 ? 0.9 : 0.25,
        metalness: 0.45,
        roughness: 0.25,
      });
      this.stageHighlightMats.push(accentMat);

      // Stage pedestal
      const pad = new THREE.Mesh(
        new RoundedBoxGeometry(1.16, 0.13, 1.5, 4, 0.04),
        this.chassisMat
      );
      pad.position.y = -0.38;
      pad.castShadow = true;
      pad.receiveShadow = true;
      group.add(pad);

      // Front schematic nameplate
      const labelTex = createStageLabelTexture(
        meta.code,
        meta.title,
        this.palette.isDark ? '#0b1018' : '#18181b',
        '#ffffff',
        meta.color
      );
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.3,
        metalness: 0.12,
      });
      this.stageLabelMats.push({ mat: labelMat, code: meta.code, title: meta.title });
      const labelPlate = new THREE.Mesh(
        new RoundedBoxGeometry(1.04, 0.36, 0.05, 3, 0.02),
        labelMat
      );
      labelPlate.position.set(0, -0.22, 0.76);
      labelPlate.rotation.x = -0.28;
      group.add(labelPlate);

      if (idx === 0) {
        // Stage 1: Brief & Guardrails Glass Prism
        const prism = new THREE.Mesh(
          new RoundedBoxGeometry(0.95, 0.95, 0.72, 5, 0.12),
          this.glassMat
        );
        prism.position.y = 0.22;
        prism.castShadow = true;
        group.add(prism);

        const core = new THREE.Mesh(
          new RoundedBoxGeometry(0.46, 0.46, 0.36, 4, 0.06),
          accentMat
        );
        core.position.y = 0.22;
        group.add(core);
      } else if (idx === 1) {
        // Stage 2: Three Specialist Agent Blades (Trend, Intel, Auditor)
        const bladeOffsets = [-0.36, 0, 0.36];
        bladeOffsets.forEach((zOff, bIdx) => {
          const blade = new THREE.Mesh(
            new RoundedBoxGeometry(0.92, 0.24, 0.22, 4, 0.04),
            bIdx === 1 ? accentMat : this.glassMat
          );
          blade.position.set(0, 0.05 + bIdx * 0.28, zOff * 0.85);
          blade.castShadow = true;
          this.agentBlades.push(blade);
          group.add(blade);
        });
      } else if (idx === 2) {
        // Stage 3: Constrained Deterministic Optimizer Ring & Core
        const housing = new THREE.Mesh(
          new RoundedBoxGeometry(1.05, 0.92, 0.92, 5, 0.12),
          this.glassMat
        );
        housing.position.y = 0.22;
        group.add(housing);

        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.065, 16, 40),
          accentMat
        );
        torus.position.y = 0.22;
        torus.rotation.x = Math.PI * 0.25;
        group.add(torus);
      } else {
        // Stage 4: Calibrated Creator Allocation Bars + Interval Caps
        const heights = [0.88, 0.66, 0.52];
        const xOffsets = [-0.34, 0, 0.34];
        heights.forEach((h, barIdx) => {
          const bar = new THREE.Mesh(
            new RoundedBoxGeometry(0.24, h, 0.28, 4, 0.04),
            barIdx === 0 ? accentMat : this.glassMat
          );
          bar.position.set(xOffsets[barIdx], -0.3 + h / 2, 0);
          bar.castShadow = true;
          this.portfolioBars.push(bar);
          group.add(bar);
        });
      }

      this.stageGroups.push(group);
      this.root.add(group);
    });

    // TubeGeometry data conduits connecting Stage 1 -> 2 -> 3 -> 4
    for (let i = 0; i < 3; i++) {
      const startX = stagePositions[i] + 0.52;
      const endX = stagePositions[i + 1] - 0.52;
      const midX = (startX + endX) / 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(startX, 0.08, 0),
        new THREE.Vector3(midX, 0.28, 0.12),
        new THREE.Vector3(endX, 0.08, 0),
      ]);
      const conduitMat = new THREE.MeshStandardMaterial({
        color: this.palette.accentGlow,
        emissive: this.palette.accentGlow,
        emissiveIntensity: i === 0 ? 0.85 : 0.2,
        metalness: 0.5,
        roughness: 0.25,
      });
      this.conduitMats.push(conduitMat);

      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.036, 12, false), conduitMat);
      this.root.add(tube);
    }
  }

  setStage(stage: MethodologyStageIndex) {
    this.activeStage = stage;
    const targets = [-0.45, -0.15, 0.15, 0.45];
    this.targetCamX = targets[stage] ?? 0;

    this.stageHighlightMats.forEach((mat, idx) => {
      mat.emissiveIntensity = idx === stage ? 1.1 : 0.22;
    });
    this.conduitMats.forEach((mat, idx) => {
      mat.emissiveIntensity = idx < stage ? 0.9 : idx === stage ? 0.65 : 0.16;
    });
  }

  onPointer(nx: number, ny: number) {
    this.pointer.x = nx;
    this.pointer.y = ny;
  }

  updateTheme(palette: ThreePalette) {
    this.palette = palette;
    this.rig.applyTheme(palette);
    this.chassisMat.color.set(palette.chassis);
    this.glassMat.color.set(palette.isDark ? palette.accentGlow : '#ffffff');

    const stageColors = [palette.accentGlow, palette.success, palette.warning, palette.accent];
    this.stageHighlightMats.forEach((mat, idx) => {
      const c = stageColors[idx] ?? palette.accentGlow;
      mat.color.set(c);
      mat.emissive.set(c);
    });

    this.conduitMats.forEach((mat) => {
      mat.color.set(palette.accentGlow);
      mat.emissive.set(palette.accentGlow);
    });

    this.stageLabelMats.forEach((entry, idx) => {
      const c = stageColors[idx] ?? palette.accentGlow;
      const oldMap = entry.mat.map;
      entry.mat.map = createStageLabelTexture(
        entry.code,
        entry.title,
        palette.isDark ? '#0b1018' : '#18181b',
        '#ffffff',
        c
      );
      entry.mat.needsUpdate = true;
      oldMap?.dispose();
    });
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    const aspect = width / height;
    this.camera.aspect = aspect;
    // Keep all 4 stages framed cleanly at both desktop (~2.2:1) and mobile (~1.2:1) aspects
    this.camera.position.z = aspect < 1.85 ? 8.8 + (1.85 - aspect) * 4.2 : 8.8;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  render() {
    const now = performance.now();
    const dt = Math.min((now - this.lastNow) / 1000, 0.05);
    this.lastNow = now;
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.time += dt;
    this.smooth.x += (this.pointer.x - this.smooth.x) * 0.08;
    this.smooth.y += (this.pointer.y - this.smooth.y) * 0.08;

    this.camera.position.x += (this.targetCamX - this.camera.position.x) * 0.08;
    this.camera.lookAt(this.camera.position.x * 0.45, 0.1, 0);

    // Bounded pointer tilt (no runaway rotation)
    this.root.rotation.y = BASE_YAW + this.smooth.x * 0.22;
    this.root.rotation.x = BASE_PITCH - this.smooth.y * 0.12;

    if (!reducedMotion) {
      this.stageGroups.forEach((g, idx) => {
        const lift = idx === this.activeStage ? 0.14 + Math.sin(this.time * 2.2) * 0.03 : 0;
        g.position.y += (lift - g.position.y) * 0.1;
      });
      this.agentBlades.forEach((b, idx) => {
        b.position.x = Math.sin(this.time * 1.8 + idx * 1.1) * 0.04;
      });
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeObjectTree(this.scene);
    this.renderer.dispose();
  }
}
