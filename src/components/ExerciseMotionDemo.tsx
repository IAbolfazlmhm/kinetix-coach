import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, Route } from 'lucide-react';
import { Exercise, Language, MotionPatternId, MuscleId } from '../types/workout';
import { createEquipment3D, EquipmentInstance } from './three/equipmentBuilder';
import { evaluateExercisePose, EXERCISE_3D_CONFIGS } from './three/exerciseAnimations';
import { createHumanRig3D, HumanRig3D } from './three/humanRig';
import { createStudioMaterials, StudioMaterials } from './three/materials';
import { CameraPresetId, Exercise3DConfig } from './three/types';
import { MuscleAnatomyMap } from './MuscleAnatomyMap';

interface ExerciseMotionDemoProps {
  exercise?: Exercise;
  patternOverride?: MotionPatternId;
  primaryMusclesOverride?: MuscleId[];
  secondaryMusclesOverride?: MuscleId[];
  badgeLabel?: string;
  tempoOverride?: string;
  lang: Language;
  compact?: boolean;
}

const EMPTY_MUSCLES: MuscleId[] = [];

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function formatPhaseLabel(
  cfg: Exercise3DConfig,
  phase: 'concentric' | 'hold' | 'eccentric',
  lang: Language
): string {
  if (cfg.cyclicOverride) {
    return lang === 'fa' ? 'تحرک پیوسته' : 'Fluid Mobility';
  }
  if (cfg.isIsometric) {
    return lang === 'fa' ? 'ثبات و تنفس' : 'Brace & Hold';
  }
  if (phase === 'concentric') {
    return lang === 'fa' ? 'انقباض (فشار)' : 'Drive / Lift';
  }
  if (phase === 'hold') {
    return lang === 'fa' ? 'مکث کنترل‌شده' : 'Control Hold';
  }
  return lang === 'fa' ? 'پایین‌رفتن کنترل‌شده' : 'Control Lower';
}

function computeCameraPosition(
  preset: CameraPresetId,
  config: Exercise3DConfig
): [number, number, number] {
  const [tx, ty, tz] = config.cameraTarget;
  const d = config.cameraDistance * 1.15;

  const fxRaw = config.start.facingDir[0];
  const fzRaw = config.start.facingDir[2];
  const fLen = Math.hypot(fxRaw, fzRaw);
  const fx = fLen > 0.25 ? fxRaw / fLen : 0;
  const fz = fLen > 0.25 ? fzRaw / fLen : 1;
  const rx = fz;
  const rz = -fx;

  switch (preset) {
    case 'side':
      return [tx + rx * d * 1.04 + fx * 0.06, ty + d * 0.14, tz + rz * d * 1.04 + fz * 0.06];
    case 'front':
      return [tx + fx * d * 1.06 + rx * 0.06, ty + d * 0.16, tz + fz * d * 1.06 + rz * 0.06];
    case 'top':
      return [tx + (fx * 0.45 + rx * 0.22) * d, ty + d * 1.05, tz + (fz * 0.45 + rz * 0.22) * d];
    case 'three_quarter':
    default:
      return [tx + (fx * 0.76 + rx * 0.7) * d, ty + d * 0.3, tz + (fz * 0.76 + rz * 0.7) * d];
  }
}

const CAMERA_PRESETS: Array<{ id: CameraPresetId; fa: string; en: string }> = [
  { id: 'three_quarter', fa: 'سه‌رخ', en: '3/4' },
  { id: 'side', fa: 'کنار', en: 'Side' },
  { id: 'front', fa: 'روبرو', en: 'Front' },
  { id: 'top', fa: 'بالا', en: 'Top' },
];

