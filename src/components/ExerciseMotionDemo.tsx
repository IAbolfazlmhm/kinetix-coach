import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Exercise, Language } from '../types/workout';
import { createEquipment3D, EquipmentInstance } from './three/equipmentBuilder';
import { evaluateExercisePose, EXERCISE_3D_CONFIGS } from './three/exerciseAnimations';
import { createHumanRig3D, HumanRig3D } from './three/humanRig';
import { createStudioMaterials, StudioMaterials } from './three/materials';
import { CameraPresetId, Exercise3DConfig } from './three/types';

interface ExerciseMotionDemoProps {
  exercise: Exercise;
  lang: Language;
  compact?: boolean;
}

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

function computeCameraPosition(
  preset: CameraPresetId,
  config: Exercise3DConfig
): [number, number, number] {
  const [tx, ty, tz] = config.cameraTarget;
  const d = config.cameraDistance * 1.15;
  switch (preset) {
    case 'side':
      return [tx + d * 1.02, ty + d * 0.14, tz + 0.08];
    case 'front':
      return [tx + 0.08, ty + d * 0.16, tz + d * 1.05];
    case 'top':
      return [tx + d * 0.25, ty + d * 1.05, tz + d * 0.55];
    case 'three_quarter':
    default:
      return [tx + d * 0.72, ty + d * 0.3, tz + d * 0.78];
  }
}

