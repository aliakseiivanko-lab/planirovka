import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { HOUSE_PLANS, PLAN_ORDER, formatMeters, getPlanMetrics } from '../data/plans';
import type { PlanVariantId, WallSystemId } from '../types/plan';
import { type BuiltHouseRig, buildHouse3D } from './house3dBuilder';

type CutawayMode = 'full' | 'f2' | 'f1';
type CameraPresetId = 'iso' | 'front' | 'top' | 'back';

interface House3DViewerProps {
  variant: PlanVariantId;
  wallSystemId: WallSystemId;
  showTerrace: boolean;
  onToggleTerrace: (value: boolean) => void;
  onSelectVariant: (id: PlanVariantId) => void;
}

const CAMERA_PRESET_LABELS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'iso', label: '3/4' },
  { id: 'front', label: 'Фасад' },
  { id: 'top', label: 'Сверху' },
  { id: 'back', label: 'Двор' },
];

function getPresetCamera(preset: CameraPresetId, isTwoStory: boolean) {
  const heightBoost = isTwoStory ? 1.8 : 0;
  const targetY = isTwoStory ? 3.6 : 1.7;
  switch (preset) {
    case 'front':
      return { pos: new THREE.Vector3(0.5, 4.2 + heightBoost * 0.7, 18.2), target: new THREE.Vector3(0, targetY, 0) };
    case 'top':
      return { pos: new THREE.Vector3(0.2, 20 + heightBoost * 2.0, 4.8), target: new THREE.Vector3(0, 1.2, 0) };
    case 'back':
      return { pos: new THREE.Vector3(-13.8, 9.2 + heightBoost * 0.5, -15.2), target: new THREE.Vector3(0, targetY, 0) };
    case 'iso':
    default:
      return isTwoStory
        ? { pos: new THREE.Vector3(14.2, 9.8, 16.2), target: new THREE.Vector3(0, 3.6, 0) }
        : { pos: new THREE.Vector3(12.2, 8.2, 13.8), target: new THREE.Vector3(0, 1.7, 0) };
  }
}