function buildTrajectoryGroup(config: Exercise3DConfig): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const samples = 24;
  const leftPts: THREE.Vector3[] = [];
  const rightPts: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = config.cyclicOverride ? i / samples : (i / samples) * 0.5;
    const { pose } = evaluateExercisePose(config, config.alternating ? t * 2 : t);
    leftPts.push(new THREE.Vector3(pose.leftHand[0], pose.leftHand[1], pose.leftHand[2]));
    rightPts.push(new THREE.Vector3(pose.rightHand[0], pose.rightHand[1], pose.rightHand[2]));
  }
  const mat = new THREE.LineBasicMaterial({
    color: 0xc8f135,
    transparent: true,
    opacity: 0.72,
  });
  const leftGeo = new THREE.BufferGeometry().setFromPoints(leftPts);
  const rightGeo = new THREE.BufferGeometry().setFromPoints(rightPts);
  group.add(new THREE.Line(leftGeo, mat));
  group.add(new THREE.Line(rightGeo, mat));
  return {
    group,
    dispose: () => {
      leftGeo.dispose();
      rightGeo.dispose();
      mat.dispose();
    },
  };
}

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = React.memo(({
  exercise,
  patternOverride,
  primaryMusclesOverride,
  secondaryMusclesOverride,
  badgeLabel,
  tempoOverride,
  lang,
  compact = false,
}) => {
  const resolvedPattern: MotionPatternId = patternOverride ?? exercise?.motionPattern ?? 'pushup';
  const resolvedPrimary: MuscleId[] = primaryMusclesOverride ?? exercise?.primaryMuscles ?? EMPTY_MUSCLES;
  const resolvedSecondary: MuscleId[] = secondaryMusclesOverride ?? exercise?.secondaryMuscles ?? EMPTY_MUSCLES;
  const resolvedKey = exercise?.id ?? resolvedPattern;
  const primaryKey = resolvedPrimary.join(',');
  const secondaryKey = resolvedSecondary.join(',');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLInputElement | null>(null);
  const phaseBadgeRef = useRef<HTMLSpanElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [showPath, setShowPath] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('three_quarter');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Refs shared with the persistent Three.js loop (ZERO React re-renders per frame!)
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const showPathRef = useRef(showPath);
  const langRef = useRef(lang);
  const cycleRef = useRef(0);
  const lastPhaseRef = useRef<'concentric' | 'hold' | 'eccentric'>('concentric');
  const isScrubbingRef = useRef(false);
  const isDirtyRef = useRef(true);
  const configRef = useRef<Exercise3DConfig>(
    EXERCISE_3D_CONFIGS[resolvedPattern] ?? EXERCISE_3D_CONFIGS.pushup
  );
  const sceneObjectsRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    rig: HumanRig3D;
    materials: StudioMaterials;
    equipment: EquipmentInstance | null;
    trajectory: { group: THREE.Group; dispose: () => void } | null;
    applyPreset: (preset: CameraPresetId, cfg: Exercise3DConfig) => void;
    renderOnce: () => void;
    wakeLoop: () => void;
  } | null>(null);

  useEffect(() => {
    langRef.current = lang;
    if (phaseBadgeRef.current) {
      phaseBadgeRef.current.textContent = formatPhaseLabel(configRef.current, lastPhaseRef.current, lang);
    }
  }, [lang]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      sceneObjectsRef.current?.wakeLoop();
    }
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    showPathRef.current = showPath;
  }, [showPath]);

  // Persistent Three.js stage lifecycle (mounts once per component instance)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobileGpu =
      window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768;
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, compact ? 220 : 280);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isMobileGpu ? 'default' : 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    // Cap DPR to 1.5 on mobile touchscreens (~44% fewer shaded pixels than 2x with crisp edges)
    const maxDpr = isSoftwareGl ? 1 : isMobileGpu ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = isMobileGpu ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);
    scene.fog = new THREE.Fog(0x0b0f17, 5.2, 11.5);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x161b26, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.35);
    keyLight.position.set(2.8, 4.6, 3.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      // 512 shadow map on phones cuts shadow pass cost by 75% vs 1024
      const smSize = isMobileGpu ? 512 : 1024;
      keyLight.shadow.mapSize.set(smSize, smSize);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 11;
      const d = 2.4;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.05);
    rimLight.position.set(-3.2, 2.6, -2.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd9f99d, 0.36);
    fillLight.position.set(-1.8, 1.4, 2.6);
    scene.add(fillLight);

    const materials = createStudioMaterials(renderer);

    const floorGeo = new THREE.CircleGeometry(6.5, isMobileGpu ? 32 : 48);
    const floor = new THREE.Mesh(floorGeo, materials.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowPlaneGeo = new THREE.PlaneGeometry(2.35, 2.35);
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, materials.contactShadow);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.003;
    scene.add(shadowPlane);

    const rig = createHumanRig3D(materials);
    scene.add(rig.root);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 25);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.45;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let loopActive = false;
    let inViewport = true;
    let pageVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let lastTime = performance.now();
    let uiSyncAccum = 0;
    let dampingFramesLeft = 0;

    const syncUiDirect = (curPhase: 'concentric' | 'hold' | 'eccentric') => {
      if (scrubberRef.current && !isScrubbingRef.current) {
        scrubberRef.current.value = String(Math.round(cycleRef.current * 100));
      }
      if (phaseBadgeRef.current && curPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = curPhase;
        phaseBadgeRef.current.textContent = formatPhaseLabel(
          configRef.current,
          curPhase,
          langRef.current
        );
      }
    };

    const applyPreset = (preset: CameraPresetId, cfg: Exercise3DConfig) => {
      const [px, py, pz] = computeCameraPosition(preset, cfg);
      const [tx, ty, tz] = cfg.cameraTarget;
      camera.position.set(px, py, pz);
      controls.target.set(tx, ty, tz);
      controls.update();
      isDirtyRef.current = true;
    };

    const renderOnce = () => {
      const cfg = configRef.current;
      const { pose, progress, phaseLabel: curPhase } = evaluateExercisePose(cfg, cycleRef.current);
      rig.updatePose(pose, progress);
      sceneObjectsRef.current?.equipment?.update(rig, progress, pose);
      controls.update();
      renderer.render(scene, camera);
      syncUiDirect(curPhase);
      isDirtyRef.current = false;
    };

    const afterDraw = (next: () => void) => {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      const gl = renderer.getContext();
      if (gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (
              status === gl.ALREADY_SIGNALED ||
              status === gl.CONDITION_SATISFIED ||
              status === gl.WAIT_FAILED
            ) {
              gl.deleteSync(sync);
              timerId = window.setTimeout(() => {
                if (!disposed) rafId = requestAnimationFrame(next);
              }, 80);
            } else {
              timerId = window.setTimeout(poll, 16);
            }
          };
          poll();
          return;
        }
      }
      timerId = window.setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(next);
      }, 80);
    };

    const tick = () => {
      if (disposed) return;
      if (!inViewport || !pageVisible) {
        loopActive = false;
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.12);
      lastTime = now;

      const playing = isPlayingRef.current && !isScrubbingRef.current;
      const shouldStepCamera = dampingFramesLeft > 0;
      if (shouldStepCamera) dampingFramesLeft -= 1;

      if (!playing && !isDirtyRef.current && !shouldStepCamera) {
        // Idle pause: zero GPU/CPU burn when paused and not orbiting!
        loopActive = false;
        return;
      }

      const cfg = configRef.current;
      if (playing) {
        cycleRef.current = (cycleRef.current + (dt * speedRef.current) / cfg.cycleSeconds) % 1;
      }

      const { pose, progress, phaseLabel: curPhase } = evaluateExercisePose(cfg, cycleRef.current);
      rig.updatePose(pose, progress);
      sceneObjectsRef.current?.equipment?.update(rig, progress, pose);
      controls.update();
      renderer.render(scene, camera);
      isDirtyRef.current = false;

      // Update scrubber & phase badge via direct DOM refs (~12Hz, zero React renders!)
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08 || !playing) {
        uiSyncAccum = 0;
        syncUiDirect(curPhase);
      }

      afterDraw(tick);
    };

    const wakeLoop = () => {
      if (disposed || loopActive || !inViewport || !pageVisible) return;
      loopActive = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const onControlStart = () => {
      setHasInteracted(true);
      isDirtyRef.current = true;
      dampingFramesLeft = isSoftwareGl ? 2 : 18;
      wakeLoop();
    };
    const onControlChange = () => {
      isDirtyRef.current = true;
      dampingFramesLeft = isSoftwareGl ? 2 : 18;
      wakeLoop();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Pause WebGL automatically when scrolled offscreen or tab/phone screen is hidden
    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((e) => e.isIntersecting);
              inViewport = visible;
              if (visible) {
                isDirtyRef.current = true;
                wakeLoop();
              }
            },
            { threshold: 0.02 }
          )
        : null;
    intersectionObserver?.observe(container);

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible && inViewport) {
        isDirtyRef.current = true;
        wakeLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const initialCfg = configRef.current;
    const initialEq = createEquipment3D(initialCfg.equipment, materials);
    scene.add(initialEq.group);
    rig.setActiveMuscles(resolvedPrimary, resolvedSecondary);

    const initialTrajectory = buildTrajectoryGroup(initialCfg);
    initialTrajectory.group.visible = false;
    scene.add(initialTrajectory.group);

    sceneObjectsRef.current = {
      scene,
      camera,
      controls,
      rig,
      materials,
      equipment: initialEq,
      trajectory: initialTrajectory,
      applyPreset,
      renderOnce,
      wakeLoop,
    };

    applyPreset(initialCfg.defaultCamera, initialCfg);
    renderOnce();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 200);
        const h = Math.max(Math.floor(entry.contentRect.height), 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        isDirtyRef.current = true;
        if (inViewport && pageVisible) renderOnce();
      }
    });
    resizeObserver.observe(container);

    wakeLoop();

    return () => {
      disposed = true;
      loopActive = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      sceneObjectsRef.current?.trajectory?.dispose();
      sceneObjectsRef.current?.equipment?.dispose();
      rig.dispose();
      floorGeo.dispose();
      shadowPlaneGeo.dispose();
      materials.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      sceneObjectsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hot-swap exercise rig muscles, equipment, trajectory, and camera only when key/pattern actually changes
  useEffect(() => {
    const cfg = EXERCISE_3D_CONFIGS[resolvedPattern] ?? EXERCISE_3D_CONFIGS.pushup;
    configRef.current = cfg;
    cycleRef.current = 0;
    lastPhaseRef.current = 'concentric';
    if (scrubberRef.current) scrubberRef.current.value = '0';
    if (phaseBadgeRef.current) {
      phaseBadgeRef.current.textContent = formatPhaseLabel(cfg, 'concentric', langRef.current);
    }
    setCameraPreset(cfg.defaultCamera);

    const ctx = sceneObjectsRef.current;
    if (!ctx) return;

    if (ctx.equipment) {
      ctx.scene.remove(ctx.equipment.group);
      ctx.equipment.dispose();
    }
    const nextEq = createEquipment3D(cfg.equipment, ctx.materials);
    ctx.scene.add(nextEq.group);
    ctx.equipment = nextEq;

    if (ctx.trajectory) {
      ctx.scene.remove(ctx.trajectory.group);
      ctx.trajectory.dispose();
    }
    const nextTraj = buildTrajectoryGroup(cfg);
    nextTraj.group.visible = showPathRef.current;
    ctx.scene.add(nextTraj.group);
    ctx.trajectory = nextTraj;

    ctx.rig.setActiveMuscles(resolvedPrimary, resolvedSecondary);
    ctx.applyPreset(cfg.defaultCamera, cfg);
    ctx.renderOnce();
    ctx.wakeLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedKey, resolvedPattern, primaryKey, secondaryKey]);

  useEffect(() => {
    const ctx = sceneObjectsRef.current;
    if (!ctx?.trajectory) return;
    ctx.trajectory.group.visible = showPath;
    ctx.renderOnce();
  }, [showPath]);

  const handleCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    setHasInteracted(true);
    const ctx = sceneObjectsRef.current;
    if (ctx) {
      ctx.applyPreset(preset, configRef.current);
      ctx.renderOnce();
      ctx.wakeLoop();
    }
  };

  const handleScrub = (val: number) => {
    const pct = Math.max(0, Math.min(100, val));
    cycleRef.current = pct / 100;
    const { phaseLabel: curPhase } = evaluateExercisePose(configRef.current, cycleRef.current);
    if (phaseBadgeRef.current && curPhase !== lastPhaseRef.current) {
      lastPhaseRef.current = curPhase;
      phaseBadgeRef.current.textContent = formatPhaseLabel(
        configRef.current,
        curPhase,
        langRef.current
      );
    }
    sceneObjectsRef.current?.renderOnce();
  };

  const currentCfg = EXERCISE_3D_CONFIGS[resolvedPattern] ?? EXERCISE_3D_CONFIGS.pushup;
  const initialPhaseText = formatPhaseLabel(currentCfg, lastPhaseRef.current, lang);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/[0.075] bg-[#0B0D12]">
      {/* 3D WebGL Interactive Stage */}
      <div
        className={`relative w-full overflow-hidden select-none ${
          compact ? 'h-[245px] sm:h-[268px]' : 'h-[296px] sm:h-[348px]'
        }`}
      >
        <div
          ref={mountRef}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          aria-label={lang === 'fa' ? 'نمایش سه‌بعدی حرکت' : '3D Exercise Demonstration'}
        />

        {/* Subtle Solid Corner Badges */}
        <div className="pointer-events-none absolute top-3 start-3 flex items-center gap-1.5">
          <span className="rounded-lg border border-white/10 bg-[#12151E]/92 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#C8F135]">
            {badgeLabel ?? '3D'}
          </span>
          <span
            ref={phaseBadgeRef}
            className="rounded-lg border border-white/10 bg-[#12151E]/92 px-2.5 py-1 text-[10px] font-semibold text-zinc-200"
          >
            {initialPhaseText}
          </span>
        </div>

        {!hasInteracted && !contextLost && (
          <div className="pointer-events-none absolute top-3 end-3 rounded-lg border border-white/10 bg-[#12151E]/92 px-2.5 py-1 text-[10px] font-medium text-zinc-300">
            {lang === 'fa' ? '۳۶۰° بچرخانید' : 'Drag 360°'}
          </div>
        )}

        {/* Muscle Legend */}
        <div className="pointer-events-none absolute bottom-2.5 start-3 flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#12151E]/90 px-2.5 py-1 text-[10px] text-zinc-300">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#C8F135]" />
            {lang === 'fa' ? 'اصلی' : 'Primary'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            {lang === 'fa' ? 'کمکی' : 'Secondary'}
          </span>
        </div>

        {contextLost && (
          <div className="absolute inset-0 overflow-auto bg-[#0B0D12] p-4">
            <MuscleAnatomyMap
              primaryMuscles={resolvedPrimary}
              secondaryMuscles={resolvedSecondary}
              lang={lang}
              compact
            />
          </div>
        )}
      </div>

      {/* Compact Mobile-First 3D Control Dock */}
      <div className="space-y-2.5 border-t border-white/[0.06] bg-[#111319] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C8F135] text-[#08090C] transition-transform active:scale-95"
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          </button>

          <input
            ref={scrubberRef}
            type="range"
            min={0}
            max={100}
            defaultValue={0}
            onPointerDown={() => {
              isScrubbingRef.current = true;
            }}
            onPointerUp={() => {
              isScrubbingRef.current = false;
              sceneObjectsRef.current?.wakeLoop();
            }}
            onPointerCancel={() => {
              isScrubbingRef.current = false;
              sceneObjectsRef.current?.wakeLoop();
            }}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label={lang === 'fa' ? 'اسلایدر فاز حرکت' : 'Movement phase scrubber'}
            className="h-1.5 flex-1 cursor-pointer rounded-full bg-white/10 accent-[#C8F135]"
          />

          <button
            type="button"
            onClick={() => setShowPath((v) => !v)}
            title={lang === 'fa' ? 'نمایش مسیر حرکت' : 'Toggle Form Path'}
            aria-label={lang === 'fa' ? 'نمایش مسیر حرکت' : 'Toggle Form Path'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              showPath
                ? 'border-[#C8F135]/40 bg-[#C8F135]/15 text-[#C8F135]'
                : 'border-white/8 bg-white/[0.04] text-zinc-300 hover:text-white'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            className={`h-9 shrink-0 rounded-xl border px-2.5 text-xs font-extrabold transition-colors ${
              speed === 0.5
                ? 'border-[#C8F135]/40 bg-[#C8F135]/15 text-[#C8F135]'
                : 'border-white/8 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            {speed === 0.5 ? '0.5×' : '1×'}
          </button>

          <button
            type="button"
            onClick={() => handleCameraPreset(configRef.current.defaultCamera)}
            aria-label={lang === 'fa' ? 'بازنشانی زاویه دوربین' : 'Reset camera view'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-white/[0.04] text-zinc-300 transition-transform hover:text-white active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="grid flex-1 grid-cols-4 gap-1.5">
            {CAMERA_PRESETS.map((preset) => {
              const active = cameraPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleCameraPreset(preset.id)}
                  className={`rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                    active
                      ? 'bg-white/14 text-white'
                      : 'bg-white/[0.03] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  {lang === 'fa' ? preset.fa : preset.en}
                </button>
              );
            })}
          </div>
          {(tempoOverride || exercise) && (
            <span className="font-num hidden shrink-0 items-center rounded-lg bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-zinc-400 sm:inline-flex">
              {tempoOverride ??
                `${exercise!.tempo.eccentric} · ${exercise!.tempo.pause} · ${exercise!.tempo.concentric}`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
