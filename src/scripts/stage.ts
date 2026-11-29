/**
 * One 3D scene for the whole page.
 *
 * A single fixed, transparent canvas sits above the content (pointer-events: none).
 * Sections mark empty spots with `data-stage="<name>"`. The same set of blocks
 * follows the visitor down the page and rearranges into that section's formation,
 * centered on its anchor:
 *
 *   hero      the product is built week by week (synced with the project log)
 *   process   five columns, one per step; the step being read turns blue
 *   services  website page · web-app dashboard · phone
 *   work      a laptop and a phone
 *   contact   the finished structure with one empty slot: "your project goes here"
 *
 * Interaction: tilts toward the mouse, drag any anchor to rotate, scroll to morph.
 */
import * as THREE from 'three';

export interface StageOptions {
  reducedMotion: boolean;
  /** Fewer pixels for phones and low-power devices. */
  light: boolean;
  /** Hero only: called when the build moves to another week (0–4), or `done` once finished. */
  onWeek?: (week: number, done: boolean) => void;
}

type Kind = 'block' | 'marker' | 'launch' | 'base' | 'muted';
type V3 = [number, number, number];

interface Slot {
  pos: V3;
  kind: Kind;
  scale?: V3;
}

interface Formation {
  slab: Slot | null;
  cubes: Slot[];
  /** Point (in formation units) that sits at the anchor's center. */
  center: V3;
  /** Approximate on-screen width/height in formation units, used to fit the anchor. */
  size: [number, number];
  /** Base rotation around the vertical axis. */
  yaw: number;
}

// ---- Timing (seconds) ---------------------------------------------------------
const WEEK = 1.7;
const DROP = 0.6;
const STAGGER = 0.09;
const BUILD_END = WEEK * 5;
const HOLD = 2.8;
const TEAR_DOWN = 0.9;
const PAUSE = 0.5;
const LOOP = BUILD_END + HOLD + TEAR_DOWN + PAUSE;
const FINISHED_T = BUILD_END + 0.5;

// ---- Geometry -------------------------------------------------------------------
const SLAB_H = 0.3;
const SLAB_W = 4.4;
const GAP = 0.08;
const Y0 = SLAB_H + 0.5; // center height of a ground-floor cube
const POOL = 19; // cubes in the largest formation (the hero)
/** Turns a formation so its +z side faces the camera, keeping a bit of depth. */
const FACING_YAW = Math.PI / 4 - 0.42;

// ---- Formations -------------------------------------------------------------------

interface HeroCube extends Slot {
  week: number;
}

function heroCubes(): HeroCube[] {
  const c: HeroCube[] = [];
  const add = (x: number, z: number, level: number, kind: Kind, week: number) =>
    c.push({ pos: [x, Y0 + level, z], kind, week });
  // Week 3: ground floor
  for (const x of [-1.5, -0.5, 0.5, 1.5]) add(x, -1.5, 0, 'block', 2);
  for (const z of [-0.5, 0.5, 1.5]) add(-1.5, z, 0, 'block', 2);
  add(-0.5, -0.5, 0, 'block', 2);
  add(0.5, -0.5, 0, 'block', 2);
  add(-0.5, 0.5, 0, 'block', 2);
  // Week 4: first floor, yellow checkout block up front
  add(-1.5, -1.5, 1, 'block', 3);
  add(-0.5, -1.5, 1, 'block', 3);
  add(0.5, -1.5, 1, 'block', 3);
  add(-1.5, -0.5, 1, 'block', 3);
  add(-1.5, 0.5, 1, 'block', 3);
  add(-0.5, -0.5, 1, 'marker', 3);
  // Week 5: launch
  add(-1.5, -1.5, 2, 'launch', 4);
  add(-0.5, -1.5, 2, 'launch', 4);
  add(-1.5, -0.5, 2, 'launch', 4);
  return c;
}

const HERO = heroCubes();

const heroFormation: Formation = {
  slab: { pos: [0, SLAB_H / 2, 0], kind: 'base' },
  cubes: HERO,
  center: [0, 0.9, 0],
  size: [8.6, 8.6],
  yaw: 0,
};

/** Five columns, heights 1–5. Kinds are recolored live from the active step. */
const PROCESS_COLUMN: number[] = [];
const processFormation: Formation = (() => {
  const cubes: Slot[] = [];
  for (let col = 0; col < 5; col++) {
    for (let j = 0; j <= col; j++) {
      cubes.push({ pos: [(col - 2) * 1.2, Y0 + j, 0], kind: 'muted' });
      PROCESS_COLUMN.push(col);
    }
  }
  return {
    slab: { pos: [0, SLAB_H / 2, 0], kind: 'base', scale: [6.8 / SLAB_W, 1, 1.6 / SLAB_W] },
    cubes,
    center: [0, 2.6, 0],
    size: [7.4, 6.6],
    yaw: FACING_YAW,
  };
})();