export function House3DViewer({
  variant,
  wallSystemId,
  showTerrace,
  onToggleTerrace,
  onSelectVariant,
}: House3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cutaway, setCutaway] = useState<CutawayMode>('full');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('iso');
  const [explode, setExplode] = useState<number>(0);
  const [plinthClosed, setPlinthClosed] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const plan = HOUSE_PLANS[variant];
  const isTwoStory = plan.floors.length === 2;
  const metrics = getPlanMetrics(plan, wallSystemId);

  // Refs bridging React controls into the persistent Three.js scene
  const rigRef = useRef<BuiltHouseRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const maxAnisoRef = useRef<number>(4);
  const cutawayRef = useRef<CutawayMode>(cutaway);
  const explodeRef = useRef<number>(explode);
  const plinthClosedRef = useRef<boolean>(plinthClosed);
  const showTerraceRef = useRef<boolean>(showTerrace);
  const camTargetPosRef = useRef<THREE.Vector3 | null>(null);
  const camTargetLookRef = useRef<THREE.Vector3 | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);

  // Keep refs synced & trigger on-demand render
  useEffect(() => {
    cutawayRef.current = cutaway;
    const rig = rigRef.current;
    if (rig) {
      rig.roofGroup.visible = cutaway === 'full';
      if (rig.floor2Group) {
        rig.floor2Group.visible = cutaway !== 'f1';
      }
      requestRenderRef.current();
    }
  }, [cutaway]);

  useEffect(() => {
    plinthClosedRef.current = plinthClosed;
    const rig = rigRef.current;
    if (rig) {
      rig.plinthGroup.visible = plinthClosed;
      requestRenderRef.current();
    }
  }, [plinthClosed]);

  useEffect(() => {
    showTerraceRef.current = showTerrace;
  }, [showTerrace]);

  useEffect(() => {
    explodeRef.current = explode;
    requestRenderRef.current();
  }, [explode]);

  // Reset cutaway when switching between 1-story & 2-story plans
  useEffect(() => {
    if (!isTwoStory && cutaway === 'f2') {
      setCutaway('full');
    }
  }, [isTwoStory, cutaway]);

  // Initialize Three.js WebGL renderer ONCE on mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe2eaf2);
    scene.fog = new THREE.Fog(0xe2eaf2, 26, 68);
    sceneRef.current = scene;

    // Mandatory studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/cool architectural daylight lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x8b8676, 0.72);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xfff1d6, 1.55);
    sunKey.position.set(14, 19, 13);
    sunKey.castShadow = !isSoftwareGl;
    sunKey.shadow.mapSize.width = 1024;
    sunKey.shadow.mapSize.height = 1024;
    sunKey.shadow.camera.near = 2;
    sunKey.shadow.camera.far = 55;
    sunKey.shadow.camera.left = -15;
    sunKey.shadow.camera.right = 15;
    sunKey.shadow.camera.top = 15;
    sunKey.shadow.camera.bottom = -15;
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.normalBias = 0.025;
    scene.add(sunKey);

    const rimFill = new THREE.DirectionalLight(0xc7dcf5, 0.48);
    rimFill.position.set(-14, 10, -12);
    scene.add(rimFill);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 120);
    const initialCam = getPresetCamera('iso', HOUSE_PLANS[variant].floors.length === 2);
    camera.position.copy(initialCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.12;
    controls.minDistance = 7;
    controls.maxDistance = 36;
    controls.update();

    // Coalesced on-demand render scheduler (with afterDraw fenceSync pacing on software WebGL)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        let animating = false;

        // Smooth camera preset transition
        if (camTargetPosRef.current && camTargetLookRef.current) {
          if (isSoftwareGl) {
            camera.position.copy(camTargetPosRef.current);
            controls.target.copy(camTargetLookRef.current);
            camTargetPosRef.current = null;
            camTargetLookRef.current = null;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetPosRef.current.x, 7, delta);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetPosRef.current.y, 7, delta);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetPosRef.current.z, 7, delta);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, camTargetLookRef.current.x, 7, delta);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, camTargetLookRef.current.y, 7, delta);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, camTargetLookRef.current.z, 7, delta);
            if (
              camera.position.distanceTo(camTargetPosRef.current) < 0.04 &&
              controls.target.distanceTo(camTargetLookRef.current) < 0.04
            ) {
              camTargetPosRef.current = null;
              camTargetLookRef.current = null;
            } else {
              animating = true;
            }
          }
        }

        // Smooth exploded-view layer offset
        const rig = rigRef.current;
        if (rig) {
          const t = explodeRef.current / 100;
          const roofTarget = rig.roofBaseY + t * (rig.floor2Group ? 3.4 : 2.3);
          const f2Target = rig.floor2BaseY + t * 1.7;
          if (isSoftwareGl) {
            rig.roofGroup.position.y = roofTarget;
            if (rig.floor2Group) rig.floor2Group.position.y = f2Target;
          } else {
            rig.roofGroup.position.y = THREE.MathUtils.damp(rig.roofGroup.position.y, roofTarget, 8, delta);
            if (Math.abs(rig.roofGroup.position.y - roofTarget) > 0.01) animating = true;
            if (rig.floor2Group) {
              rig.floor2Group.position.y = THREE.MathUtils.damp(rig.floor2Group.position.y, f2Target, 8, delta);
              if (Math.abs(rig.floor2Group.position.y - f2Target) > 0.01) animating = true;
            }
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && !isSoftwareGl) animating = true;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || animating) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      // Cancel scripted camera transition immediately so user stays in control
      camTargetPosRef.current = null;
      camTargetLookRef.current = null;
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    // Build initial house right away
    const initialRig = buildHouse3D(HOUSE_PLANS[variant], wallSystemId, maxAnisoRef.current, showTerraceRef.current);
    initialRig.roofGroup.visible = cutawayRef.current === 'full';
    initialRig.plinthGroup.visible = plinthClosedRef.current;
    initialRig.terraceGroup.visible = showTerraceRef.current;
    if (initialRig.floor2Group) initialRig.floor2Group.visible = cutawayRef.current !== 'f1';
    scene.add(initialRig.root);
    rigRef.current = initialRig;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      controls.dispose();
      if (rigRef.current) {
        scene.remove(rigRef.current.root);
        rigRef.current.dispose();
        rigRef.current = null;
      }
      envTex.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild 3D geometry cleanly whenever plan, wall thickness, or terrace door changes
  const didMountBuildRef = useRef(false);
  const lastPlanIdRef = useRef(plan.id);
  const lastWallIdRef = useRef(wallSystemId);
  useEffect(() => {
    if (!didMountBuildRef.current) {
      didMountBuildRef.current = true;
      return;
    }
    const scene = sceneRef.current;
    if (!scene) return;
    if (rigRef.current) {
      scene.remove(rigRef.current.root);
      rigRef.current.dispose();
    }
    const nextRig = buildHouse3D(plan, wallSystemId, maxAnisoRef.current, showTerrace);
    nextRig.roofGroup.visible = cutawayRef.current === 'full';
    nextRig.plinthGroup.visible = plinthClosedRef.current;
    nextRig.terraceGroup.visible = showTerrace;
    if (nextRig.floor2Group) {
      nextRig.floor2Group.visible = cutawayRef.current !== 'f1';
    }
    scene.add(nextRig.root);
    rigRef.current = nextRig;

    // Only reposition the camera when switching house plans or wall system, not when toggling the terrace door
    if (lastPlanIdRef.current !== plan.id || lastWallIdRef.current !== wallSystemId) {
      lastPlanIdRef.current = plan.id;
      lastWallIdRef.current = wallSystemId;
      const presetTarget = getPresetCamera(cameraPreset, isTwoStory);
      camTargetPosRef.current = presetTarget.pos;
      camTargetLookRef.current = presetTarget.target;
    }
    requestRenderRef.current();
  }, [plan, wallSystemId, isTwoStory, cameraPreset, showTerrace]);

  const handlePresetClick = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    const p = getPresetCamera(preset, isTwoStory);
    camTargetPosRef.current = p.pos;
    camTargetLookRef.current = p.target;
    requestRenderRef.current();
  };

  return (
    <section
      id="view-3d"
      aria-labelledby="view-3d-title"
      className="max-w-[1360px] mx-auto px-5 md:px-8 py-6 scroll-mt-20"
    >
      <div className="mb-4 flex flex-col md:flex-row md:items-end justify-between gap-2">
        <div>
          <h2 id="view-3d-title" className="text-2xl font-semibold tracking-tight text-[#171C22]">
            Интерактивная 3D-модель — {plan.name}
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            Вращайте мышью и приближайте колёсиком · Потолки 2,70 м · Реальная геометрия стен, окон, свай и лестницы
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-[#64748B] whitespace-nowrap">
          {formatMeters(metrics.exteriorW)} × {formatMeters(metrics.exteriorH)} · {plan.pileCount} свай · {isTwoStory ? 'конёк 7,61 м' : 'конёк 4,88 м'}
        </div>
      </div>

      {/* Unobstructed 3D stage with minimal top-left title badge & collapsible bottom dock */}
      <div className="relative w-full h-[500px] sm:h-[560px] border border-[#DDE2E7] bg-[#E2EAF2] overflow-hidden">
        {webglError ? (
          <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-[#475569]">
            Не удалось инициализировать WebGL для 3D-просмотра. Попробуйте обновить страницу или включить аппаратное ускорение в браузере.
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" />
        )}

        {/* Minimal static top-left spec badge (no backdrop-blur over WebGL, no pulsating dots) */}
        <div className="pointer-events-none absolute top-4 left-4 bg-white/95 border border-[#DDE2E7] px-3.5 py-2 text-xs">
          <div className="font-semibold text-[#171C22]">{plan.name}</div>
          <div className="font-mono tabular-nums text-[#64748B] mt-0.5">
            {isTwoStory ? '2 этажа · 2,70 / 2,70 м' : '1 этаж · 2,70 м'} · {plan.pileGrid} свай
          </div>
        </div>

        {/* Collapsible bottom control dock (solid rgba surface, zero side-panel clutter) */}
        <div
          className="absolute inset-x-0 mx-auto bottom-4 w-[min(1190px,97%)] flex flex-col items-center transition-transform duration-300"
          style={{ transform: dockOpen ? 'translateY(0)' : 'translateY(calc(100% - 34px))' }}
        >
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 border border-b-0 border-[#DDE2E7] text-[11px] font-medium text-[#475569] hover:text-[#171C22] transition-colors"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                Скрыть панель
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                Панель управления 3D
              </>
            )}
          </button>

          <div className="w-full bg-white/95 border border-[#DDE2E7] px-3 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
            {/* Project switcher */}
            <div role="group" aria-label="Выбор проекта в 3D" className="inline-flex flex-wrap lg:flex-nowrap gap-0.5 p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]">
              {PLAN_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectVariant(id)}
                  className={`px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    variant === id ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                  }`}
                >
                  {HOUSE_PLANS[id].name}
                </button>
              ))}
            </div>

            {/* Cutaway mode */}
            <div role="group" aria-label="Режим разреза 3D" className="inline-flex gap-0.5 p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setCutaway('full')}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  cutaway === 'full' ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                }`}
              >
                С крышей
              </button>
              {isTwoStory && (
                <button
                  type="button"
                  onClick={() => setCutaway('f2')}
                  className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    cutaway === 'f2' ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                  }`}
                >
                  2-й этаж
                </button>
              )}
              <button
                type="button"
                onClick={() => setCutaway('f1')}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  cutaway === 'f1' ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                }`}
              >
                {isTwoStory ? '1-й этаж' : 'Без крыши'}
              </button>
            </div>

            {/* Camera presets */}
            <div role="group" aria-label="Ракурс камеры" className="inline-flex gap-0.5 p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]">
              {CAMERA_PRESET_LABELS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetClick(p.id)}
                  className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    cameraPreset === p.id ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Pile skirting toggle (defaults to enclosed Цоколь) */}
            <div role="group" aria-label="Обшивка цоколя" className="inline-flex gap-0.5 p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setPlinthClosed(true)}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  plinthClosed ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                }`}
              >
                Цоколь
              </button>
              <button
                type="button"
                onClick={() => setPlinthClosed(false)}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  !plinthClosed ? 'bg-white text-[#1B4D7E] shadow-sm' : 'text-[#475569] hover:text-[#171C22]'
                }`}
              >
                Сваи
              </button>
            </div>

            {/* Optional Phase-2 add-on terrace checkbox */}
            <label className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-medium text-[#334155] cursor-pointer whitespace-nowrap select-none hover:text-[#171C22]">
              <input
                type="checkbox"
                checked={showTerrace}
                onChange={(e) => onToggleTerrace(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#1B4D7E] cursor-pointer"
              />
              <span>Терраса</span>
            </label>

            {/* Exploded view slider */}
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] whitespace-nowrap">
              <span>Разнос</span>
              <input
                type="range"
                min={0}
                max={100}
                value={explode}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  explodeRef.current = val;
                  setExplode(val);
                  if (val > 0 && cutawayRef.current !== 'full') {
                    cutawayRef.current = 'full';
                    setCutaway('full');
                    const rig = rigRef.current;
                    if (rig) {
                      rig.roofGroup.visible = true;
                      if (rig.floor2Group) rig.floor2Group.visible = true;
                    }
                  }
                  requestRenderRef.current();
                }}
                aria-label="Разнос этажей и крыши"
                className="w-20 accent-[#1B4D7E] cursor-pointer"
              />
              <span className="font-mono tabular-nums w-8 text-right">{explode}%</span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
