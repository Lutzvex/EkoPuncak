import {
  type MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  VRM,
  VRMExpressionPresetName,
  VRMHumanBoneName,
  VRMLoaderPlugin,
  VRMUtils,
} from "@pixiv/three-vrm";
import {
  AlertCircle,
  AudioLines,
  Loader2,
  MessageSquareText,
  MonitorOff,
  RotateCcw,
} from "lucide-react";
import {
  CHARACTER_PROFILES,
  CharacterId,
  ExpressionName,
  GestureCue,
  GestureCueType,
  LIP_SYNC_VOWELS,
  LOW_ENERGY_THRESHOLD,
  LipSyncVowel,
  OutfitId,
  StudyAmbienceTheme,
  getOutfitMetadata,
} from "../types/soluna";
import { getModelPath } from "../lib/storage";
import type { GeminiLiveStatus } from "../hooks/useGeminiLive";

type VrmStageStatus = "loading" | "loaded" | "error";
type WebGlFallbackReason = "unsupported" | "context_lost" | null;

interface VrmStageProps {
  character: CharacterId;
  outfit: OutfitId;
  ambienceTheme?: StudyAmbienceTheme;
  liteMode?: boolean;
  energy?: number;
  voiceStatus?: GeminiLiveStatus;
  isVoiceSpeaking?: boolean;
  expression: ExpressionName;
  expressionIntensity?: number;
  gestureCueRef?: MutableRefObject<GestureCue | null>;
  mouthLevelRef?: MutableRefObject<number>;
  isSpeakingRef?: MutableRefObject<boolean>;
  onAutoEnableLiteMode?: (avgFps: number) => void;
  onOpenTextTutor?: () => void;
}

interface LoadResultState {
  key: string;
  status: Exclude<VrmStageStatus, "loading">;
  detail?: string;
}

const EXPRESSION_PRESET_MAP: Record<ExpressionName, VRMExpressionPresetName> = {
  neutral: VRMExpressionPresetName.Neutral,
  happy: VRMExpressionPresetName.Happy,
  angry: VRMExpressionPresetName.Angry,
  sad: VRMExpressionPresetName.Sad,
  relaxed: VRMExpressionPresetName.Relaxed,
  surprised: VRMExpressionPresetName.Surprised,
};

const EXPRESSION_KEYS: ExpressionName[] = [
  "neutral",
  "happy",
  "angry",
  "sad",
  "relaxed",
  "surprised",
];

interface StageThemePalette {
  ambientColor: number;
  ambientIntensity: number;
  hemiSkyColor: number;
  hemiGroundColor: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  keyPosition: [number, number, number];
  fillColor: number;
  fillIntensity: number;
  rimColorOverride: number | null;
  rimIntensity: number;
  fogColor: number;
  fogDensity: number;
  floorColor: number;
  bokehColor: number;
  bokehOpacity: number;
}

const STAGE_THEME_PALETTES: Record<StudyAmbienceTheme, StageThemePalette> = {
  morning: {
    ambientColor: 0xcfe8fb,
    ambientIntensity: 0.22,
    hemiSkyColor: 0xe8f3fc,
    hemiGroundColor: 0x263f5e,
    hemiIntensity: 0.72,
    keyColor: 0xfff4d6,
    keyIntensity: 0.96,
    keyPosition: [2.3, 2.85, 2.2],
    fillColor: 0x93c5fd,
    fillIntensity: 0.44,
    rimColorOverride: 0xfde68a,
    rimIntensity: 0.64,
    fogColor: 0x11243f,
    fogDensity: 0.125,
    floorColor: 0x142a47,
    bokehColor: 0xfef3c7,
    bokehOpacity: 0.36,
  },
  sunset: {
    ambientColor: 0xfed7aa,
    ambientIntensity: 0.34,
    hemiSkyColor: 0xffedd5,
    hemiGroundColor: 0x321c3a,
    hemiIntensity: 0.94,
    keyColor: 0xffddb5,
    keyIntensity: 1.36,
    keyPosition: [2.45, 1.85, 2.35],
    fillColor: 0xddd6fe,
    fillIntensity: 0.62,
    rimColorOverride: 0xfb923c,
    rimIntensity: 1.18,
    fogColor: 0x1c122a,
    fogDensity: 0.13,
    floorColor: 0x221633,
    bokehColor: 0xfdba74,
    bokehOpacity: 0.56,
  },
  night: {
    ambientColor: 0xcbd5e1,
    ambientIntensity: 0.25,
    hemiSkyColor: 0xf1f5ff,
    hemiGroundColor: 0x1e293b,
    hemiIntensity: 0.9,
    keyColor: 0xfff9f2,
    keyIntensity: 1.28,
    keyPosition: [1.5, 2.4, 2.8],
    fillColor: 0xdbeafe,
    fillIntensity: 0.68,
    rimColorOverride: null,
    rimIntensity: 0.98,
    fogColor: 0x070d1d,
    fogDensity: 0.16,
    floorColor: 0x0b142a,
    bokehColor: 0x93c5fd,
    bokehOpacity: 0.46,
  },
};

function createBokehTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.55)");
  grad.addColorStop(0.75, "rgba(255, 255, 255, 0.12)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function getStageBackdropGradient(
  theme: StudyAmbienceTheme,
  character: CharacterId
): string {
  if (theme === "morning") {
    return character === "luna"
      ? "radial-gradient(ellipse 70% 56% at 28% 22%, rgba(254, 240, 138, 0.14) 0%, rgba(56, 189, 248, 0.13) 38%, rgba(15, 34, 61, 0.94) 74%, #0a1629 100%)"
      : "radial-gradient(ellipse 70% 56% at 28% 22%, rgba(254, 240, 138, 0.13) 0%, rgba(129, 140, 248, 0.14) 38%, rgba(16, 32, 59, 0.94) 74%, #0a1528 100%)";
  }

  if (theme === "sunset") {
    return "radial-gradient(ellipse 78% 60% at 68% 28%, rgba(251, 146, 60, 0.26) 0%, rgba(244, 114, 182, 0.14) 36%, rgba(36, 22, 54, 0.92) 72%, #120b1f 100%)";
  }

  return character === "luna"
    ? "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(56, 189, 248, 0.16) 0%, rgba(15, 23, 42, 0.85) 52%, #050814 100%)"
    : "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(129, 140, 248, 0.18) 0%, rgba(15, 23, 42, 0.86) 52%, #050814 100%)";
}

function detectWebGlSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", {
        failIfMajorPerformanceCaveat: false,
      }) ||
      testCanvas.getContext("webgl") ||
      testCanvas.getContext("experimental-webgl");
    if (!gl) return false;
    const loseCtx = (gl as WebGLRenderingContext).getExtension(
      "WEBGL_lose_context"
    );
    if (loseCtx) {
      loseCtx.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

function isValidGlbBinary(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const view = new DataView(buffer);
  return view.getUint32(0, true) === 0x46546c67;
}

// VRM 0.x membalik sumbu X/Z pada normalized bone dibanding VRM 1.0
function setNormalizedBoneEuler(
  bone: THREE.Object3D | null | undefined,
  rx: number,
  ry: number,
  rz: number,
  vrmSign: number
): void {
  if (!bone) return;
  bone.rotation.set(rx * vrmSign, ry, rz * vrmSign);
}

interface Euler3 {
  x: number;
  y: number;
  z: number;
}

type UpperBodyBoneKey =
  | "spine"
  | "chest"
  | "upperChest"
  | "leftShoulder"
  | "rightShoulder"
  | "leftUpperArm"
  | "rightUpperArm"
  | "leftLowerArm"
  | "rightLowerArm"
  | "leftHand"
  | "rightHand";

type UpperBodyPose = Record<UpperBodyBoneKey, Euler3>;

const UPPER_BODY_BONE_MAP: Record<UpperBodyBoneKey, VRMHumanBoneName> = {
  spine: VRMHumanBoneName.Spine,
  chest: VRMHumanBoneName.Chest,
  upperChest: VRMHumanBoneName.UpperChest,
  leftShoulder: VRMHumanBoneName.LeftShoulder,
  rightShoulder: VRMHumanBoneName.RightShoulder,
  leftUpperArm: VRMHumanBoneName.LeftUpperArm,
  rightUpperArm: VRMHumanBoneName.RightUpperArm,
  leftLowerArm: VRMHumanBoneName.LeftLowerArm,
  rightLowerArm: VRMHumanBoneName.RightLowerArm,
  leftHand: VRMHumanBoneName.LeftHand,
  rightHand: VRMHumanBoneName.RightHand,
};

const UPPER_BODY_BONE_KEYS: UpperBodyBoneKey[] = [
  "spine",
  "chest",
  "upperChest",
  "leftShoulder",
  "rightShoulder",
  "leftUpperArm",
  "rightUpperArm",
  "leftLowerArm",
  "rightLowerArm",
  "leftHand",
  "rightHand",
];

function createInitialUpperBodyPose(): UpperBodyPose {
  return {
    spine: { x: 0, y: 0, z: 0 },
    chest: { x: 0, y: 0, z: 0 },
    upperChest: { x: 0, y: 0, z: 0 },
    leftShoulder: { x: 0, y: 0, z: -0.036 },
    rightShoulder: { x: 0, y: 0, z: 0.036 },
    leftUpperArm: { x: 0.015, y: -0.06, z: -1.32 },
    rightUpperArm: { x: 0.015, y: 0.06, z: 1.32 },
    leftLowerArm: { x: 0.03, y: -0.19, z: 0.035 },
    rightLowerArm: { x: 0.03, y: 0.19, z: -0.035 },
    leftHand: { x: 0.02, y: 0, z: -0.05 },
    rightHand: { x: 0.02, y: 0, z: 0.05 },
  };
}

function smoothstep01(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function blendEuler(
  target: Euler3,
  tx: number,
  ty: number,
  tz: number,
  alpha: number
): void {
  target.x = THREE.MathUtils.lerp(target.x, tx, alpha);
  target.y = THREE.MathUtils.lerp(target.y, ty, alpha);
  target.z = THREE.MathUtils.lerp(target.z, tz, alpha);
}

export default function VrmStage({
  character,
  outfit,
  ambienceTheme = "night",
  liteMode = false,
  energy = 100,
  voiceStatus = "idle",
  isVoiceSpeaking = false,
  expression,
  expressionIntensity = 0.85,
  gestureCueRef: externalGestureCueRef,
  mouthLevelRef,
  isSpeakingRef,
  onAutoEnableLiteMode,
  onOpenTextTutor,
}: VrmStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const vrmRef = useRef<VRM | null>(null);
  const lookAtTargetRef = useRef<THREE.Object3D | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const sceneFogRef = useRef<THREE.FogExp2 | null>(null);

  const characterRef = useRef<CharacterId>(character);
  const ambienceThemeRef = useRef<StudyAmbienceTheme>(ambienceTheme);
  const liteModeRef = useRef<boolean>(liteMode);
  const energyRef = useRef<number>(energy);
  const expressionRef = useRef<ExpressionName>(expression);
  const expressionIntensityRef = useRef<number>(expressionIntensity);
  const externalGestureCuePropRef = useRef<
    MutableRefObject<GestureCue | null> | undefined
  >(externalGestureCueRef);
  const mouthLevelPropRef = useRef<MutableRefObject<number> | undefined>(
    mouthLevelRef
  );
  const isSpeakingPropRef = useRef<MutableRefObject<boolean> | undefined>(
    isSpeakingRef
  );
  const onAutoEnableLiteModeRef = useRef(onAutoEnableLiteMode);
  const vrmLoadedAtRef = useRef<number>(0);
  const autoLiteTriggeredRef = useRef<boolean>(false);

  const [webglFallback, setWebglFallback] = useState<WebGlFallbackReason>(() =>
    detectWebGlSupport() ? null : "unsupported"
  );
  const [stageResetSeq, setStageResetSeq] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const targetKey = `${character}:${outfit}:${retryCount}:${stageResetSeq}`;
  const [loadResult, setLoadResult] = useState<LoadResultState>({
    key: "",
    status: "loaded",
  });

  useEffect(() => {
    characterRef.current = character;
    ambienceThemeRef.current = ambienceTheme;
    energyRef.current = energy;
    expressionRef.current = expression;
    expressionIntensityRef.current = THREE.MathUtils.clamp(
      expressionIntensity,
      0.3,
      1.0
    );
    externalGestureCuePropRef.current = externalGestureCueRef;
    mouthLevelPropRef.current = mouthLevelRef;
    isSpeakingPropRef.current = isSpeakingRef;
    onAutoEnableLiteModeRef.current = onAutoEnableLiteMode;
  }, [
    character,
    ambienceTheme,
    energy,
    expression,
    expressionIntensity,
    externalGestureCueRef,
    mouthLevelRef,
    isSpeakingRef,
    onAutoEnableLiteMode,
  ]);

  useEffect(() => {
    liteModeRef.current = liteMode;
    if (!liteMode) {
      autoLiteTriggeredRef.current = false;
    }

    const renderer = rendererRef.current;
    const container = containerRef.current;
    if (renderer && container) {
      const targetRatio = liteMode
        ? 1
        : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(targetRatio);
      renderer.setSize(
        Math.max(container.clientWidth, 1),
        Math.max(container.clientHeight, 1)
      );
    }

    if (particlesRef.current) {
      particlesRef.current.visible = !liteMode;
    }
    if (outerRingRef.current) {
      outerRingRef.current.visible = !liteMode;
    }
    if (sceneRef.current) {
      sceneRef.current.fog = liteMode ? null : sceneFogRef.current;
    }
  }, [liteMode]);

  const frameUpperBody = useCallback((vrm: VRM | null) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const container = containerRef.current;
    if (!camera || !controls || !container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const aspect = width / height;
    const isPortrait = aspect < 0.75;
    const isNarrow = aspect < 0.85;

    let headY = 1.48;
    let hipsY = 0.88;

    if (vrm) {
      vrm.scene.updateMatrixWorld(true);
      const headNode =
        vrm.humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Head) ??
        vrm.humanoid?.getRawBoneNode(VRMHumanBoneName.Head);
      const hipsNode =
        vrm.humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Hips) ??
        vrm.humanoid?.getRawBoneNode(VRMHumanBoneName.Hips);

      if (headNode && hipsNode) {
        const headPos = new THREE.Vector3();
        const hipsPos = new THREE.Vector3();
        headNode.getWorldPosition(headPos);
        hipsNode.getWorldPosition(hipsPos);
        if (headPos.y > hipsPos.y + 0.15) {
          headY = headPos.y;
          hipsY = hipsPos.y;
        }
      } else {
        const box = new THREE.Box3().setFromObject(vrm.scene);
        if (!box.isEmpty()) {
          const totalHeight = box.max.y - box.min.y;
          headY = box.min.y + totalHeight * 0.88;
          hipsY = box.min.y + totalHeight * 0.52;
        }
      }
    }

    const upperBodySpan = Math.max(0.45, headY - hipsY);
    const targetY = isPortrait
      ? hipsY + upperBodySpan * 0.68
      : hipsY + upperBodySpan * 0.72;
    const baseDistance = upperBodySpan * 2.55;
    const portraitFov = 34;
    const targetFov = isPortrait ? portraitFov : 30;

    let distance = baseDistance;
    if (isPortrait) {
      // Pada layar potret mobile (aspect < 0.75), mundurkan jarak & lebarkan FOV sedikit
      // agar kepala punya ruang napas di bawah header Pomodoro & kedua lengan tidak terpotong.
      const halfFovRad = THREE.MathUtils.degToRad(portraitFov * 0.5);
      const requiredDistForArms =
        0.36 / (Math.tan(halfFovRad) * Math.max(aspect, 0.42));
      distance = THREE.MathUtils.clamp(
        requiredDistForArms,
        baseDistance * 1.35,
        baseDistance * 1.62
      );
    } else if (isNarrow) {
      distance = baseDistance * 1.24;
    }

    camera.fov = targetFov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(0, targetY + (isPortrait ? 0.02 : 0.04), distance);
    controls.target.set(0, targetY, 0);
    controls.minDistance = Math.max(0.75, distance * 0.55);
    controls.maxDistance = Math.max(2.6, distance * 1.65);
    controls.update();
  }, []);

  useEffect(() => {
    if (webglFallback !== null) return;
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const scene = new THREE.Scene();
    const initialPalette = STAGE_THEME_PALETTES[ambienceThemeRef.current];
    const sceneFog = new THREE.FogExp2(
      initialPalette.fogColor,
      initialPalette.fogDensity
    );
    sceneFogRef.current = sceneFog;
    scene.fog = liteModeRef.current ? null : sceneFog;
    sceneRef.current = scene;

    const initAspect = width / height;
    const camera = new THREE.PerspectiveCamera(
      initAspect < 0.75 ? 34 : 30,
      initAspect,
      0.1,
      40
    );
    camera.position.set(0, initAspect < 0.75 ? 1.3 : 1.35, initAspect < 0.75 ? 2.25 : 1.65);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !liteModeRef.current,
        alpha: true,
        powerPreference: liteModeRef.current ? "low-power" : "high-performance",
      });
    } catch {
      sceneRef.current = null;
      cameraRef.current = null;
      sceneFogRef.current = null;
      queueMicrotask(() => setWebglFallback("unsupported"));
      return;
    }

    renderer.setPixelRatio(
      liteModeRef.current ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.className = "block h-full w-full outline-none";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    let contextLost = false;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      setWebglFallback("context_lost");
    };
    const handleContextRestored = () => {
      contextLost = false;
      setWebglFallback(null);
    };
    renderer.domElement.addEventListener(
      "webglcontextlost",
      handleContextLost,
      false
    );
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      handleContextRestored,
      false
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minPolarAngle = Math.PI * 0.32;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minAzimuthAngle = -Math.PI * 0.42;
    controls.maxAzimuthAngle = Math.PI * 0.42;
    controls.target.set(0, 1.3, 0);
    controls.update();
    controlsRef.current = controls;

    const hemiLight = new THREE.HemisphereLight(
      initialPalette.hemiSkyColor,
      initialPalette.hemiGroundColor,
      initialPalette.hemiIntensity
    );
    hemiLight.position.set(0, 4, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      initialPalette.keyColor,
      initialPalette.keyIntensity
    );
    keyLight.position.set(...initialPalette.keyPosition);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(
      initialPalette.fillColor,
      initialPalette.fillIntensity
    );
    fillLight.position.set(-2.2, 1.5, 1.9);
    scene.add(fillLight);

    const initialRimColor =
      initialPalette.rimColorOverride ??
      new THREE.Color(
        CHARACTER_PROFILES[characterRef.current].accentHex
      ).getHex();
    const rimLight = new THREE.DirectionalLight(
      initialRimColor,
      initialPalette.rimIntensity
    );
    rimLight.position.set(0.35, 2.1, -2.4);
    scene.add(rimLight);

    const ambientLight = new THREE.AmbientLight(
      initialPalette.ambientColor,
      initialPalette.ambientIntensity
    );
    scene.add(ambientLight);

    const stageDisposables: { dispose: () => void }[] = [];

    const gridHelper = new THREE.GridHelper(16, 36, 0x38bdf8, 0x1e293b);
    gridHelper.position.y = 0;
    const gridMaterials = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMaterials.forEach((mat) => {
      mat.transparent = true;
      mat.opacity = 0.2;
      mat.depthWrite = false;
    });
    scene.add(gridHelper);
    stageDisposables.push(gridHelper.geometry, ...gridMaterials);

    const floorGeo = new THREE.CircleGeometry(4.4, 64);
    const floorMat = new THREE.MeshBasicMaterial({
      color: initialPalette.floorColor,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.002;
    scene.add(floorMesh);
    stageDisposables.push(floorGeo, floorMat);

    const innerRingGeo = new THREE.RingGeometry(0.54, 0.565, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: initialRimColor,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.004;
    scene.add(innerRing);
    stageDisposables.push(innerRingGeo, innerRingMat);

    const outerRingGeo = new THREE.RingGeometry(0.86, 0.875, 64);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: initialRimColor,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.003;
    outerRing.visible = !liteModeRef.current;
    scene.add(outerRing);
    outerRingRef.current = outerRing;
    stageDisposables.push(outerRingGeo, outerRingMat);

    const particleCount = 72;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleBaseY = new Float32Array(particleCount);
    const particlePhase = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const spreadX = ((((i * 73) % 100) / 100) * 2 - 1) * 2.4;
      const baseY = 0.45 + ((i * 53) % 100) * 0.022;
      const depthZ = -0.8 - ((i * 29) % 100) * 0.024;
      particlePositions[i * 3] = spreadX;
      particlePositions[i * 3 + 1] = baseY;
      particlePositions[i * 3 + 2] = depthZ;
      particleBaseY[i] = baseY;
      particlePhase[i] = (i * 0.73) % (Math.PI * 2);
    }
    const particleGeo = new THREE.BufferGeometry();
    const particlePosAttr = new THREE.BufferAttribute(particlePositions, 3);
    particleGeo.setAttribute("position", particlePosAttr);

    const bokehTexture = createBokehTexture();
    const particleMat = new THREE.PointsMaterial({
      color: initialPalette.bokehColor,
      size: 0.085,
      map: bokehTexture ?? undefined,
      transparent: true,
      opacity: initialPalette.bokehOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.visible = !liteModeRef.current;
    scene.add(particles);
    particlesRef.current = particles;
    stageDisposables.push(particleGeo, particleMat);
    if (bokehTexture) {
      stageDisposables.push(bokehTexture);
    }

    const tmpAmbientColor = new THREE.Color();
    const tmpHemiSkyColor = new THREE.Color();
    const tmpHemiGroundColor = new THREE.Color();
    const tmpKeyColor = new THREE.Color();
    const tmpKeyPos = new THREE.Vector3();
    const tmpFillColor = new THREE.Color();
    const tmpRimColor = new THREE.Color();
    const tmpFogColor = new THREE.Color();
    const tmpFloorColor = new THREE.Color();
    const tmpBokehColor = new THREE.Color();

    const lookAtTarget = new THREE.Object3D();
    lookAtTarget.position.set(0, 1.45, 2.0);
    scene.add(lookAtTarget);
    lookAtTargetRef.current = lookAtTarget;

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    const handlePointerMove = (event: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -((event.clientY / window.innerHeight) * 2 - 1);
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerReset = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerReset);
    document.addEventListener("mouseleave", handlePointerReset);

    let lastAspect = width / height;
    let lastAspectBucket: "portrait" | "narrow" | "landscape" =
      lastAspect < 0.75 ? "portrait" : lastAspect < 0.85 ? "narrow" : "landscape";

    const handleResize = () => {
      if (!container || !cameraRef.current || !rendererRef.current) return;
      const nextW = Math.max(container.clientWidth, 1);
      const nextH = Math.max(container.clientHeight, 1);
      const nextAspect = nextW / nextH;
      const nextBucket: "portrait" | "narrow" | "landscape" =
        nextAspect < 0.75
          ? "portrait"
          : nextAspect < 0.85
            ? "narrow"
            : "landscape";

      rendererRef.current.setSize(nextW, nextH);

      if (
        nextBucket !== lastAspectBucket ||
        (nextBucket === "portrait" && Math.abs(nextAspect - lastAspect) > 0.06)
      ) {
        lastAspectBucket = nextBucket;
        lastAspect = nextAspect;
        frameUpperBody(vrmRef.current);
        return;
      }

      lastAspect = nextAspect;
      cameraRef.current.aspect = nextAspect;
      cameraRef.current.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const headWorldPos = new THREE.Vector3();
    let elapsed = 0;
    let breathPhase = 0;
    let fatigueBlend = energyRef.current < LOW_ENERGY_THRESHOLD ? 1 : 0;
    let nextBlinkAt = 3.0 + Math.random() * 3.0;
    let blinkTimer = -1;

    const exprWeights: Record<ExpressionName, number> = {
      neutral: 1,
      happy: 0,
      angry: 0,
      sad: 0,
      relaxed: 0,
      surprised: 0,
    };

    let lastEmotionSeen: ExpressionName = expressionRef.current;
    let emotionChangePulse = 0;
    let speakingBlend = 0;
    const gestureOffset = { pitch: 0, yaw: 0, roll: 0 };

    const currentUpperPose = createInitialUpperBodyPose();
    const targetUpperPose = createInitialUpperBodyPose();
    let lastGestureCueId = externalGestureCuePropRef.current?.current?.id ?? 0;
    let activeGesture: {
      type: GestureCueType;
      elapsed: number;
      duration: number;
    } | null = null;

    const vowelWeights: Record<LipSyncVowel, number> = {
      aa: 0,
      ih: 0,
      ou: 0,
      ee: 0,
      oh: 0,
    };

    let rafId = 0;
    let fpsWindowStart = performance.now();
    let fpsFrameCount = 0;
    let lowFpsConsecutiveSeconds = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (contextLost) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += delta;

      // Aktifkan Mode Ringan otomatis jika rata-rata FPS < 20 selama >= 4 detik
      if (
        !liteModeRef.current &&
        !autoLiteTriggeredRef.current &&
        vrmRef.current &&
        !document.hidden
      ) {
        const nowPerf = performance.now();
        if (
          vrmLoadedAtRef.current > 0 &&
          nowPerf - vrmLoadedAtRef.current >= 3000
        ) {
          fpsFrameCount += 1;
          const windowMs = nowPerf - fpsWindowStart;
          if (windowMs >= 1000) {
            if (windowMs <= 3500) {
              const avgFps = (fpsFrameCount * 1000) / windowMs;
              if (avgFps < 20) {
                lowFpsConsecutiveSeconds += 1;
                if (lowFpsConsecutiveSeconds >= 4) {
                  autoLiteTriggeredRef.current = true;
                  lowFpsConsecutiveSeconds = 0;
                  onAutoEnableLiteModeRef.current?.(Math.round(avgFps));
                }
              } else {
                lowFpsConsecutiveSeconds = 0;
              }
            } else {
              lowFpsConsecutiveSeconds = 0;
            }
            fpsFrameCount = 0;
            fpsWindowStart = nowPerf;
          }
        } else {
          fpsFrameCount = 0;
          fpsWindowStart = nowPerf;
          lowFpsConsecutiveSeconds = 0;
        }
      } else {
        fpsFrameCount = 0;
        fpsWindowStart = performance.now();
        lowFpsConsecutiveSeconds = 0;
      }

      innerRing.rotation.z = elapsed * 0.14;
      if (!liteModeRef.current) {
        outerRing.rotation.z = -elapsed * 0.08;
        particles.rotation.y = elapsed * 0.028;

        for (let i = 0; i < particleCount; i++) {
          particlePositions[i * 3 + 1] =
            particleBaseY[i] +
            Math.sin(elapsed * 0.65 + particlePhase[i]) * 0.08;
        }
        particlePosAttr.needsUpdate = true;
      }

      const themeLerp = 1 - Math.exp(-3.2 * delta);
      const palette = STAGE_THEME_PALETTES[ambienceThemeRef.current];
      const charAccentHex = CHARACTER_PROFILES[characterRef.current].accentHex;

      tmpAmbientColor.setHex(palette.ambientColor);
      ambientLight.color.lerp(tmpAmbientColor, themeLerp);
      ambientLight.intensity = THREE.MathUtils.damp(
        ambientLight.intensity,
        palette.ambientIntensity,
        3.2,
        delta
      );

      tmpHemiSkyColor.setHex(palette.hemiSkyColor);
      tmpHemiGroundColor.setHex(palette.hemiGroundColor);
      hemiLight.color.lerp(tmpHemiSkyColor, themeLerp);
      hemiLight.groundColor.lerp(tmpHemiGroundColor, themeLerp);
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        palette.hemiIntensity,
        3.2,
        delta
      );

      tmpKeyColor.setHex(palette.keyColor);
      keyLight.color.lerp(tmpKeyColor, themeLerp);
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        palette.keyIntensity,
        3.2,
        delta
      );
      tmpKeyPos.set(...palette.keyPosition);
      keyLight.position.lerp(tmpKeyPos, themeLerp);

      tmpFillColor.setHex(palette.fillColor);
      fillLight.color.lerp(tmpFillColor, themeLerp);
      fillLight.intensity = THREE.MathUtils.damp(
        fillLight.intensity,
        palette.fillIntensity,
        3.2,
        delta
      );

      if (palette.rimColorOverride !== null) {
        tmpRimColor.setHex(palette.rimColorOverride);
      } else {
        tmpRimColor.set(charAccentHex);
      }
      rimLight.color.lerp(tmpRimColor, themeLerp);
      rimLight.intensity = THREE.MathUtils.damp(
        rimLight.intensity,
        palette.rimIntensity,
        3.2,
        delta
      );
      innerRingMat.color.lerp(tmpRimColor, themeLerp);
      outerRingMat.color.lerp(tmpRimColor, themeLerp);

      tmpFogColor.setHex(palette.fogColor);
      sceneFog.color.lerp(tmpFogColor, themeLerp);
      sceneFog.density = THREE.MathUtils.damp(
        sceneFog.density,
        palette.fogDensity,
        3.2,
        delta
      );

      tmpFloorColor.setHex(palette.floorColor);
      floorMat.color.lerp(tmpFloorColor, themeLerp);

      tmpBokehColor.setHex(palette.bokehColor);
      particleMat.color.lerp(tmpBokehColor, themeLerp);
      particleMat.opacity = THREE.MathUtils.damp(
        particleMat.opacity,
        palette.bokehOpacity,
        3.2,
        delta
      );

      pointerSmooth.x = THREE.MathUtils.damp(
        pointerSmooth.x,
        pointerTarget.x,
        4.5,
        delta
      );
      pointerSmooth.y = THREE.MathUtils.damp(
        pointerSmooth.y,
        pointerTarget.y,
        4.5,
        delta
      );

      const vrm = vrmRef.current;
      if (vrm) {
        const vrmSign = vrm.meta?.metaVersion === "0" ? -1 : 1;
        const humanoid = vrm.humanoid;

        const activeExpr = expressionRef.current;
        const activeIntensity = THREE.MathUtils.clamp(
          expressionIntensityRef.current,
          0.3,
          1.0
        );
        const liveMouthLevel = THREE.MathUtils.clamp(
          mouthLevelPropRef.current?.current ?? 0,
          0,
          1
        );
        const isCurrentlySpeaking =
          Boolean(isSpeakingPropRef.current?.current) || liveMouthLevel > 0.02;

        speakingBlend = THREE.MathUtils.damp(
          speakingBlend,
          isCurrentlySpeaking ? 1 : 0,
          5.0,
          delta
        );

        const incomingCue = externalGestureCuePropRef.current?.current ?? null;
        if (incomingCue && incomingCue.id !== lastGestureCueId) {
          lastGestureCueId = incomingCue.id;
          activeGesture = {
            type: incomingCue.type,
            elapsed: 0,
            duration: incomingCue.type === "wave" ? 2.35 : 2.1,
          };
        }

        let gestureEnv = 0;
        let gestureTime = 0;
        let activeGestureType: GestureCueType | null = null;
        if (activeGesture) {
          activeGesture.elapsed += delta;
          if (activeGesture.elapsed >= activeGesture.duration) {
            activeGesture = null;
          } else {
            activeGestureType = activeGesture.type;
            gestureTime = activeGesture.elapsed;
            const fadeIn = smoothstep01(gestureTime / 0.3);
            const fadeOut = smoothstep01(
              (activeGesture.duration - gestureTime) / 0.4
            );
            gestureEnv = Math.min(fadeIn, fadeOut);
          }
        }

        const targetFatigue =
          energyRef.current < LOW_ENERGY_THRESHOLD ? 1 : 0;
        fatigueBlend = THREE.MathUtils.damp(
          fatigueBlend,
          targetFatigue,
          2.2,
          delta
        );

        const breathRate = THREE.MathUtils.lerp(1.6, 1.08, fatigueBlend);
        breathPhase += delta * breathRate;

        const breath = Math.sin(breathPhase);
        const breathDelayed = Math.sin(breathPhase - 0.55);
        const swayAmp = THREE.MathUtils.lerp(1.0, 0.72, fatigueBlend);
        const sway = Math.sin(elapsed * 0.54) * swayAmp;
        const counterSway = Math.sin(elapsed * 0.78 + 0.9) * swayAmp;
        const armBreathOffset =
          breathDelayed * THREE.MathUtils.lerp(0.022, 0.015, fatigueBlend);

        targetUpperPose.spine.x = -0.012 * breath + fatigueBlend * 0.022;
        targetUpperPose.spine.y = sway * 0.022;
        targetUpperPose.spine.z = sway * 0.014;

        targetUpperPose.chest.x = -0.022 * breath + fatigueBlend * 0.026;
        targetUpperPose.chest.y = sway * 0.01;
        targetUpperPose.chest.z = -sway * 0.008;

        targetUpperPose.upperChest.x =
          -0.016 * breathDelayed + fatigueBlend * 0.012;
        targetUpperPose.upperChest.y = 0;
        targetUpperPose.upperChest.z = 0;

        // Turunkan bahu dari bind-pose agar rileks; tambah drop saat ENERGY rendah
        const shoulderDrop = 0.036 + fatigueBlend * 0.045;
        const shoulderBreath =
          breath * THREE.MathUtils.lerp(0.016, 0.011, fatigueBlend);
        targetUpperPose.leftShoulder.x = 0;
        targetUpperPose.leftShoulder.y = 0;
        targetUpperPose.leftShoulder.z = -shoulderDrop + shoulderBreath;

        targetUpperPose.rightShoulder.x = 0;
        targetUpperPose.rightShoulder.y = 0;
        targetUpperPose.rightShoulder.z = shoulderDrop - shoulderBreath;

        // Sudut istirahat lengan menghindari A-pose dan clipping rok/celana
        const isLuna = characterRef.current === "luna";
        const armDropZ = (isLuna ? 1.3 : 1.34) + fatigueBlend * 0.02;
        const lowerArmClearanceZ = isLuna ? 0.045 : 0.025;
        const elbowRelaxY = 0.19 - fatigueBlend * 0.03;

        targetUpperPose.leftUpperArm.x =
          0.015 + fatigueBlend * 0.02 + counterSway * 0.014;
        targetUpperPose.leftUpperArm.y = -(0.06 + sway * 0.014);
        targetUpperPose.leftUpperArm.z = -(armDropZ - armBreathOffset);

        targetUpperPose.rightUpperArm.x =
          0.015 + fatigueBlend * 0.02 - counterSway * 0.014;
        targetUpperPose.rightUpperArm.y = 0.06 - sway * 0.014;
        targetUpperPose.rightUpperArm.z = armDropZ - armBreathOffset;

        targetUpperPose.leftLowerArm.x = 0.03;
        targetUpperPose.leftLowerArm.y = -(elbowRelaxY + breathDelayed * 0.016);
        targetUpperPose.leftLowerArm.z = lowerArmClearanceZ;

        targetUpperPose.rightLowerArm.x = 0.03;
        targetUpperPose.rightLowerArm.y = elbowRelaxY + breathDelayed * 0.016;
        targetUpperPose.rightLowerArm.z = -lowerArmClearanceZ;

        targetUpperPose.leftHand.x = 0.02;
        targetUpperPose.leftHand.y = 0;
        targetUpperPose.leftHand.z = -0.05;

        targetUpperPose.rightHand.x = 0.02;
        targetUpperPose.rightHand.y = 0;
        targetUpperPose.rightHand.z = 0.05;

        const speakGestureWeight = speakingBlend * (1 - gestureEnv);
        if (speakGestureWeight > 0.005) {
          const voiceAmp = 0.45 + liveMouthLevel * 0.85;
          const g1 =
            (Math.sin(elapsed * 1.85) * 0.6 +
              Math.sin(elapsed * 3.05 + 1.1) * 0.4) *
            voiceAmp;
          const g2 =
            (Math.sin(elapsed * 2.25 + 2.3) * 0.65 +
              Math.sin(elapsed * 3.7 + 0.4) * 0.35) *
            voiceAmp;
          const g3 =
            (Math.sin(elapsed * 2.6 + 0.7) * 0.55 +
              Math.sin(elapsed * 4.1 + 2.0) * 0.45) *
            voiceAmp;
          const g4 =
            (Math.sin(elapsed * 1.95 + 3.4) * 0.6 +
              Math.sin(elapsed * 3.35 + 1.6) * 0.4) *
            voiceAmp;

          targetUpperPose.chest.x -= 0.018 * speakGestureWeight * voiceAmp;
          targetUpperPose.spine.y += g1 * 0.025 * speakGestureWeight;

          blendEuler(
            targetUpperPose.rightUpperArm,
            -0.06 + g2 * 0.06,
            0.26 + g1 * 0.08,
            0.96 - Math.max(-0.08, g1 * 0.1),
            speakGestureWeight
          );
          blendEuler(
            targetUpperPose.rightLowerArm,
            0.05 + g3 * 0.06,
            0.54 + g2 * 0.14,
            -0.24 - g3 * 0.16,
            speakGestureWeight
          );
          blendEuler(
            targetUpperPose.rightHand,
            -0.06 + g2 * 0.14,
            0.06 + g1 * 0.1,
            -0.08 - g3 * 0.14,
            speakGestureWeight
          );

          blendEuler(
            targetUpperPose.leftUpperArm,
            -0.04 + g4 * 0.05,
            -(0.22 + g2 * 0.07),
            -(1.02 - Math.max(-0.06, g4 * 0.08)),
            speakGestureWeight
          );
          blendEuler(
            targetUpperPose.leftLowerArm,
            0.04 + g1 * 0.05,
            -(0.46 + g4 * 0.12),
            0.18 + g2 * 0.13,
            speakGestureWeight
          );
          blendEuler(
            targetUpperPose.leftHand,
            -0.05 + g4 * 0.11,
            -(0.05 + g2 * 0.08),
            0.07 + g4 * 0.12,
            speakGestureWeight
          );
        }

        if (activeGestureType === "wave" && gestureEnv > 0.005) {
          const waveOsc = Math.sin(gestureTime * 9.2);
          const waveFollow = Math.sin(gestureTime * 9.2 - 0.55);

          blendEuler(
            targetUpperPose.spine,
            -0.015,
            0.04,
            -0.035,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightShoulder,
            0,
            0.05,
            -0.09,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightUpperArm,
            -0.18,
            0.42,
            0.34,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightLowerArm,
            0.06,
            0.24,
            -1.72 + waveOsc * 0.26,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightHand,
            0.06,
            0.08,
            -0.1 + waveFollow * 0.22,
            gestureEnv
          );
        } else if (activeGestureType === "celebrate" && gestureEnv > 0.005) {
          const cheerBounce = Math.sin(gestureTime * 8.4) * 0.5 + 0.5;

          blendEuler(
            targetUpperPose.spine,
            -0.03,
            0,
            Math.sin(gestureTime * 4.2) * 0.025,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.chest,
            -0.055 - cheerBounce * 0.025,
            0,
            0,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.leftShoulder,
            0,
            0,
            0.08 + cheerBounce * 0.03,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightShoulder,
            0,
            0,
            -(0.08 + cheerBounce * 0.03),
            gestureEnv
          );

          blendEuler(
            targetUpperPose.leftUpperArm,
            -0.16,
            -0.4,
            -0.54 + cheerBounce * 0.08,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightUpperArm,
            -0.16,
            0.4,
            0.54 - cheerBounce * 0.08,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.leftLowerArm,
            0.04,
            -0.28,
            1.4 + cheerBounce * 0.18,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightLowerArm,
            0.04,
            0.28,
            -(1.4 + cheerBounce * 0.18),
            gestureEnv
          );
          blendEuler(
            targetUpperPose.leftHand,
            -0.08,
            0,
            0.12,
            gestureEnv
          );
          blendEuler(
            targetUpperPose.rightHand,
            -0.08,
            0,
            -0.12,
            gestureEnv
          );
        }

        const bodyDampSpeed = activeGestureType ? 8.5 : 5.8;
        for (const key of UPPER_BODY_BONE_KEYS) {
          const cur = currentUpperPose[key];
          const tgt = targetUpperPose[key];
          cur.x = THREE.MathUtils.damp(cur.x, tgt.x, bodyDampSpeed, delta);
          cur.y = THREE.MathUtils.damp(cur.y, tgt.y, bodyDampSpeed, delta);
          cur.z = THREE.MathUtils.damp(cur.z, tgt.z, bodyDampSpeed, delta);

          const node = humanoid?.getNormalizedBoneNode(UPPER_BODY_BONE_MAP[key]);
          setNormalizedBoneEuler(node, cur.x, cur.y, cur.z, vrmSign);
        }

        if (activeExpr !== lastEmotionSeen) {
          lastEmotionSeen = activeExpr;
          emotionChangePulse = activeExpr === "neutral" ? 0.35 : 1.0;
        }
        emotionChangePulse = THREE.MathUtils.damp(
          emotionChangePulse,
          0,
          3.4,
          delta
        );

        let emoPitch = 0;
        let emoYaw = 0;
        let emoRoll = 0;

        switch (activeExpr) {
          case "happy":
            emoRoll = 0.068 * activeIntensity;
            emoPitch =
              (-0.024 + Math.sin(elapsed * 5.2) * 0.02 * emotionChangePulse) *
              activeIntensity;
            break;
          case "relaxed":
            emoRoll = -0.056 * activeIntensity;
            emoPitch = 0.018 * activeIntensity;
            break;
          case "surprised":
            emoPitch = -(0.042 + 0.036 * emotionChangePulse) * activeIntensity;
            emoRoll = 0.022 * emotionChangePulse * activeIntensity;
            break;
          case "sad":
            emoPitch = 0.068 * activeIntensity;
            emoRoll = -0.034 * activeIntensity;
            break;
          case "angry":
            emoPitch = 0.038 * activeIntensity;
            emoYaw =
              Math.sin(elapsed * 11.5) *
              0.032 *
              emotionChangePulse *
              activeIntensity;
            break;
          case "neutral":
          default:
            break;
        }

        const voiceEnergy = 0.45 + liveMouthLevel * 0.75;
        const speakPitch =
          Math.sin(elapsed * 4.3) * 0.03 * speakingBlend * voiceEnergy;
        const speakYaw = Math.sin(elapsed * 2.0 + 0.7) * 0.026 * speakingBlend;
        const speakRoll = Math.sin(elapsed * 1.65) * 0.022 * speakingBlend;

        gestureOffset.pitch = THREE.MathUtils.damp(
          gestureOffset.pitch,
          emoPitch + speakPitch,
          4.2,
          delta
        );
        gestureOffset.yaw = THREE.MathUtils.damp(
          gestureOffset.yaw,
          emoYaw + speakYaw,
          4.2,
          delta
        );
        gestureOffset.roll = THREE.MathUtils.damp(
          gestureOffset.roll,
          emoRoll + speakRoll,
          4.0,
          delta
        );

        const targetHeadYaw = THREE.MathUtils.clamp(
          pointerSmooth.x * 0.22 + gestureOffset.yaw,
          -0.28,
          0.28
        );
        const targetHeadPitch = THREE.MathUtils.clamp(
          -pointerSmooth.y * 0.13 + gestureOffset.pitch + fatigueBlend * 0.035,
          -0.2,
          0.2
        );
        const idleHeadMicroTilt =
          Math.sin(elapsed * 0.52 + 1.2) *
          THREE.MathUtils.lerp(0.022, 0.014, fatigueBlend);
        const targetHeadRoll = THREE.MathUtils.clamp(
          idleHeadMicroTilt + gestureOffset.roll,
          -0.14,
          0.14
        );

        const neck = humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Neck);
        const head = humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Head);

        setNormalizedBoneEuler(
          neck,
          targetHeadPitch * 0.35 + breath * 0.01,
          targetHeadYaw * 0.38,
          targetHeadRoll * 0.4,
          vrmSign
        );
        setNormalizedBoneEuler(
          head,
          targetHeadPitch * 0.65,
          targetHeadYaw * 0.62,
          targetHeadRoll * 0.6,
          vrmSign
        );

        if (vrm.lookAt && lookAtTargetRef.current && head) {
          head.getWorldPosition(headWorldPos);
          lookAtTargetRef.current.position.set(
            headWorldPos.x + pointerSmooth.x * 0.72,
            headWorldPos.y + pointerSmooth.y * 0.42,
            headWorldPos.z + 1.85
          );
          if (vrm.lookAt.target !== lookAtTargetRef.current) {
            vrm.lookAt.target = lookAtTargetRef.current;
          }
        }

        const exprManager = vrm.expressionManager;
        if (exprManager) {
          for (const key of EXPRESSION_KEYS) {
            const targetVal =
              activeExpr === key
                ? key === "neutral"
                  ? 1
                  : activeIntensity
                : 0;
            exprWeights[key] = THREE.MathUtils.damp(
              exprWeights[key],
              targetVal,
              7.2,
              delta
            );
            exprManager.setValue(EXPRESSION_PRESET_MAP[key], exprWeights[key]);
          }

          if (blinkTimer < 0 && elapsed >= nextBlinkAt) {
            blinkTimer = 0;
          }

          const activeBlinkDuration = THREE.MathUtils.lerp(
            0.16,
            0.25,
            fatigueBlend
          );
          let rawBlink = 0;
          if (blinkTimer >= 0) {
            blinkTimer += delta;
            if (blinkTimer >= activeBlinkDuration) {
              blinkTimer = -1;
              const minBlinkGap = THREE.MathUtils.lerp(3.0, 4.4, fatigueBlend);
              nextBlinkAt = elapsed + minBlinkGap + Math.random() * 3.0;
              rawBlink = 0;
            } else {
              const progress = blinkTimer / activeBlinkDuration;
              rawBlink = Math.sin(Math.pow(progress, 0.75) * Math.PI);
            }
          }

          const eyeSquintWeight = Math.max(
            exprWeights.happy,
            exprWeights.relaxed
          );
          const fatigueEyelidFloor = fatigueBlend * 0.07;
          const blinkValue =
            Math.max(rawBlink, fatigueEyelidFloor) *
            (1 - eyeSquintWeight * 0.85);
          exprManager.setValue(VRMExpressionPresetName.Blink, blinkValue);

          const targetVowels: Record<LipSyncVowel, number> = {
            aa: liveMouthLevel > 0.02 ? liveMouthLevel : 0,
            ih: 0,
            ou: liveMouthLevel > 0.02 ? liveMouthLevel * 0.25 : 0,
            ee: 0,
            oh: 0,
          };

          const vowelDampSpeed = liveMouthLevel > 0.02 ? 22 : 18;
          for (const vowel of LIP_SYNC_VOWELS) {
            vowelWeights[vowel] = THREE.MathUtils.damp(
              vowelWeights[vowel],
              targetVowels[vowel],
              vowelDampSpeed,
              delta
            );
            exprManager.setValue(vowel, vowelWeights[vowel]);
          }
        }

        vrm.update(delta);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    frameUpperBody(null);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerReset);
      document.removeEventListener("mouseleave", handlePointerReset);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        handleContextRestored
      );

      if (vrmRef.current) {
        scene.remove(vrmRef.current.scene);
        VRMUtils.deepDispose(vrmRef.current.scene);
        vrmRef.current = null;
      }

      stageDisposables.forEach((item) => item.dispose());
      controls.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }

      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
      controlsRef.current = null;
      lookAtTargetRef.current = null;
      particlesRef.current = null;
      outerRingRef.current = null;
      sceneFogRef.current = null;
    };
  }, [frameUpperBody, webglFallback, stageResetSeq]);

  // Fallback ke /public/models/ untuk environment tanpa rewrite /models/*
  useEffect(() => {
    if (webglFallback !== null) return;
    const scene = sceneRef.current;
    if (!scene) return;

    let cancelled = false;
    const abortController = new AbortController();

    const disposeActiveVrm = () => {
      if (vrmRef.current && sceneRef.current) {
        sceneRef.current.remove(vrmRef.current.scene);
        VRMUtils.deepDispose(vrmRef.current.scene);
        vrmRef.current = null;
      }
    };

    const loadVrm = async () => {
      disposeActiveVrm();
      const modelUrl = getModelPath(character, outfit);
      const candidates = [modelUrl, `/public${modelUrl}`];

      try {
        let buffer: ArrayBuffer | null = null;
        let lastUrlTried = modelUrl;

        for (const candidateUrl of candidates) {
          lastUrlTried = candidateUrl;
          const response = await fetch(candidateUrl, {
            signal: abortController.signal,
            cache: "default",
          });
          if (!response.ok) continue;
          const candidateBuf = await response.arrayBuffer();
          if (cancelled) return;
          if (isValidGlbBinary(candidateBuf)) {
            buffer = candidateBuf;
            break;
          }
        }

        if (cancelled) return;

        if (!buffer) {
          setLoadResult({
            key: targetKey,
            status: "error",
            detail: `Model ${lastUrlTried} tidak ditemukan atau tidak valid.`,
          });
          frameUpperBody(null);
          return;
        }

        const loader = new GLTFLoader();
        loader.register((parser) => new VRMLoaderPlugin(parser));

        const gltf = await loader.parseAsync(buffer, "");
        const loadedVrm = gltf.userData.vrm as VRM | undefined;

        if (!loadedVrm) {
          VRMUtils.deepDispose(gltf.scene);
          if (cancelled) return;
          setLoadResult({
            key: targetKey,
            status: "error",
            detail: "Metadata VRM tidak ditemukan pada berkas model.",
          });
          return;
        }

        if (cancelled || !sceneRef.current) {
          VRMUtils.deepDispose(loadedVrm.scene);
          return;
        }

        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.combineSkeletons(gltf.scene);
        VRMUtils.rotateVRM0(loadedVrm);

        loadedVrm.scene.traverse((obj) => {
          obj.frustumCulled = false;
        });

        if (loadedVrm.lookAt && lookAtTargetRef.current) {
          loadedVrm.lookAt.target = lookAtTargetRef.current;
        }

        sceneRef.current.add(loadedVrm.scene);
        vrmRef.current = loadedVrm;
        vrmLoadedAtRef.current = performance.now();

        frameUpperBody(loadedVrm);

        setLoadResult({
          key: targetKey,
          status: "loaded",
        });
      } catch (err) {
        if (cancelled || abortController.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat model 3D.";
        setLoadResult({
          key: targetKey,
          status: "error",
          detail: message,
        });
        frameUpperBody(null);
      }
    };

    void loadVrm();

    return () => {
      cancelled = true;
      abortController.abort();
      vrmLoadedAtRef.current = 0;
      disposeActiveVrm();
    };
  }, [character, outfit, targetKey, frameUpperBody, webglFallback]);

  const isLoading = webglFallback === null && loadResult.key !== targetKey;
  const activeStatus: VrmStageStatus = isLoading ? "loading" : loadResult.status;
  const profile = CHARACTER_PROFILES[character];
  const outfitMeta = getOutfitMetadata(character, outfit);

  return (
    <div className="relative h-full w-full overflow-hidden select-none">
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: getStageBackdropGradient(ambienceTheme, character),
        }}
      />

      {webglFallback === null && (
        <div ref={containerRef} className="relative z-10 h-full w-full" />
      )}

      {webglFallback !== null && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4">
          <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-white/12 bg-slate-950/78 p-6 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05]">
              {voiceStatus === "connected" && isVoiceSpeaking ? (
                <AudioLines
                  className={`h-7 w-7 animate-pulse ${profile.accentTextClass}`}
                />
              ) : (
                <MonitorOff className={`h-7 w-7 ${profile.accentTextClass}`} />
              )}
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: profile.accentHex }}
              />
              <span>
                {profile.name} • {profile.role}
              </span>
            </div>

            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              {webglFallback === "context_lost"
                ? "Tampilan 3D Terhenti Sementara"
                : "Mode 3D Tidak Didukung di Perangkat Ini"}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {webglFallback === "context_lost"
                ? "Browser menghentikan sementara tampilan 3D untuk menghemat memori grafis. "
                : "Browser atau perangkat ini belum mendukung WebGL untuk menampilkan avatar 3D. "}
              Tenang, seluruh fitur{" "}
              <strong className="text-slate-100">
                Pomodoro, Live Voice, Memori Belajar, dan Mode Drill
              </strong>{" "}
              tetap bisa dipakai langsung dari panel kontrol di bawah.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onOpenTextTutor) {
                    onOpenTextTutor();
                  } else {
                    window.location.href = "/app#tutor";
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${profile.accentButtonClass}`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>Beralih ke EkoTutor AI (Mode Teks)</span>
              </button>

              {webglFallback === "context_lost" && (
                <button
                  type="button"
                  onClick={() => {
                    setWebglFallback(null);
                    setStageResetSeq((n) => n + 1);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Coba Muat 3D Lagi</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {webglFallback === null && activeStatus === "loading" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/75 px-5 py-3 text-xs text-slate-200 shadow-2xl backdrop-blur-xl">
            <Loader2
              className={`h-4 w-4 animate-spin ${profile.accentTextClass}`}
            />
            <span>
              Menyiapkan <strong className="font-semibold">{profile.name}</strong>{" "}
              ({outfitMeta.shortName})...
            </span>
          </div>
        </div>
      )}

      {webglFallback === null && activeStatus === "error" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4">
          <div className="pointer-events-auto w-full max-w-xs rounded-2xl border border-white/10 bg-slate-950/75 p-5 text-center shadow-2xl backdrop-blur-xl">
            <AlertCircle className="mx-auto h-6 w-6 text-rose-300" />
            <p className="mt-2 text-xs font-semibold text-slate-100">
              Gagal Memuat Karakter {profile.name}
            </p>
            {loadResult.detail && (
              <p className="mt-1 text-[11px] text-slate-400">
                {loadResult.detail}
              </p>
            )}
            <p className="mt-2 text-[11px] text-slate-300">
              Pomodoro, Live Voice, Memori, dan Mode Drill tetap bisa dipakai seperti biasa.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setRetryCount((n) => n + 1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-white/18"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenTextTutor) {
                    onOpenTextTutor();
                  } else {
                    window.location.href = "/app#tutor";
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/25"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                EkoTutor Teks
              </button>
            </div>
          </div>
        </div>
      )}

      {webglFallback === null && (
        <button
          type="button"
          onClick={() => frameUpperBody(vrmRef.current)}
          title="Reset Sudut Kamera"
          aria-label="Reset sudut kamera"
          className="pointer-events-auto absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-slate-950/35 text-slate-300/80 backdrop-blur-md transition hover:border-white/25 hover:bg-slate-950/65 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
