import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { FrameController } from '../hooks/useThreeCanvas';
import {
  addStudioLights,
  applyStudioEnvironment,
  createBrushedMetalMap,
  createSignalBoardTexture,
  disposeObjectTree,
  drawLedgerScreen,
  type StudioLightRig,
} from './studio';
import type { ThreePalette } from './theme';

const BASE_PITCH = 0.24;
const BASE_YAW = -0.34;

export class BudgetEngineScene implements FrameController {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rig: StudioLightRig;
  private root = new THREE.Group();
  private screenGroup = new THREE.Group();
  private prismGroup = new THREE.Group();
  private satellites: THREE.Group[] = [];
  private conduits: THREE.Mesh[] = [];

  private pointer = { x: 0, y: 0 };
  private smooth = { x: 0, y: 0 };
  private scrollProgress = 0;
  private time = 0;
  private palette: ThreePalette;

  private screenCanvas: HTMLCanvasElement;
  private screenTexture: THREE.CanvasTexture;
  private lastScreenKey = '';

  // Theme-reactive materials
  private chassisMat: THREE.MeshStandardMaterial;
  private trimMat: THREE.MeshStandardMaterial;
  private accentMat: THREE.MeshStandardMaterial;
  private glassMat: THREE.MeshPhysicalMaterial;
  private satelliteMats: THREE.MeshStandardMaterial[] = [];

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
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    applyStudioEnvironment(this.renderer, this.scene, 0.8);

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    this.camera.position.set(0.25, 2.05, 6.4);
    this.camera.lookAt(0, 0.15, 0);

    this.rig = addStudioLights(this.scene, this.palette, { castShadow: true, keyIntensity: 2.4 });

    const brushedMap = createBrushedMetalMap();
    const pcbMap = createSignalBoardTexture('#101720', '#233549', this.palette.accentGlow);

    this.chassisMat = new THREE.MeshStandardMaterial({
      color: this.palette.chassis,
      metalness: 0.72,
      roughness: 0.34,
      bumpMap: brushedMap,
      bumpScale: 0.008,
    });

    this.trimMat = new THREE.MeshStandardMaterial({
      color: this.palette.chassisTrim,
      metalness: 0.85,
      roughness: 0.24,
    });