const CAMERA_PRESETS: Array<{ id: CameraPresetId; fa: string; en: string }> = [
  { id: 'three_quarter', fa: 'سه‌رخ', en: '3/4' },
  { id: 'side', fa: 'کنار', en: 'Side' },
  { id: 'front', fa: 'روبرو', en: 'Front' },
  { id: 'top', fa: 'بالا', en: 'Top' },
];

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  exercise,
  lang,
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('three_quarter');
  const [phasePct, setPhasePct] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState<'concentric' | 'hold' | 'eccentric'>('concentric');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Refs shared with the persistent Three.js loop (zero React re-renders per frame)
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const cycleRef = useRef(0);
  const isScrubbingRef = useRef(false);
  const configRef = useRef<Exercise3DConfig>(
    EXERCISE_3D_CONFIGS[exercise.motionPattern] ?? EXERCISE_3D_CONFIGS.pushup
  );
  const sceneObjectsRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    rig: HumanRig3D;
    materials: StudioMaterials;
    equipment: EquipmentInstance | null;
    applyPreset: (preset: CameraPresetId, cfg: Exercise3DConfig) => void;
    renderOnce: () => void;
  } | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Persistent Three.js stage lifecycle (mounts once per component instance)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, compact ? 220 : 280);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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

    // Studio Scene & Atmospheric Depth
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);
    scene.fog = new THREE.Fog(0x0b0f17, 5.2, 11.5);

    // PMREM IBL Studio Environment (identical for GPU & software GL)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    // 3-Point Warm/Cool Studio Lighting
    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x161b26, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.35);
    keyLight.position.set(2.8, 4.6, 3.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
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

    // Shared PBR Studio Materials + Gym Floor + Grounding Contact Shadow
    const materials = createStudioMaterials(renderer);

    const floorGeo = new THREE.CircleGeometry(6.5, 48);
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

    // 3D Sculpted Athlete Rig
    const rig = createHumanRig3D(materials);
    scene.add(rig.root);

    // Camera & Interactive OrbitControls
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 25);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.45;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;

    const onControlStart = () => setHasInteracted(true);
    controls.addEventListener('start', onControlStart);

    const applyPreset = (preset: CameraPresetId, cfg: Exercise3DConfig) => {
      const [px, py, pz] = computeCameraPosition(preset, cfg);
      const [tx, ty, tz] = cfg.cameraTarget;
      camera.position.set(px, py, pz);
      controls.target.set(tx, ty, tz);
      controls.update();
    };

    const renderOnce = () => {
      const cfg = configRef.current;
      const { pose, progress } = evaluateExercisePose(cfg, cycleRef.current);
      rig.updatePose(pose, progress);
      sceneObjectsRef.current?.equipment?.update(rig, progress, pose);
      controls.update();
      renderer.render(scene, camera);
    };

    // Build initial equipment & pose
    const initialCfg = configRef.current;
    const initialEq = createEquipment3D(initialCfg.equipment, materials);
    scene.add(initialEq.group);
    rig.setActiveMuscles(exercise.primaryMuscles, exercise.secondaryMuscles);

    sceneObjectsRef.current = {
      scene,
      camera,
      controls,
      rig,
      materials,
      equipment: initialEq,
      applyPreset,
      renderOnce,
    };

    applyPreset(initialCfg.defaultCamera, initialCfg);
    renderOnce();

    // ResizeObserver for responsive mobile/desktop framing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 200);
        const h = Math.max(Math.floor(entry.contentRect.height), 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        renderOnce();
      }
    });
    resizeObserver.observe(container);

    // Software-GL friendly paced animation loop (fenceSync + 80ms pause on SwiftShader)
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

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
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              timerId = window.setTimeout(() => {
                if (!disposed) rafId = requestAnimationFrame(next);
              }, 80);
            } else if (status === gl.WAIT_FAILED) {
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
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.12);
      lastTime = now;

      const cfg = configRef.current;
      if (isPlayingRef.current && !isScrubbingRef.current) {
        cycleRef.current = (cycleRef.current + (dt * speedRef.current) / cfg.cycleSeconds) % 1;
      }

      const { pose, progress, phaseLabel: curPhase } = evaluateExercisePose(cfg, cycleRef.current);
      rig.updatePose(pose, progress);
      sceneObjectsRef.current?.equipment?.update(rig, progress, pose);
      controls.update();
      renderer.render(scene, camera);

      // Update lightweight UI progress bar at ~12Hz to avoid React overhead
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08) {
        uiSyncAccum = 0;
        setPhasePct(Math.round(cycleRef.current * 100));
        setPhaseLabel(curPhase);
      }

      afterDraw(tick);
    };

    afterDraw(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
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

  // Hot-swap exercise rig muscles, 3D equipment, and framing when `exercise` changes
  useEffect(() => {
    const cfg = EXERCISE_3D_CONFIGS[exercise.motionPattern] ?? EXERCISE_3D_CONFIGS.pushup;
    configRef.current = cfg;
    cycleRef.current = 0;
    setPhasePct(0);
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

    ctx.rig.setActiveMuscles(exercise.primaryMuscles, exercise.secondaryMuscles);
    ctx.applyPreset(cfg.defaultCamera, cfg);
    ctx.renderOnce();
  }, [exercise.id, exercise.motionPattern, exercise.primaryMuscles, exercise.secondaryMuscles]);

  const handleCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    setHasInteracted(true);
    const ctx = sceneObjectsRef.current;
    if (ctx) {
      ctx.applyPreset(preset, configRef.current);
      ctx.renderOnce();
    }
  };

  const handleScrub = (val: number) => {
    const pct = Math.max(0, Math.min(100, val));
    cycleRef.current = pct / 100;
    setPhasePct(pct);
    const { phaseLabel: curPhase } = evaluateExercisePose(configRef.current, cycleRef.current);
    setPhaseLabel(curPhase);
    sceneObjectsRef.current?.renderOnce();
  };

  const phaseText =
    phaseLabel === 'concentric'
      ? lang === 'fa'
        ? 'انقباض (فشار)'
        : 'Lift / Drive'
      : phaseLabel === 'hold'
        ? lang === 'fa'
          ? 'مکث اوج'
          : 'Peak Hold'
        : lang === 'fa'
          ? 'بازگشت کنترل‌شده'
          : 'Control Lower';

  return (
    <div className="rounded-3xl bg-[#0B0F17] border border-white/[0.08] overflow-hidden shadow-xl">
      {/* 3D WebGL Interactive Stage */}
      <div
        className={`relative w-full overflow-hidden select-none ${
          compact ? 'h-[235px] sm:h-[260px]' : 'h-[290px] sm:h-[340px]'
        }`}
      >
        <div
          ref={mountRef}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          aria-label={lang === 'fa' ? 'نمایش سه‌بعدی حرکت' : '3D Exercise Demonstration'}
        />

        {/* Subtle Solid Corner Badges (NO backdrop-blur over WebGL, NO pulsing dots) */}
        <div className="pointer-events-none absolute top-3 start-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-[#141923]/92 border border-white/10 text-[10px] font-bold text-[#C8F135] tracking-wide">
            3D
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#141923]/92 border border-white/10 text-[10px] font-semibold text-zinc-200">
            {phaseText}
          </span>
        </div>

        {!hasInteracted && !contextLost && (
          <div className="pointer-events-none absolute top-3 end-3 px-2.5 py-1 rounded-lg bg-[#141923]/92 border border-white/10 text-[10px] font-medium text-zinc-300">
            {lang === 'fa' ? '۳۶۰° بچرخانید' : 'Drag 360°'}
          </div>
        )}

        {/* Muscle Legend (Bottom-Start inside canvas corner) */}
        <div className="pointer-events-none absolute bottom-2.5 start-3 flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-[#141923]/90 border border-white/10 text-[10px] text-zinc-300">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#C8F135]" />
            {lang === 'fa' ? 'اصلی' : 'Primary'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            {lang === 'fa' ? 'کمکی' : 'Secondary'}
          </span>
        </div>

        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0F17] p-6 text-center gap-2">
            <p className="text-sm font-bold text-white">
              {lang === 'fa'
                ? 'نمایشگر سه‌بعدی موقتاً در دسترس نیست'
                : '3D Viewer temporarily unavailable'}
            </p>
            <p className="text-xs text-zinc-400">
              {lang === 'fa'
                ? 'لطفاً صفحه را مجدداً بارگذاری کنید.'
                : 'Please reload the page to restore WebGL.'}
            </p>
          </div>
        )}
      </div>

      {/* Compact Mobile-First 3D Control Dock (Outside WebGL Canvas) */}
      <div className="px-3.5 py-3 bg-[#12161F] border-t border-white/[0.06] space-y-2.5">
        {/* Phase Scrubber */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-xl bg-[#C8F135] text-zinc-950 flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={phasePct}
            onPointerDown={() => {
              isScrubbingRef.current = true;
            }}
            onPointerUp={() => {
              isScrubbingRef.current = false;
            }}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label={lang === 'fa' ? 'اسلایدر فاز حرکت' : 'Movement phase scrubber'}
            className="flex-1 h-1.5 accent-[#C8F135] bg-white/10 rounded-full cursor-pointer"
          />

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            className={`px-2.5 h-9 rounded-xl text-xs font-extrabold border transition-colors shrink-0 ${
              speed === 0.5
                ? 'bg-[#C8F135]/15 border-[#C8F135]/40 text-[#C8F135]'
                : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            {speed === 0.5 ? '0.5×' : '1×'}
          </button>

          <button
            type="button"
            onClick={() => handleCameraPreset(configRef.current.defaultCamera)}
            aria-label={lang === 'fa' ? 'بازنشانی زاویه دوربین' : 'Reset camera view'}
            className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 1-Tap Camera Angle Presets */}
        <div className="grid grid-cols-4 gap-1.5">
          {CAMERA_PRESETS.map((preset) => {
            const active = cameraPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleCameraPreset(preset.id)}
                className={`py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-white/14 text-white border border-white/20'
                    : 'bg-white/[0.03] text-zinc-400 border border-transparent hover:text-zinc-200 hover:bg-white/[0.06]'
                }`}
              >
                {lang === 'fa' ? preset.fa : preset.en}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
