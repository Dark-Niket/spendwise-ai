import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { FrameController } from '../hooks/useThreeCanvas';
import type { CreatorRecommendation } from '../types/api';
import {
  addStudioLights,
  applyStudioEnvironment,
  createBrushedMetalMap,
  disposeObjectTree,
  type StudioLightRig,
} from './studio';
import type { ThreePalette } from './theme';

const BASE_PITCH = 0.28;
const BASE_YAW = -0.22;

interface ColumnHandle {
  group: THREE.Group;
  innerMesh: THREE.Mesh;
  outerMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  targetHeight: number;
  currentHeight: number;
}

export class PortfolioBarsScene implements FrameController {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rig: StudioLightRig;
  private root = new THREE.Group();
  private columnsGroup = new THREE.Group();
  private columns: ColumnHandle[] = [];

  private pointer = { x: 0, y: 0 };
  private smooth = { x: 0, y: 0 };
  private scrollProgress = 0;
  private time = 0;
  private palette: ThreePalette;
  private hoveredIndex = -1;

  private baseMat: THREE.MeshStandardMaterial;
  private trimMat: THREE.MeshStandardMaterial;
  private glassMat: THREE.MeshPhysicalMaterial;

  constructor(
    canvas: HTMLCanvasElement,
    initialPalette: ThreePalette,
    recommendations: CreatorRecommendation[]
  ) {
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
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    applyStudioEnvironment(this.renderer, this.scene, 0.82);

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    this.camera.position.set(0, 1.85, 6.2);
    this.camera.lookAt(0, 0.15, 0);

    this.rig = addStudioLights(this.scene, this.palette, { keyIntensity: 2.2 });

    const brushed = createBrushedMetalMap();
    this.baseMat = new THREE.MeshStandardMaterial({
      color: this.palette.chassis,
      metalness: 0.76,
      roughness: 0.32,
      bumpMap: brushed,
      bumpScale: 0.008,
    });

    this.trimMat = new THREE.MeshStandardMaterial({
      color: this.palette.chassisTrim,
      metalness: 0.86,
      roughness: 0.22,
    });

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0.04,
      roughness: 0.1,
      transmission: 0.6,
      transparent: true,
      opacity: 0.42,
      ior: 1.45,
      thickness: 0.15,
    });

    // Machined anodized stage deck
    const deck = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.18, 1.8, 4, 0.05), this.baseMat);
    deck.position.y = -0.78;
    this.root.add(deck);

    this.root.add(this.columnsGroup);
    this.setRecommendations(recommendations);

    this.root.rotation.set(BASE_PITCH, BASE_YAW, 0);
    this.scene.add(this.root);
  }

  setRecommendations(recommendations: CreatorRecommendation[]) {
    // Clean old columns
    disposeObjectTree(this.columnsGroup);
    this.columnsGroup.clear();
    this.columns = [];

    const items = recommendations.slice(0, 8);
    if (items.length === 0) return;

    const maxAlloc = Math.max(...items.map((r) => r.allocation_inr), 1);
    const spacing = Math.min(0.74, 3.8 / Math.max(items.length, 1));
    const startX = -((items.length - 1) * spacing) / 2;

    items.forEach((rec, idx) => {
      const ratio = rec.allocation_inr / maxAlloc;
      const targetHeight = 0.45 + ratio * 1.45;
      const outerHeight = targetHeight + 0.28;

      const colGroup = new THREE.Group();
      colGroup.position.set(startX + idx * spacing, -0.68, 0);

      // Chamfered lathe pedestal
      const pedPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.24, 0),
        new THREE.Vector2(0.21, 0.08),
        new THREE.Vector2(0.18, 0.08),
        new THREE.Vector2(0.01, 0.08),
      ];
      const ped = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 24), this.trimMat);
      colGroup.add(ped);

      // Glowing inner allocation core
      const color =
        idx === 0
          ? this.palette.accentGlow
          : rec.audit.risk_level !== 'low'
            ? this.palette.warning
            : this.palette.success;

      const innerMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.42,
        metalness: 0.35,
        roughness: 0.25,
      });
      const innerGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 20);
      innerGeo.translate(0, 0.5, 0);
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.position.y = 0.08;
      innerMesh.scale.y = 0.05;
      colGroup.add(innerMesh);

      // Translucent glass confidence sleeve
      const outerGeo = new THREE.CylinderGeometry(0.17, 0.17, outerHeight, 24);
      outerGeo.translate(0, outerHeight / 2, 0);
      const outerMesh = new THREE.Mesh(outerGeo, this.glassMat);
      outerMesh.position.y = 0.08;
      colGroup.add(outerMesh);

      // Top collar ring
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 10, 24), this.trimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.08 + outerHeight;
      colGroup.add(ring);

      this.columnsGroup.add(colGroup);
      this.columns.push({
        group: colGroup,
        innerMesh,
        outerMesh,
        ringMesh: ring,
        targetHeight,
        currentHeight: 0.05,
      });
    });
  }

  setHoveredIndex(index: number) {
    this.hoveredIndex = index;
  }

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  setTheme(next: ThreePalette) {
    this.palette = next;
    this.rig.applyTheme(next);
    this.baseMat.color.set(next.chassis);
    this.trimMat.color.set(next.chassisTrim);
  }

  onPointer(nx: number, ny: number) {
    this.pointer.x = nx;
    this.pointer.y = ny;
  }

  resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  render() {
    this.time += 0.016;
    this.smooth.x += (this.pointer.x - this.smooth.x) * 0.08;
    this.smooth.y += (this.pointer.y - this.smooth.y) * 0.08;

    this.root.rotation.y = BASE_YAW + this.scrollProgress * 0.28 + this.smooth.x * 0.34;
    this.root.rotation.x = BASE_PITCH - this.smooth.y * 0.16;

    this.rig.cursorLight.position.x = this.smooth.x * 3.2;
    this.rig.cursorLight.position.y = 1.6 + this.smooth.y * 1.2;

    this.columns.forEach((col, idx) => {
      col.currentHeight += (col.targetHeight - col.currentHeight) * 0.1;
      const pulse = 1 + Math.sin(this.time * 2.2 + idx * 0.7) * 0.02;
      const hoverBoost = idx === this.hoveredIndex ? 1.12 : 1;
      col.innerMesh.scale.y = col.currentHeight * pulse * hoverBoost;
      const mat = col.innerMesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = idx === this.hoveredIndex ? 0.95 : 0.42;
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeObjectTree(this.scene);
    this.renderer.dispose();
  }
}
