import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { FrameController } from '../hooks/useThreeCanvas';
import {
  addStudioLights,
  applyStudioEnvironment,
  createBrushedMetalMap,
  createSignalBoardTexture,
  disposeObjectTree,
  type StudioLightRig,
} from './studio';
import type { ThreePalette } from './theme';

export type AgentModuleId = 'trend-scout' | 'influencer-intel' | 'campaign-auditor';

const BASE_PITCH = 0.38;
const BASE_YAW = -0.42;

export class AgentModuleScene implements FrameController {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rig: StudioLightRig;
  private root = new THREE.Group();
  private spinner: THREE.Object3D | null = null;

  private pointer = { x: 0, y: 0 };
  private smooth = { x: 0, y: 0 };
  private time = 0;

  private chassisMat: THREE.MeshStandardMaterial;
  private trimMat: THREE.MeshStandardMaterial;
  private accentMat: THREE.MeshStandardMaterial;

  constructor(canvas: HTMLCanvasElement, agentId: AgentModuleId, palette: ThreePalette) {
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
    applyStudioEnvironment(this.renderer, this.scene, 0.85);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
    this.camera.position.set(0, 0.65, 4.2);
    this.camera.lookAt(0, 0, 0);

    this.rig = addStudioLights(this.scene, palette, { keyIntensity: 2.2 });

    const brushed = createBrushedMetalMap();
    const agentColor =
      agentId === 'trend-scout'
        ? palette.accentGlow
        : agentId === 'influencer-intel'
          ? palette.success
          : palette.warning;

    this.chassisMat = new THREE.MeshStandardMaterial({
      color: palette.chassis,
      metalness: 0.78,
      roughness: 0.3,
      bumpMap: brushed,
      bumpScale: 0.008,
    });

    this.trimMat = new THREE.MeshStandardMaterial({
      color: palette.chassisTrim,
      metalness: 0.88,
      roughness: 0.22,
    });

    this.accentMat = new THREE.MeshStandardMaterial({
      color: agentColor,
      emissive: agentColor,
      emissiveIntensity: 0.65,
      metalness: 0.45,
      roughness: 0.2,
    });

    if (agentId === 'trend-scout') {
      this.buildTrendScout();
    } else if (agentId === 'influencer-intel') {
      this.buildInfluencerIntel(agentColor);
    } else {
      this.buildCampaignAuditor();
    }

    this.root.rotation.set(BASE_PITCH, BASE_YAW, 0);
    this.scene.add(this.root);
  }

  private buildTrendScout() {
    // Machined parabolic signal-sweep dish (LatheGeometry) + gimbal yoke + coaxial feed
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.18, 1.5, 3, 0.05), this.chassisMat);
    base.position.y = -0.68;
    this.root.add(base);

    const points = [
      new THREE.Vector2(0.02, 0),
      new THREE.Vector2(0.32, 0.04),
      new THREE.Vector2(0.64, 0.16),
      new THREE.Vector2(0.86, 0.36),
      new THREE.Vector2(0.88, 0.41),
      new THREE.Vector2(0.82, 0.42),
      new THREE.Vector2(0.02, 0.06),
    ];
    const dishGeo = new THREE.LatheGeometry(points, 36);
    const dishGroup = new THREE.Group();
    const dish = new THREE.Mesh(dishGeo, this.trimMat);
    dishGroup.add(dish);

    // Coaxial feed mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.65, 16), this.chassisMat);
    mast.position.y = 0.35;
    dishGroup.add(mast);

    const emitter = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), this.accentMat);
    emitter.position.y = 0.72;
    dishGroup.add(emitter);

    const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.016, 12, 36), this.accentMat);
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 0.48;
    dishGroup.add(waveRing);

    dishGroup.rotation.x = 0.35;
    this.spinner = dishGroup;
    this.root.add(dishGroup);
  }

  private buildInfluencerIntel(accentHex: string) {
    // Machined silicon & copper inference blade with InstancedMesh contact pins
    const pcbTex = createSignalBoardTexture('#0f1a16', '#1e3a2f', accentHex);
    const pcbMat = new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.55, metalness: 0.2 });

    const carrier = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.1, 1.35, 3, 0.03), pcbMat);
    carrier.position.y = -0.15;
    this.root.add(carrier);

    // Beveled aluminum heatsink shroud + fins
    const shroud = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.22, 0.95, 3, 0.04), this.chassisMat);
    shroud.position.y = 0.04;
    this.root.add(shroud);

    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.14, 0.045, 2, 0.012), this.trimMat);
      fin.position.set(0, 0.2, i * 0.11);
      this.root.add(fin);
    }

    // Glowing silicon die core on top
    const die = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.06, 0.36, 2, 0.015), this.accentMat);
    die.position.y = 0.29;
    this.spinner = die;
    this.root.add(die);

    // Exact InstancedMesh gold contact pins along front & back edge (16 pins)
    const pinCount = 16;
    const pinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 10);
    const pins = new THREE.InstancedMesh(pinGeo, this.trimMat, pinCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pinCount; i++) {
      const row = i < 8 ? -0.6 : 0.6;
      const col = (i % 8) - 3.5;
      dummy.position.set(col * 0.19, -0.22, row);
      dummy.updateMatrix();
      pins.setMatrixAt(i, dummy.matrix);
    }
    pins.instanceMatrix.needsUpdate = true;
    this.root.add(pins);
  }

  private buildCampaignAuditor() {
    // Precision optical inspection prism + calibrated vernier rings
    const pedestal = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.16, 1.5, 3, 0.05), this.chassisMat);
    pedestal.position.y = -0.62;
    this.root.add(pedestal);

    const hexShape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * 0.62;
      const y = Math.sin(a) * 0.62;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const housingGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    housingGeo.center();
    const housing = new THREE.Mesh(housingGeo, this.trimMat);
    this.root.add(housing);

    const reticleGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 14, 36), this.chassisMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 12, 32), this.accentMat);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), this.accentMat);
    reticleGroup.add(outerRing, innerRing, core);
    reticleGroup.position.z = 0.18;
    this.spinner = reticleGroup;
    this.root.add(reticleGroup);
  }

  setTheme(palette: ThreePalette) {
    this.rig.applyTheme(palette);
    this.chassisMat.color.set(palette.chassis);
    this.trimMat.color.set(palette.chassisTrim);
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

    this.root.rotation.y = BASE_YAW + this.smooth.x * 0.44;
    this.root.rotation.x = BASE_PITCH - this.smooth.y * 0.24;

    if (this.spinner) {
      this.spinner.rotation.y = this.time * 0.45;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeObjectTree(this.scene);
    this.renderer.dispose();
  }
}