const servicesFormation: Formation = (() => {
  const cubes: Slot[] = [];
  // Website: a page with a blue header row
  for (const x of [-3.4, -2.4, -1.4]) {
    cubes.push({ pos: [x, Y0 + 1, 0], kind: 'launch' });
    cubes.push({ pos: [x, Y0, 0], kind: 'block' });
  }
  // Web app: a 2 × 2 dashboard with a yellow widget on top
  for (const x of [0, 1]) for (const z of [-0.5, 0.5]) cubes.push({ pos: [x, Y0, z], kind: 'block' });
  cubes.push({ pos: [0.5, Y0 + 1, 0], kind: 'marker' });
  // Mobile: a tall, slim phone
  for (let j = 0; j < 3; j++)
    cubes.push({ pos: [3, Y0 + j, 0], kind: j === 2 ? 'launch' : 'block', scale: [1, 1, 0.45] });
  return {
    slab: { pos: [-0.2, SLAB_H / 2, 0], kind: 'base', scale: [8.4 / SLAB_W, 1, 2 / SLAB_W] },
    cubes,
    center: [-0.2, 1.5, 0],
    size: [9.4, 4.8],
    yaw: FACING_YAW,
  };
})();

const workFormation: Formation = (() => {
  const cubes: Slot[] = [];
  const flat: V3 = [1, 1, 0.22];
  // Laptop screen: 4 × 3 "pixels" with a blue header and a yellow button
  const rows: Kind[][] = [
    ['launch', 'launch', 'launch', 'launch'],
    ['block', 'marker', 'block', 'block'],
    ['block', 'block', 'block', 'block'],
  ];
  rows.forEach((row, r) =>
    row.forEach((kind, i) => cubes.push({ pos: [-2.1 + i, 2.7 - r, -0.9], kind, scale: flat })),
  );
  // Phone
  cubes.push({ pos: [2.4, 1.85, 0.4], kind: 'launch', scale: [0.9, 1, 0.22] });
  cubes.push({ pos: [2.4, 0.85, 0.4], kind: 'block', scale: [0.9, 1, 0.22] });
  return {
    // Laptop base
    slab: { pos: [-0.6, 0.09, 0.2], kind: 'base', scale: [4.6 / SLAB_W, 0.6, 2.6 / SLAB_W] },
    cubes,
    center: [0, 1.5, 0],
    size: [7.2, 5],
    yaw: FACING_YAW,
  };
})();

/** The finished hero structure with its last launch block missing. */
const CONTACT_EMPTY = POOL - 1;
const contactFormation: Formation = {
  ...heroFormation,
  cubes: HERO.map((c, i) => (i === CONTACT_EMPTY ? { ...c, scale: [0, 0, 0] as V3 } : c)),
};

const FORMATIONS: Record<string, Formation> = {
  hero: heroFormation,
  process: processFormation,
  services: servicesFormation,
  work: workFormation,
  contact: contactFormation,
};

// ---- Helpers ------------------------------------------------------------------------
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutBack = (p: number) => 1 + 2.5 * Math.pow(p - 1, 3) + 1.5 * Math.pow(p - 1, 2);
const easeInCubic = (p: number) => p * p * p;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Frame-rate independent smoothing factor: fraction of the gap closed this frame. */
const smooth = (dt: number, halfLife: number) => 1 - Math.pow(0.5, dt / halfLife);

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface Anchor {
  name: string;
  el: HTMLElement;
  section: HTMLElement;
}

interface Piece {
  group: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  ghost: THREE.LineSegments | null;
  ghostMat: THREE.LineDashedMaterial | null;
  pos: THREE.Vector3;
  scale: THREE.Vector3;
  color: THREE.Color;
  rate: number; // per-piece speed variation, gives the morph a wave
}