    this.accentMat = new THREE.MeshStandardMaterial({
      color: this.palette.accent,
      emissive: this.palette.accentGlow,
      emissiveIntensity: 0.65,
      metalness: 0.4,
      roughness: 0.25,
    });

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0.05,
      roughness: 0.08,
      transmission: 0.65,
      transparent: true,
      opacity: 0.82,
      ior: 1.48,
      thickness: 0.12,
    });

    // 1. Machined Anodized Base Plinth
    const baseGeo = new RoundedBoxGeometry(3.4, 0.24, 2.2, 4, 0.06);
    const baseMesh = new THREE.Mesh(baseGeo, this.chassisMat);
    baseMesh.position.y = -0.68;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    this.root.add(baseMesh);

    // Recessed PCB inlay on base
    const pcbGeo = new RoundedBoxGeometry(2.8, 0.05, 1.7, 2, 0.02);
    const pcbMat = new THREE.MeshStandardMaterial({
      map: pcbMap,
      metalness: 0.25,
      roughness: 0.6,
    });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.position.y = -0.55;
    this.root.add(pcbMesh);

    // 2. Central Hexagonal Optimizer Prism (Beveled ExtrudeGeometry)
    const hexShape = new THREE.Shape();
    const radius = 0.56;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    hexGeo.center();
    const hexFrame = new THREE.Mesh(hexGeo, this.trimMat);
    hexFrame.rotation.x = Math.PI / 2;
    hexFrame.castShadow = true;
    this.prismGroup.add(hexFrame);

    // Glowing core disc inside prism
    const coreGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.28, 24);
    const coreMesh = new THREE.Mesh(coreGeo, this.accentMat);
    this.prismGroup.add(coreMesh);

    this.prismGroup.position.set(0, -0.18, 0.15);
    this.root.add(this.prismGroup);

    // 3. Floating Glass Telemetry Display
    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 640;
    this.screenCanvas.height = 460;
    drawLedgerScreen(this.screenCanvas, this.palette, 0);
    this.screenTexture = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTexture.colorSpace = THREE.SRGBColorSpace;
    this.screenTexture.anisotropy = 4;

    const frameGeo = new RoundedBoxGeometry(2.55, 1.72, 0.1, 4, 0.04);
    const frameMesh = new THREE.Mesh(frameGeo, this.chassisMat);
    frameMesh.castShadow = true;
    this.screenGroup.add(frameMesh);

    const bezelGeo = new RoundedBoxGeometry(2.42, 1.6, 0.02, 2, 0.01);
    const screenMat = new THREE.MeshStandardMaterial({
      map: this.screenTexture,
      emissiveMap: this.screenTexture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.1,
    });
    const screenFace = new THREE.Mesh(bezelGeo, screenMat);
    screenFace.position.z = 0.052;
    this.screenGroup.add(screenFace);

    // Machined tilt-stand arm connecting base to screen
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.56, -0.6),
      new THREE.Vector3(0, -0.1, -0.78),
      new THREE.Vector3(0, 0.45, -0.45),
    ]);
    const armGeo = new THREE.TubeGeometry(armCurve, 20, 0.045, 12, false);
    const armMesh = new THREE.Mesh(armGeo, this.trimMat);
    this.root.add(armMesh);

    this.screenGroup.position.set(0, 0.52, -0.35);
    this.screenGroup.rotation.x = -0.18;
    this.root.add(this.screenGroup);

    // 4. Three Sculpted Agent Nodes + Data Conduits
    const agentColors = [this.palette.accent, this.palette.success, this.palette.warning];
    const agentAnchors = [
      new THREE.Vector3(-1.35, -0.05, 0.55),
      new THREE.Vector3(0, 0.02, 0.92),
      new THREE.Vector3(1.35, -0.05, 0.55),
    ];

    agentAnchors.forEach((pos, idx) => {
      const nodeGroup = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: agentColors[idx],
        emissive: agentColors[idx],
        emissiveIntensity: 0.45,
        metalness: 0.55,
        roughness: 0.22,
      });
      this.satelliteMats.push(mat);

      const podGeo = new RoundedBoxGeometry(0.36, 0.18, 0.36, 3, 0.04);
      const pod = new THREE.Mesh(podGeo, this.trimMat);
      pod.castShadow = true;
      nodeGroup.add(pod);

      const jewelGeo = new THREE.OctahedronGeometry(0.11, 1);
      const jewel = new THREE.Mesh(jewelGeo, mat);
      jewel.position.y = 0.16;
      nodeGroup.add(jewel);

      const collarGeo = new THREE.TorusGeometry(0.18, 0.018, 12, 28);
      const collar = new THREE.Mesh(collarGeo, this.glassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.09;
      nodeGroup.add(collar);

      nodeGroup.position.copy(pos);
      this.satellites.push(nodeGroup);
      this.root.add(nodeGroup);

      // Conduit curve to central prism
      const curve = new THREE.CatmullRomCurve3([
        pos.clone().add(new THREE.Vector3(0, -0.06, 0)),
        new THREE.Vector3(pos.x * 0.45, -0.46, pos.z * 0.45),
        new THREE.Vector3(0, -0.28, 0.15),
      ]);
      const conduitGeo = new THREE.TubeGeometry(curve, 24, 0.02, 10, false);
      const conduit = new THREE.Mesh(conduitGeo, mat);
      this.conduits.push(conduit);
      this.root.add(conduit);
    });

    // Resting 3/4 isometric orientation
    this.root.rotation.set(BASE_PITCH, BASE_YAW, 0);
    this.scene.add(this.root);
  }

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    const bucket = `${this.palette.id}:${Math.round(this.scrollProgress * 20)}`;
    if (bucket !== this.lastScreenKey) {
      this.lastScreenKey = bucket;
      drawLedgerScreen(this.screenCanvas, this.palette, this.scrollProgress);
      this.screenTexture.needsUpdate = true;
    }
  }

  setTheme(next: ThreePalette) {
    this.palette = next;
    this.rig.applyTheme(next);
    this.chassisMat.color.set(next.chassis);
    this.trimMat.color.set(next.chassisTrim);
    this.accentMat.color.set(next.accent);
    this.accentMat.emissive.set(next.accentGlow);

    const colors = [next.accent, next.success, next.warning];
    this.satelliteMats.forEach((m, i) => {
      m.color.set(colors[i]);
      m.emissive.set(colors[i]);
    });

    this.lastScreenKey = '';
    this.setScrollProgress(this.scrollProgress);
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

    const scrollYaw = this.scrollProgress * 0.48;
    const scrollLift = this.scrollProgress * 0.28;

    // Bounded pointer parallax
    this.root.rotation.y = BASE_YAW + scrollYaw + this.smooth.x * 0.36;
    this.root.rotation.x = BASE_PITCH - this.smooth.y * 0.2;

    // Interactive cursor light follows pointer
    this.rig.cursorLight.position.x = this.smooth.x * 3.0;
    this.rig.cursorLight.position.y = 1.6 + this.smooth.y * 1.4;

    // Subtle breathing + scroll separation on prism & satellites
    this.prismGroup.rotation.y = this.time * 0.35;
    this.prismGroup.position.y = -0.18 + scrollLift * 0.65;
    this.screenGroup.position.y = 0.52 + scrollLift * 0.35;

    this.satellites.forEach((sat, idx) => {
      const phase = this.time * 1.4 + idx * 2.1;
      sat.position.y = (idx === 1 ? 0.02 : -0.05) + Math.sin(phase) * 0.045 + scrollLift * 0.4;
      sat.children[1].rotation.y = this.time * 0.9 + idx;
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeObjectTree(this.scene);
    this.renderer.dispose();
  }
}