// ---- Stage --------------------------------------------------------------------------
export function initStage(opts: StageOptions): (() => void) | null {
  const anchors: Anchor[] = [...document.querySelectorAll<HTMLElement>('[data-stage]')]
    .filter((el) => FORMATIONS[el.dataset.stage ?? ''])
    .map((el) => ({ name: el.dataset.stage!, el, section: el.closest('section') ?? el }));
  if (!anchors.length || !hasWebGL()) return null;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.light ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'stage-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  // Orthographic camera measured in CSS pixels, so anchors map 1:1 to world units.
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 8000);
  camera.position.set(7, 6.2, 7).normalize().multiplyScalar(3000);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8892a6, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(4, 9, 3);
  scene.add(sun);

  const rig = new THREE.Group();
  scene.add(rig);

  // ---- Colors from the site's CSS tokens --------------------------------------------
  const palette: Record<Kind, THREE.Color> = {
    block: new THREE.Color(),
    marker: new THREE.Color(),
    launch: new THREE.Color(),
    base: new THREE.Color(),
    muted: new THREE.Color(),
  };
  const edgeMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 });
  const ghostMats: THREE.LineDashedMaterial[] = [];

  function readPalette() {
    const css = getComputedStyle(document.documentElement);
    const get = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
    palette.block.set(get('--surface', '#ffffff'));
    palette.marker.set(get('--marker', '#f4e04d'));
    palette.launch.set(get('--pen', '#2b4bff'));
    palette.base.set(get('--ink', '#14213d'));
    palette.muted.set(get('--rule', '#cfd6dc'));
    edgeMat.color.set(get('--ink', '#14213d'));
    for (const m of ghostMats) m.color.copy(palette.launch);
  }
  readPalette();

  // ---- Pieces --------------------------------------------------------------------------
  const cubeGeo = new THREE.BoxGeometry(1 - GAP, 1 - GAP, 1 - GAP);
  const cubeEdges = new THREE.EdgesGeometry(cubeGeo);
  const slabGeo = new THREE.BoxGeometry(SLAB_W, SLAB_H, SLAB_W);
  const slabEdges = new THREE.EdgesGeometry(slabGeo);

  function makePiece(geo: THREE.BufferGeometry, edges: THREE.EdgesGeometry, index: number, withGhost: boolean): Piece {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
    const group = new THREE.Group();
    group.add(new THREE.Mesh(geo, mat));
    group.add(new THREE.LineSegments(edges, edgeMat));
    group.scale.setScalar(0.0001);
    rig.add(group);
    let ghost: THREE.LineSegments | null = null;
    let ghostMat: THREE.LineDashedMaterial | null = null;
    if (withGhost) {
      ghostMat = new THREE.LineDashedMaterial({ dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0 });
      ghostMat.color.copy(palette.launch);
      ghostMats.push(ghostMat);
      ghost = new THREE.LineSegments(edges, ghostMat);
      ghost.computeLineDistances();
      ghost.visible = false;
      rig.add(ghost);
    }
    return {
      group,
      mat,
      ghost,
      ghostMat,
      pos: new THREE.Vector3(),
      scale: new THREE.Vector3(0.0001, 0.0001, 0.0001),
      color: new THREE.Color().copy(palette.block),
      rate: 0.75 + ((index * 0.618) % 1) * 0.6,
    };
  }

  const slab = makePiece(slabGeo, slabEdges, 0, false);
  slab.color.copy(palette.base);
  const cubes: Piece[] = [];
  for (let i = 0; i < POOL; i++) cubes.push(makePiece(cubeGeo, cubeEdges, i + 1, true));

  // ---- Viewport & anchors -----------------------------------------------------------------
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.left = -vw / 2;
    camera.right = vw / 2;
    camera.top = vh / 2;
    camera.bottom = -vh / 2;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  function pickAnchor(): Anchor {
    let active = anchors[0];
    for (const a of anchors) if (a.section.getBoundingClientRect().top < vh * 0.55) active = a;
    return active;
  }

  const steps = [...document.querySelectorAll<HTMLElement>('.step')];
  /** The step whose middle is closest to the reading line (40% down the screen). */
  function activeStep(): number {
    let idx = 0;
    let best = Infinity;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh * 0.4);
      if (d < best) {
        best = d;
        idx = i;
      }
    });
    return idx;
  }

  // ---- Interaction ---------------------------------------------------------------------------
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let dragYaw = 0;
  let dragYawEased = 0;
  let dragging = false;
  let lastDragX = 0;
  let lastInteraction = -Infinity;

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / vw) * 2 - 1;
    pointer.y = (e.clientY / vh) * 2 - 1;
  };
  const onDown = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    dragging = true;
    lastDragX = e.clientX;
    el.setPointerCapture(e.pointerId);
    el.classList.add('is-dragging');
  };
  const onDrag = (e: PointerEvent) => {
    if (!dragging) return;
    dragYaw += (e.clientX - lastDragX) * 0.012;
    lastDragX = e.clientX;
    lastInteraction = performance.now();
  };
  const onUp = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    dragging = false;
    lastInteraction = performance.now();
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.classList.remove('is-dragging');
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  for (const a of anchors) {
    a.el.addEventListener('pointerdown', onDown);
    a.el.addEventListener('pointermove', onDrag);
    a.el.addEventListener('pointerup', onUp);
    a.el.addEventListener('pointercancel', onUp);
    a.el.classList.add('is-ready');
  }

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  darkQuery.addEventListener('change', readPalette);

  // ---- State -------------------------------------------------------------------------------------
  let active = pickAnchor();
  const rigScreen = new THREE.Vector2();
  const offset = new THREE.Vector2();
  let rigScale = 0;
  let rigYaw = FORMATIONS[active.name].yaw;
  let t = opts.reducedMotion ? FINISHED_T : 0;
  let time = 0;
  let heroLock = 1; // 0 → 1 after arriving back at the hero, then the build drives pieces directly
  let lastWeek = -1;
  let lastDone = false;
  let renderedOffscreen = false;

  {
    const r = active.el.getBoundingClientRect();
    rigScreen.set(r.left + r.width / 2, r.top + r.height / 2);
  }

  const target = new THREE.Vector3();
  const targetScale = new THREE.Vector3();

  function update(dt: number) {
    // Which section are we in?
    const next = pickAnchor();
    if (next !== active) {
      const r = next.el.getBoundingClientRect();
      offset.set(rigScreen.x - (r.left + r.width / 2), rigScreen.y - (r.top + r.height / 2));
      if (next.name === 'hero') {
        t = FINISHED_T;
        heroLock = 0;
      }
      active = next;
    }

    const f = FORMATIONS[active.name];
    const rect = active.el.getBoundingClientRect();
    const instant = opts.reducedMotion;

    // Follow the anchor instantly while scrolling; ease only the jump between anchors.
    offset.multiplyScalar(instant ? 0 : 1 - smooth(dt, 0.18));
    rigScreen.set(rect.left + rect.width / 2 + offset.x, rect.top + rect.height / 2 + offset.y);

    const fit = Math.min(rect.width / f.size[0], rect.height / f.size[1]);
    rigScale = instant || rigScale === 0 ? fit : lerp(rigScale, fit, smooth(dt, 0.15));

    // Hero build timeline
    const inHero = active.name === 'hero';
    if (inHero && !opts.reducedMotion) {
      t += dt;
      if (t >= LOOP) t = 0;
    }
    heroLock = Math.min(1, heroLock + dt / 0.7);
    const tearStart = BUILD_END + HOLD;
    const tearing = inHero && t >= tearStart;
    const tearP = clamp01((t - tearStart) / TEAR_DOWN);

    const heroProgress = (appearAt: number, order: number) => {
      if (tearing) return 1 - easeInCubic(clamp01(tearP * 1.6 - order * 0.6));
      return easeOutBack(clamp01((t - appearAt) / DROP));
    };

    const [cx, cy, cz] = f.center;
    const step = active.name === 'process' ? activeStep() : 0;
    const total = POOL + 1;

    // Slab
    {
      const s = f.slab;
      let p = 1;
      if (inHero) p = heroProgress(0.15, (total - 1) / total);
      if (s) {
        target.set(s.pos[0] - cx, s.pos[1] - cy + (1 - clamp01(p)) * 2.2, s.pos[2] - cz);
        targetScale.set(...(s.scale ?? [1, 1, 1])).multiplyScalar(Math.max(0.0001, Math.min(1, p * 1.15)));
      } else {
        target.set(0, 0, 0);
        targetScale.setScalar(0.0001);
      }
      movePiece(slab, target, targetScale, palette.base, dt, inHero);
    }

    // Cubes
    const perWeek = [0, 0, 0, 0, 0];
    for (let i = 0; i < POOL; i++) {
      const piece = cubes[i];
      const slot = f.cubes[i];
      let ghostOpacity = 0;

      if (!slot) {
        target.set(0, 0, 0);
        targetScale.setScalar(0.0001);
        movePiece(piece, target, targetScale, palette.block, dt, false);
      } else {
        let p = 1;
        const kind: Kind =
          active.name === 'process'
            ? PROCESS_COLUMN[i] < step
              ? 'block'
              : PROCESS_COLUMN[i] === step
                ? 'launch'
                : 'muted'
            : slot.kind;

        if (inHero) {
          const hc = HERO[i];
          const appearAt = hc.week * WEEK + 0.15 + perWeek[hc.week]++ * STAGGER;
          p = heroProgress(appearAt, (POOL - 1 - i) / total);
          // Week 2: the dashed wireframe plan; each outline fades as its block lands.
          const fadeIn = clamp01((t - WEEK - 0.1) / 0.6);
          const landed = clamp01((t - appearAt - DROP * 0.5) / 0.3);
          ghostOpacity = tearing ? 0 : fadeIn * (1 - landed);
        }

        const sc = slot.scale ?? [1, 1, 1];
        target.set(slot.pos[0] - cx, slot.pos[1] - cy + (1 - clamp01(p)) * 2.2, slot.pos[2] - cz);
        targetScale.set(sc[0], sc[1], sc[2]).multiplyScalar(Math.max(0.0001, Math.min(1, p * 1.15)));
        movePiece(piece, target, targetScale, palette[kind], dt, inHero);
      }

      // Contact: the empty slot pulses where "your project" goes.
      if (active.name === 'contact' && i === CONTACT_EMPTY) {
        ghostOpacity = 0.55 + 0.45 * Math.sin(time * 3);
      }

      if (piece.ghost && piece.ghostMat) {
        const g = active.name === 'contact' ? HERO[i] : (f.cubes[i] ?? HERO[i]);
        piece.ghost.position.set(g.pos[0] - cx, g.pos[1] - cy, g.pos[2] - cz);
        piece.ghostMat.opacity = lerp(piece.ghostMat.opacity, ghostOpacity, inHero ? 1 : smooth(dt, 0.12));
        piece.ghost.visible = piece.ghostMat.opacity > 0.01;
      }
    }

    // Project log sync
    if (inHero) {
      const done = t >= BUILD_END && !tearing;
      const week = Math.min(4, Math.floor(t / WEEK));
      if (week !== lastWeek || done !== lastDone) {
        lastWeek = week;
        lastDone = done;
        opts.onWeek?.(week, done);
      }
    }

    // Rotation: formation's base angle + mouse + drag + a slow sway
    const k = smooth(dt, 0.12);
    tilt.x = lerp(tilt.x, pointer.y * 0.08, k);
    tilt.y = lerp(tilt.y, pointer.x * 0.22, k);
    if (!dragging && performance.now() - lastInteraction > 2500) dragYaw = lerp(dragYaw, 0, smooth(dt, 0.8));
    dragYawEased = lerp(dragYawEased, dragYaw, smooth(dt, 0.06));
    rigYaw = instant ? f.yaw : lerp(rigYaw, f.yaw, smooth(dt, 0.25));
    const sway = opts.reducedMotion ? 0 : Math.sin(time * 0.35) * 0.1;

    rig.rotation.set(tilt.x, rigYaw + tilt.y + dragYawEased + sway, 0);
    rig.scale.setScalar(rigScale);
    rig.position
      .copy(camRight)
      .multiplyScalar(rigScreen.x - vw / 2)
      .addScaledVector(camUp, vh / 2 - rigScreen.y);
  }

  function movePiece(piece: Piece, pos: THREE.Vector3, scale: THREE.Vector3, color: THREE.Color, dt: number, direct: boolean) {
    // In the hero the build timeline drives pieces exactly; elsewhere they glide.
    const glide = opts.reducedMotion ? 1 : smooth(dt, 0.2 / piece.rate);
    const k = direct ? lerp(glide, 1, heroLock) : glide;
    piece.pos.lerp(pos, k);
    piece.scale.lerp(scale, k);
    piece.color.lerp(color, opts.reducedMotion ? 1 : smooth(dt, 0.15));
    piece.group.position.copy(piece.pos);
    piece.group.scale.set(
      Math.max(0.0001, piece.scale.x),
      Math.max(0.0001, piece.scale.y),
      Math.max(0.0001, piece.scale.z),
    );
    piece.group.visible = piece.scale.x > 0.002;
    piece.mat.color.copy(piece.color);
  }

  // ---- Loop -------------------------------------------------------------------------------------------
  let raf = 0;
  let last = performance.now();
  let running = !document.hidden;

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    update(dt);

    // Skip drawing while the blocks are parked off screen.
    const radius = rigScale * 6;
    const offscreen =
      offset.lengthSq() < 1 &&
      (rigScreen.y + radius < 0 || rigScreen.y - radius > vh || rigScreen.x + radius < 0 || rigScreen.x - radius > vw);
    if (!offscreen || !renderedOffscreen) renderer.render(scene, camera);
    renderedOffscreen = offscreen;

    raf = running ? requestAnimationFrame(frame) : 0;
  }

  const onVisibility = () => {
    running = !document.hidden;
    if (running && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(frame);
  requestAnimationFrame(() => canvas.classList.add('is-ready'));

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    darkQuery.removeEventListener('change', readPalette);
    renderer.dispose();
    canvas.remove();
  };
}
