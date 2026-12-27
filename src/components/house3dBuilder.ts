import * as THREE from 'three';
import {
  CRITICAL_FIXTURES,
  DOUBLE_SECTION_SPEC,
  TERRACE_SPECS,
  WALL_SYSTEMS,
} from '../data/plans';
import type {
  FloorPlanDef,
  HousePlanDef,
  Rect,
  RoomCategory,
  WallSystemId,
} from '../types/plan';

export interface BuiltHouseRig {
  root: THREE.Group;
  floor1Group: THREE.Group;
  floor2Group: THREE.Group | null;
  roofGroup: THREE.Group;
  plinthGroup: THREE.Group;
  terraceGroup: THREE.Group;
  /** Default base Y offsets (used by exploded view / cutaway damper). */
  floor2BaseY: number;
  roofBaseY: number;
  /** Cleanup all geometries, materials, and procedural textures created for this build. */
  dispose: () => void;
}

interface Segment1D {
  start: number;
  end: number;
  sillY: number;
  headY: number;
  kind: 'window' | 'door' | 'patio_door';
  isExterior?: boolean;
}

const CATEGORY_FLOOR_COLORS: Record<RoomCategory, number> = {
  living: 0xd9c7ad,
  kitchen: 0xddd9d0,
  bedroom: 0xd7dde3,
  kids: 0xd8dfd5,
  study: 0xdad6ce,
  bath: 0xc8d8e2,
  boiler: 0xbec5cc,
  hall: 0xd4cec4,
  stair: 0xc8bfb0,
  storage: 0xcec9bf,
};

function makeSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createSidingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E6DFD3';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 16;
  const rowH = 512 / rows;
  const rand = makeSeededRandom(42);
  for (let i = 0; i < rows; i++) {
    const y = i * rowH;
    const tone = Math.floor((rand() - 0.5) * 14);
    ctx.fillStyle = `rgb(${226 + tone}, ${219 + tone}, ${206 + tone})`;
    ctx.fillRect(0, y, 512, rowH - 2);
    // Subtle wood grain lines
    ctx.fillStyle = 'rgba(130, 112, 92, 0.08)';
    for (let g = 0; g < 6; g++) {
      ctx.fillRect(0, y + 3 + rand() * (rowH - 8), 512, 1.2);
    }
    // Shadow groove between horizontal boards
    ctx.fillStyle = 'rgba(92, 84, 74, 0.28)';
    ctx.fillRect(0, y + rowH - 2, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRoofSeamTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2C3743';
  ctx.fillRect(0, 0, 512, 512);
  const cols = 12;
  const colW = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * colW;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, 0, colW, 512);
    // Standing seam ridge highlight + shadow
    ctx.fillStyle = 'rgba(200,215,230,0.22)';
    ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = 'rgba(12,16,22,0.52)';
    ctx.fillRect(x + 2, 0, 3, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMeadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#A8B79A';
  ctx.fillRect(0, 0, 256, 256);
  const rand = makeSeededRandom(123);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 3;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(128, 146, 110, ${0.08 + rand() * 0.14})`
        : `rgba(182, 194, 158, ${0.08 + rand() * 0.12})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPlinthTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4B5560';
  ctx.fillRect(0, 0, 512, 128);
  const rows = 4;
  const rowH = 128 / rows;
  const rand = makeSeededRandom(311);
  for (let i = 0; i < rows; i++) {
    const y = i * rowH;
    const tone = Math.floor((rand() - 0.5) * 12);
    ctx.fillStyle = `rgb(${78 + tone}, ${86 + tone}, ${96 + tone})`;
    ctx.fillRect(0, y, 512, rowH - 3);
    // Subtle vertical seam joints simulating fiber-cement skirting panels
    ctx.fillStyle = 'rgba(28, 34, 40, 0.34)';
    ctx.fillRect(255, y, 2, rowH);
    // Subtle top bevel highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, y, 512, 2);
    // Shadow groove between horizontal cladding strips
    ctx.fillStyle = 'rgba(18, 24, 30, 0.55)';
    ctx.fillRect(0, y + rowH - 3, 512, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Splits a 1D wall span [0..length] around window/door cutouts and returns wall boxes + openings. */
function buildWallWithOpenings(
  parent: THREE.Group,
  wallLen: number,
  wallH: number,
  wallT: number,
  segments: Segment1D[],
  wallMat: THREE.Material,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  doorMat: THREE.Material,
  sillMat: THREE.Material,
  placeBox: (posAlong: number, yCenter: number, lenAlong: number, h: number, thick: number, mat: THREE.Material, cast?: boolean) => void
) {
  const sorted = [...segments]
    .map((s) => ({
      ...s,
      start: Math.max(0.02, Math.min(wallLen - 0.02, s.start)),
      end: Math.max(0.02, Math.min(wallLen - 0.02, s.end)),
    }))
    .filter((s) => s.end > s.start + 0.04)
    .sort((a, b) => a.start - b.start);

  let cursor = 0;
  for (const seg of sorted) {
    if (seg.start > cursor + 0.01) {
      const len = seg.start - cursor;
      placeBox(cursor + len / 2, wallH / 2, len, wallH, wallT, wallMat, true);
    }
    const segLen = seg.end - seg.start;
    const segMid = seg.start + segLen / 2;

    // Sill below opening
    if (seg.sillY > 0.02) {
      placeBox(segMid, seg.sillY / 2, segLen, seg.sillY, wallT, wallMat, true);
    }
    // Header lintel above opening
    if (wallH - seg.headY > 0.02) {
      const topH = wallH - seg.headY;
      placeBox(segMid, seg.headY + topH / 2, segLen, topH, wallT, wallMat, true);
    }

    if (seg.kind === 'window') {
      const openH = seg.headY - seg.sillY;
      const openMidY = seg.sillY + openH / 2;
      const f = 0.055;
      // Frame perimeter
      placeBox(seg.start + f / 2, openMidY, f, openH, wallT * 0.72, frameMat, false);
      placeBox(seg.end - f / 2, openMidY, f, openH, wallT * 0.72, frameMat, false);
      placeBox(segMid, seg.sillY + f / 2, segLen, f, wallT * 0.72, frameMat, false);
      placeBox(segMid, seg.headY - f / 2, segLen, f, wallT * 0.72, frameMat, false);
      // Center vertical mullion on wide windows
      if (segLen >= 1.1) {
        placeBox(segMid, openMidY, 0.045, openH - f * 2, wallT * 0.56, frameMat, false);
      }
      // Window sill drip edge
      placeBox(segMid, seg.sillY - 0.015, segLen + 0.08, 0.035, wallT + 0.08, sillMat, false);
      // Translucent glass pane
      placeBox(segMid, openMidY, segLen - f * 1.6, openH - f * 1.6, 0.02, glassMat, false);
    } else if (seg.kind === 'patio_door') {
      const openH = seg.headY;
      const f = 0.055;
      // Full-height dark frame + low threshold strip + transparent glazed patio door with horizontal mullion
      placeBox(seg.start + f / 2, openH / 2, f, openH, wallT + 0.025, frameMat, false);
      placeBox(seg.end - f / 2, openH / 2, f, openH, wallT + 0.025, frameMat, false);
      placeBox(segMid, openH - f / 2, segLen, f, wallT + 0.025, frameMat, false);
      placeBox(segMid, 0.025, segLen + 0.06, 0.05, wallT + 0.08, sillMat, false);
      // Mid rail & door stile framing glass
      placeBox(segMid, 0.92, segLen - f * 1.4, 0.05, 0.055, frameMat, false);
      placeBox(seg.start + f + 0.04, openH / 2, 0.045, openH - f, 0.05, frameMat, false);
      placeBox(seg.end - f - 0.04, openH / 2, 0.045, openH - f, 0.05, frameMat, false);
      // See-through glazed door pane
      placeBox(segMid, openH / 2, segLen - f * 2, openH - f - 0.04, 0.024, glassMat, false);
    } else if (seg.kind === 'door') {
      const openH = seg.headY;
      const f = 0.045;
      placeBox(seg.start + f / 2, openH / 2, f, openH, wallT + 0.02, frameMat, false);
      placeBox(seg.end - f / 2, openH / 2, f, openH, wallT + 0.02, frameMat, false);
      placeBox(segMid, openH - f / 2, segLen, f, wallT + 0.02, frameMat, false);
      // Exterior doors closed with solid insulated leaf; interior doors are placed explicitly using exact hinge & swing direction
      if (seg.isExterior) {
        placeBox(segMid, (openH - f) / 2, segLen - f * 2, openH - f, 0.06, doorMat, true);
      }
    }
    cursor = Math.max(cursor, seg.end);
  }
  if (wallLen > cursor + 0.01) {
    const len = wallLen - cursor;
    placeBox(cursor + len / 2, wallH / 2, len, wallH, wallT, wallMat, true);
  }
  void parent;
}

/** Builds a hip roof pyramid/ridge BufferGeometry with crisp outward normals for 2-story plans. */
function buildHipRoofGeometry(
  w: number,
  d: number,
  ridgeH: number,
  thickness: number
): THREE.BufferGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const ridgeHalf = Math.max(0.25, (w - d) / 2);

  // Outer roof surface vertices (top skin)
  const A = [-hw, 0, -hd]; // NW
  const B = [hw, 0, -hd]; // NE
  const C = [hw, 0, hd]; // SE
  const D = [-hw, 0, hd]; // SW
  const RL = [-ridgeHalf, ridgeH, 0];
  const RR = [ridgeHalf, ridgeH, 0];

  const t = thickness;
  const At = [-hw, t, -hd];
  const Bt = [hw, t, -hd];
  const Ct = [hw, t, hd];
  const Dt = [-hw, t, hd];
  const RLt = [-ridgeHalf, ridgeH + t, 0];
  const RRt = [ridgeHalf, ridgeH + t, 0];

  const verts: number[] = [];
  const uvs: number[] = [];
  const pushTri = (p1: number[], p2: number[], p3: number[], uvScale = 0.25) => {
    verts.push(...p1, ...p2, ...p3);
    uvs.push(p1[0] * uvScale, p1[2] * uvScale, p2[0] * uvScale, p2[2] * uvScale, p3[0] * uvScale, p3[2] * uvScale);
  };
  const pushQuad = (p1: number[], p2: number[], p3: number[], p4: number[]) => {
    pushTri(p1, p2, p3);
    pushTri(p1, p3, p4);
  };

  // Top faces (counter-clockwise outward)
  pushQuad(At, RLt, RRt, Bt); // North slope
  pushQuad(Ct, RRt, RLt, Dt); // South slope
  pushTri(Dt, RLt, At); // West hip
  pushTri(Bt, RRt, Ct); // East hip

  // Bottom soffit faces (flipped winding)
  pushQuad(B, RR, RL, A);
  pushQuad(D, RL, RR, C);
  pushTri(A, RL, D);
  pushTri(C, RR, B);

  // Fascia skirt edges
  pushQuad(A, B, Bt, At); // N
  pushQuad(B, C, Ct, Bt); // E
  pushQuad(C, D, Dt, Ct); // S
  pushQuad(D, A, At, Dt); // W

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/** Builds a gable roof for 1-story plans (extruded left/right slope + painted gable end walls). */
function buildGableRoof(
  parent: THREE.Group,
  boxW: number,
  boxD: number,
  overhang: number,
  pitchDeg: number,
  roofMat: THREE.Material,
  fasciaMat: THREE.Material,
  sidingMat: THREE.Material,
  track: (g: THREE.BufferGeometry) => THREE.BufferGeometry
) {
  const roofW = boxW + overhang * 2;
  const roofD = boxD + overhang * 2;
  const rad = (pitchDeg * Math.PI) / 180;
  const ridgeH = (boxD / 2) * Math.tan(rad);
  const fullRise = (roofD / 2) * Math.tan(rad);
  const slopeLen = (roofD / 2) / Math.cos(rad);
  const slabT = 0.14;

  // North & south roof slopes
  const slopeGeom = track(new THREE.BoxGeometry(roofW, slabT, slopeLen));
  const north = new THREE.Mesh(slopeGeom, roofMat);
  // Exact slope pivot: mid-point along vector from eave (0, -overhang*tan, -roofD/2) to ridge (0, ridgeH, 0)
  const eaveY = -overhang * Math.tan(rad);
  north.position.set(0, (eaveY + ridgeH) / 2 + slabT * 0.45, -roofD / 4);
  north.rotation.x = -rad;
  north.castShadow = true;
  north.receiveShadow = true;
  parent.add(north);

  const south = new THREE.Mesh(slopeGeom, roofMat);
  south.position.set(0, (eaveY + ridgeH) / 2 + slabT * 0.45, roofD / 4);
  south.rotation.x = rad;
  south.castShadow = true;
  south.receiveShadow = true;
  parent.add(south);

  // Ridge cap
  const ridgeGeom = track(new THREE.BoxGeometry(roofW + 0.04, 0.09, 0.24));
  const ridge = new THREE.Mesh(ridgeGeom, fasciaMat);
  ridge.position.set(0, ridgeH + slabT * 0.72, 0);
  parent.add(ridge);

  // Timber gable end triangles closing left & right walls flush
  const shape = new THREE.Shape();
  shape.moveTo(-boxD / 2, 0);
  shape.lineTo(boxD / 2, 0);
  shape.lineTo(0, ridgeH);
  shape.closePath();
  const triGeom = track(
    new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false })
  );
  // Rotate so triangle lies in YZ plane and extrudes along X
  triGeom.rotateY(Math.PI / 2);

  const westGable = new THREE.Mesh(triGeom, sidingMat);
  westGable.position.set(-boxW / 2, 0, 0);
  westGable.castShadow = true;
  westGable.receiveShadow = true;
  parent.add(westGable);

  const eastGable = new THREE.Mesh(triGeom, sidingMat);
  eastGable.position.set(boxW / 2 - 0.24, 0, 0);
  eastGable.castShadow = true;
  eastGable.receiveShadow = true;
  parent.add(eastGable);

  void fullRise;
}

/** Builds a clean composite 3D floor level with openings, partitions, breakfast bars, furniture, and optional stair. */
function buildFloorLevel(
  plan: HousePlanDef,
  floor: FloorPlanDef,
  wallT: number,
  wallH: number,
  isFloor2: boolean,
  mats: {
    siding: THREE.Material;
    innerWall: THREE.Material;
    frame: THREE.Material;
    glass: THREE.Material;
    door: THREE.Material;
    sill: THREE.Material;
    woodDark: THREE.Material;
    fabric: THREE.Material;
    ceramic: THREE.Material;
    steel: THREE.Material;
    slidingGlass: THREE.Material;
    slabEdge: THREE.Material;
    slabTop: THREE.Material;
    tvScreen: THREE.Material;
  },
  trackG: <T extends THREE.BufferGeometry>(g: T) => T,
  trackM: <T extends THREE.Material>(m: T) => T,
  showTerrace = false
): THREE.Group {
  const group = new THREE.Group();
  const extW = plan.baseExteriorW;
  const extH = plan.baseExteriorH;
  const toX = (bx: number) => bx - extW / 2;
  const toZ = (by: number) => by - extH / 2;

  const addBox = (
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    cast = true
  ) => {
    const mesh = new THREE.Mesh(trackG(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Floor 2 acoustic slab (0.28 m thick) WITH exact cutout around stairwell!
  if (isFloor2) {
    const stairRoom = floor.rooms.find((r) => r.category === 'stair');
    const slabT = DOUBLE_SECTION_SPEC.interFloorSlabM;
    if (stairRoom) {
      const sr = stairRoom.rect;
      const parts: Rect[] = [
        // North of stair
        { x: 0, y: 0, w: extW, h: sr.y },
        // South of stair
        { x: 0, y: sr.y + sr.h, w: extW, h: extH - (sr.y + sr.h) },
        // West of stair
        { x: 0, y: sr.y, w: sr.x, h: sr.h },
        // East of stair
        { x: sr.x + sr.w, y: sr.y, w: extW - (sr.x + sr.w), h: sr.h },
      ];
      for (const p of parts) {
        if (p.w > 0.02 && p.h > 0.02) {
          addBox(toX(p.x + p.w / 2), -slabT / 2, toZ(p.y + p.h / 2), p.w, slabT, p.h, mats.slabEdge, true);
        }
      }
      // Guardrail along open stairwell edges (when winders are south, arrival lane is east half of north edge;
      // guard the west half directly above the descending start risers so nobody can step into the opening!)
      const isSouthWinder = sr.y + sr.h >= plan.baseOuterWallM + plan.innerH - 0.05;
      if (isSouthWinder) {
        addBox(toX(sr.x + sr.w * 0.25), 0.45, toZ(sr.y + 0.03), sr.w * 0.5, 0.9, 0.05, mats.woodDark, false);
        addBox(toX(sr.x + sr.w - 0.03), 0.45, toZ(sr.y + sr.h / 2), 0.05, 0.9, sr.h - 0.1, mats.woodDark, false);
      } else {
        addBox(toX(sr.x + sr.w / 2), 0.45, toZ(sr.y + 0.03), sr.w - 0.1, 0.9, 0.05, mats.woodDark, false);
        addBox(toX(sr.x + 0.03), 0.45, toZ(sr.y + sr.h / 2), 0.05, 0.9, sr.h - 0.1, mats.woodDark, false);
      }
    } else {
      addBox(0, -slabT / 2, 0, extW, slabT, extH, mats.slabEdge, true);
    }
  }

  // Category-tinted room floor pads (offset Y +0.015 so zero Z-fighting with structural slab)
  for (const room of floor.rooms) {
    if (room.category === 'stair' && isFloor2) continue;
    const mat = trackM(
      new THREE.MeshStandardMaterial({
        color: CATEGORY_FLOOR_COLORS[room.category] ?? 0xd8d2c8,
        roughness: room.category === 'bath' ? 0.35 : 0.78,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    addBox(
      toX(room.rect.x + room.rect.w / 2),
      0.015,
      toZ(room.rect.y + room.rect.h / 2),
      room.rect.w,
      0.025,
      room.rect.h,
      mat,
      false
    );
  }

  // Helper to collect window & door segments sitting along an exterior wall
  const collectWallSegments = (side: 'n' | 's' | 'w' | 'e'): Segment1D[] => {
    const out: Segment1D[] = [];
    const sideName = side === 'n' ? 'north' : side === 's' ? 'south' : side === 'w' ? 'west' : 'east';
    for (const win of floor.windows) {
      if (win.side === sideName) {
        out.push({ start: win.start, end: win.start + win.length, sillY: 0.9, headY: 2.2, kind: 'window' });
      }
    }
    for (const door of floor.doors) {
      if (!door.isExterior) continue;
      if (side === 'n' && door.orientation === 'h' && door.y < 0.15) {
        out.push({ start: door.x, end: door.x + door.width, sillY: 0, headY: 2.1, kind: 'door', isExterior: true });
      } else if (side === 's' && door.orientation === 'h' && door.y > extH - 0.45) {
        out.push({ start: door.x, end: door.x + door.width, sillY: 0, headY: 2.1, kind: 'door', isExterior: true });
      } else if (side === 'w' && door.orientation === 'v' && door.x < 0.15) {
        out.push({ start: door.y, end: door.y + door.width, sillY: 0, headY: 2.1, kind: 'door', isExterior: true });
      } else if (side === 'e' && door.orientation === 'v' && door.x > extW - 0.45) {
        out.push({ start: door.y, end: door.y + door.width, sillY: 0, headY: 2.1, kind: 'door', isExterior: true });
      }
    }
    // Punched real glazed patio door onto the Phase-2 add-on terrace when enabled
    if (showTerrace && !isFloor2) {
      const terrace = TERRACE_SPECS[plan.id];
      const matchSide = (side === 'n' && terrace.side === 'north') || (side === 's' && terrace.side === 'south');
      if (matchSide) {
        out.push({
          start: terrace.door.x,
          end: terrace.door.x + terrace.door.width,
          sillY: 0,
          headY: 2.1,
          kind: 'patio_door',
          isExterior: true,
        });
      }
    }
    return out;
  };

  // 4 outer walls with accurate window/door cutouts
  const northSegs = collectWallSegments('n');
  buildWallWithOpenings(group, extW, wallH, wallT, northSegs, mats.siding, mats.frame, mats.glass, mats.door, mats.sill, (pos, yC, len, h, th, mat, cast) => {
    addBox(toX(pos), yC, toZ(wallT / 2), len, h, th, mat, cast);
  });

  const southSegs = collectWallSegments('s');
  buildWallWithOpenings(group, extW, wallH, wallT, southSegs, mats.siding, mats.frame, mats.glass, mats.door, mats.sill, (pos, yC, len, h, th, mat, cast) => {
    addBox(toX(pos), yC, toZ(extH - wallT / 2), len, h, th, mat, cast);
  });

  const westSegs = collectWallSegments('w');
  buildWallWithOpenings(group, extH, wallH, wallT, westSegs, mats.siding, mats.frame, mats.glass, mats.door, mats.sill, (pos, yC, len, h, th, mat, cast) => {
    addBox(toX(wallT / 2), yC, toZ(pos), th, h, len, mat, cast);
  });

  const eastSegs = collectWallSegments('e');
  buildWallWithOpenings(group, extH, wallH, wallT, eastSegs, mats.siding, mats.frame, mats.glass, mats.door, mats.sill, (pos, yC, len, h, th, mat, cast) => {
    addBox(toX(extW - wallT / 2), yC, toZ(pos), th, h, len, mat, cast);
  });

  // Interior walls (120 mm partitions) split cleanly around interior doors
  const interiorDoors = floor.doors.filter((d) => !d.isExterior);
  for (const w of floor.interiorWalls) {
    const isHoriz = w.w >= w.h;
    const len = isHoriz ? w.w : w.h;
    const th = isHoriz ? w.h : w.w;
    const segs: Segment1D[] = [];
    for (const d of interiorDoors) {
      if (isHoriz && d.orientation === 'h' && Math.abs(d.y - w.y) < 0.08 && d.x >= w.x - 0.02 && d.x + d.width <= w.x + w.w + 0.02) {
        segs.push({ start: d.x - w.x, end: d.x - w.x + d.width, sillY: 0, headY: 2.08, kind: 'door', isExterior: false });
      } else if (!isHoriz && d.orientation === 'v' && Math.abs(d.x - w.x) < 0.08 && d.y >= w.y - 0.02 && d.y + d.width <= w.y + w.h + 0.02) {
        segs.push({ start: d.y - w.y, end: d.y - w.y + d.width, sillY: 0, headY: 2.08, kind: 'door', isExterior: false });
      }
    }
    buildWallWithOpenings(group, len, wallH, th, segs, mats.innerWall, mats.frame, mats.glass, mats.door, mats.sill, (pos, yC, segLen, h, thick, mat, cast) => {
      if (isHoriz) {
        addBox(toX(w.x + pos), yC, toZ(w.y + w.h / 2), segLen, h, thick, mat, cast);
      } else {
        addBox(toX(w.x + w.w / 2), yC, toZ(w.y + pos), thick, h, segLen, mat, cast);
      }
    });
  }

  // Place every interior door leaf strictly INSIDE its swing-side room, flush with the hinge jamb (1:1 with 2D blueprint)
  for (const d of interiorDoors) {
    const f = 0.045;
    const openH = 2.08 - f;
    const leafT = 0.042;
    const leafW = Math.max(0.56, d.width - f * 2);
    const doorT = d.wallThickness;

    if (d.orientation === 'h') {
      const hingeX = d.hinge === 'start' ? d.x + f + leafT / 2 : d.x + d.width - f - leafT / 2;
      const opensUp = d.swing === 'up';
      const faceY = opensUp ? d.y : d.y + doorT;
      const centerZ = opensUp ? faceY - leafW / 2 : faceY + leafW / 2;
      addBox(toX(hingeX), openH / 2, toZ(centerZ), leafT, openH, leafW, mats.door, true);
      // Small steel handle near the free edge for clear orientation
      const handleZ = opensUp ? faceY - leafW + 0.09 : faceY + leafW - 0.09;
      addBox(toX(hingeX), 0.98, toZ(handleZ), leafT + 0.05, 0.03, 0.1, mats.steel, false);
    } else {
      const hingeY = d.hinge === 'start' ? d.y + f + leafT / 2 : d.y + d.width - f - leafT / 2;
      const opensLeft = d.swing === 'left';
      const faceX = opensLeft ? d.x : d.x + doorT;
      const centerX = opensLeft ? faceX - leafW / 2 : faceX + leafW / 2;
      addBox(toX(centerX), openH / 2, toZ(hingeY), leafW, openH, leafT, mats.door, true);
      const handleX = opensLeft ? faceX - leafW + 0.09 : faceX + leafW - 0.09;
      addBox(toX(handleX), 0.98, toZ(hingeY), 0.1, 0.03, leafT + 0.05, mats.steel, false);
    }
  }

  // Breakfast bar peninsulas between open kitchen & living with composite bar stools
  for (const bb of floor.breakfastBars ?? []) {
    const r = bb.rect;
    const isVert = bb.orientation === 'v';
    const baseThick = isVert ? Math.max(0.32, r.w - 0.18) : r.w;
    const baseDepth = isVert ? r.h : Math.max(0.32, r.h - 0.18);
    // Offset cabinet base opposite stoolSide so oak top overhangs toward the bar stools
    const overhangShift = 0.09;
    let baseCx = r.x + r.w / 2;
    let baseCz = r.y + r.h / 2;
    if (bb.stoolSide === 'west') baseCx += overhangShift;
    else if (bb.stoolSide === 'east') baseCx -= overhangShift;
    else if (bb.stoolSide === 'north') baseCz += overhangShift;
    else if (bb.stoolSide === 'south') baseCz -= overhangShift;

    // Cabinet body + recessed dark plinth kickplate
    addBox(toX(baseCx), 0.05, toZ(baseCz), baseThick - 0.04, 0.1, baseDepth - 0.04, mats.frame, false);
    addBox(toX(baseCx), 0.49, toZ(baseCz), baseThick, 0.78, baseDepth, mats.innerWall, true);
    // Overhanging warm oak countertop (y = 0.90..0.95 m)
    addBox(toX(r.x + r.w / 2), 0.92, toZ(r.y + r.h / 2), r.w + 0.04, 0.05, r.h + 0.04, mats.woodDark, true);

    // Composite bar stools along stoolSide
    const seatGeom = trackG(new THREE.CylinderGeometry(0.16, 0.16, 0.045, 16));
    const stemGeom = trackG(new THREE.CylinderGeometry(0.024, 0.028, 0.62, 10));
    const footGeom = trackG(new THREE.CylinderGeometry(0.13, 0.14, 0.025, 14));
    const ringGeom = trackG(new THREE.TorusGeometry(0.11, 0.012, 8, 16));
    ringGeom.rotateX(Math.PI / 2);

    const seats = Math.max(1, bb.seats);
    for (let i = 0; i < seats; i++) {
      const t = (i + 0.5) / seats;
      let sx = r.x + r.w / 2;
      let sz = r.y + r.h / 2;
      if (isVert) {
        sz = r.y + 0.14 + t * (r.h - 0.28);
        sx = bb.stoolSide === 'west' ? r.x - 0.21 : r.x + r.w + 0.21;
      } else {
        sx = r.x + 0.14 + t * (r.w - 0.28);
        sz = bb.stoolSide === 'north' ? r.y - 0.21 : r.y + r.h + 0.21;
      }
      const wx = toX(sx);
      const wz = toZ(sz);
      const foot = new THREE.Mesh(footGeom, mats.frame);
      foot.position.set(wx, 0.012, wz);
      group.add(foot);
      const stem = new THREE.Mesh(stemGeom, mats.frame);
      stem.position.set(wx, 0.32, wz);
      group.add(stem);
      const ring = new THREE.Mesh(ringGeom, mats.frame);
      ring.position.set(wx, 0.23, wz);
      group.add(ring);
      const seat = new THREE.Mesh(seatGeom, mats.woodDark);
      seat.position.set(wx, 0.65, wz);
      seat.castShadow = true;
      group.add(seat);
    }
  }

  // Real 17-step U-stair on Floor 1 connecting F1 floor to F2 floor (2.98 m rise)
  if (!isFloor2) {
    const stairRoom = floor.rooms.find((r) => r.category === 'stair');
    if (stairRoom) {
      const sr = stairRoom.rect;
      const isSouthWinder = sr.y + sr.h >= plan.baseOuterWallM + plan.innerH - 0.05;
      const stairPivot = new THREE.Group();
      stairPivot.position.set(toX(sr.x + sr.w / 2), 0, toZ(sr.y + sr.h / 2));
      if (isSouthWinder) {
        stairPivot.rotation.y = Math.PI;
      }
      group.add(stairPivot);

      const addStairBox = (
        lx: number,
        ly: number,
        lz: number,
        w: number,
        h: number,
        d: number,
        mat: THREE.Material
      ) => {
        const mesh = new THREE.Mesh(trackG(new THREE.BoxGeometry(w, h, d)), mat);
        mesh.position.set(lx, ly, lz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        stairPivot.add(mesh);
        return mesh;
      };

      const totalRise = DOUBLE_SECTION_SPEC.floorToFloorM; // 2.98 m
      const steps = 17;
      const stepRise = totalRise / steps;
      const flightW = 0.78;
      const turnH = 0.8;
      const straightLen = sr.h - turnH - 0.04;
      const stepD = straightLen / 5;
      const halfW = sr.w / 2;
      const halfH = sr.h / 2;

      // Right flight UP (6 risers)
      for (let i = 0; i < 6; i++) {
        const yTop = (i + 1) * stepRise;
        const zLocal = halfH - 0.04 - (i + 0.5) * stepD;
        addStairBox(halfW - 0.04 - flightW / 2, yTop / 2, zLocal, flightW, yTop, stepD * 0.96, mats.woodDark);
      }
      // 5 radial winders turning 180 deg at local north end
      const cz = -halfH + turnH * 0.55;
      for (let i = 0; i < 5; i++) {
        const stepIdx = 6 + i;
        const yTop = (stepIdx + 1) * stepRise;
        const angle = -Math.PI * 0.1 + (i / 4) * (-Math.PI * 0.8);
        const rx = Math.cos(angle) * 0.44;
        const rz = cz + Math.sin(angle) * 0.36;
        const winder = addStairBox(rx, yTop - 0.04, rz, 0.58, 0.08, 0.32, mats.woodDark);
        winder.rotation.y = -angle;
      }
      // Left flight UP arriving flush at F2 landing edge (6 risers)
      for (let i = 0; i < 6; i++) {
        const stepIdx = 11 + i;
        const yTop = (stepIdx + 1) * stepRise;
        const zLocal = -halfH + turnH + (i + 0.5) * stepD;
        addStairBox(-halfW + 0.04 + flightW / 2, yTop - 0.04, zLocal, flightW, 0.08, stepD * 0.96, mats.woodDark);
      }
    }
  }

  // Exact 3D furniture & fixtures derived straight from CRITICAL_FIXTURES
  for (const room of floor.rooms) {
    const list = CRITICAL_FIXTURES[room.id] ?? [];
    for (const fx of list) {
      const r = fx.rect;
      const cx = toX(r.x + r.w / 2);
      const cz = toZ(r.y + r.h / 2);
      const id = fx.id;

      if (id.includes('bed')) {
        // Composite bed: frame + mattress + wooden headboard + pillow accent
        addBox(cx, 0.16, cz, r.w, 0.28, r.h, mats.woodDark, true);
        addBox(cx, 0.36, cz, r.w - 0.06, 0.2, r.h - 0.06, mats.fabric, true);
        const isVert = r.h >= r.w;
        if (isVert) {
          addBox(cx, 0.44, toZ(r.y + 0.035), r.w, 0.86, 0.06, mats.woodDark, true);
          addBox(cx, 0.5, toZ(r.y + 0.24), r.w * 0.72, 0.11, 0.32, mats.ceramic, false);
        } else {
          addBox(toX(r.x + 0.035), 0.44, cz, 0.06, 0.86, r.h, mats.woodDark, true);
          addBox(toX(r.x + 0.24), 0.5, cz, 0.32, 0.11, r.h * 0.72, mats.ceramic, false);
        }
      } else if (id.includes('wardrobe')) {
        // Tall wardrobe cabinet + light front door panels + slim steel handles
        addBox(cx, 0.04, cz, Math.max(0.2, r.w - 0.04), 0.08, Math.max(0.2, r.h - 0.04), mats.frame, false);
        addBox(cx, 1.07, cz, r.w, 1.98, r.h, mats.woodDark, true);
        const roomCx = room.rect.x + room.rect.w / 2;
        const roomCy = room.rect.y + room.rect.h / 2;
        const fxCx = r.x + r.w / 2;
        const fxCy = r.y + r.h / 2;
        if (r.w >= r.h) {
          const zSign = fxCy > roomCy ? -1 : 1;
          addBox(cx, 1.07, cz + zSign * (r.h / 2 + 0.008), r.w - 0.06, 1.88, 0.015, mats.slabTop, false);
          addBox(cx - 0.05, 1.02, cz + zSign * (r.h / 2 + 0.022), 0.025, 0.32, 0.02, mats.steel, false);
          addBox(cx + 0.05, 1.02, cz + zSign * (r.h / 2 + 0.022), 0.025, 0.32, 0.02, mats.steel, false);
        } else {
          const xSign = fxCx > roomCx ? -1 : 1;
          addBox(cx + xSign * (r.w / 2 + 0.008), 1.07, cz, 0.015, 1.88, r.h - 0.06, mats.slabTop, false);
          addBox(cx + xSign * (r.w / 2 + 0.022), 1.02, cz - 0.05, 0.02, 0.32, 0.025, mats.steel, false);
          addBox(cx + xSign * (r.w / 2 + 0.022), 1.02, cz + 0.05, 0.02, 0.32, 0.025, mats.steel, false);
        }
      } else if (id.includes('desk')) {
        // Study desk + side legs + desktop monitor + ergonomic desk chair facing open room
        const horiz = r.w >= r.h;
        addBox(cx, 0.72, cz, r.w, 0.05, r.h, mats.woodDark, true);
        if (horiz) {
          addBox(toX(r.x + 0.05), 0.36, cz, 0.05, 0.72, r.h * 0.88, mats.frame, false);
          addBox(toX(r.x + r.w - 0.05), 0.36, cz, 0.05, 0.72, r.h * 0.88, mats.frame, false);
        } else {
          addBox(cx, 0.36, toZ(r.y + 0.05), r.w * 0.88, 0.72, 0.05, mats.frame, false);
          addBox(cx, 0.36, toZ(r.y + r.h - 0.05), r.w * 0.88, 0.72, 0.05, mats.frame, false);
        }
        const roomCx = room.rect.x + room.rect.w / 2;
        const roomCy = room.rect.y + room.rect.h / 2;
        if (horiz) {
          const zDir = r.y + r.h / 2 > roomCy ? -1 : 1; // chair side into room
          // Monitor near wall edge
          addBox(cx, 0.92, cz - zDir * (r.h * 0.22), 0.44, 0.28, 0.03, mats.tvScreen, false);
          // Study chair seat + backrest
          const chairZ = cz + zDir * (r.h / 2 + 0.25);
          addBox(cx, 0.44, chairZ, 0.4, 0.06, 0.38, mats.fabric, true);
          addBox(cx, 0.22, chairZ, 0.05, 0.42, 0.05, mats.frame, false);
          addBox(cx, 0.68, chairZ + zDir * 0.17, 0.38, 0.4, 0.05, mats.fabric, true);
        } else {
          const xDir = r.x + r.w / 2 > roomCx ? -1 : 1;
          addBox(cx - xDir * (r.w * 0.22), 0.92, cz, 0.03, 0.28, 0.44, mats.tvScreen, false);
          const chairX = cx + xDir * (r.w / 2 + 0.25);
          addBox(chairX, 0.44, cz, 0.38, 0.06, 0.4, mats.fabric, true);
          addBox(chairX, 0.22, cz, 0.05, 0.42, 0.05, mats.frame, false);
          addBox(chairX + xDir * 0.17, 0.68, cz, 0.05, 0.4, 0.38, mats.fabric, true);
        }
      } else if (id.includes('tv')) {
        // Media console cabinet + walnut top + large wide flatscreen TV
        const horiz = r.w >= r.h;
        const roomCx = room.rect.x + room.rect.w / 2;
        const roomCy = room.rect.y + room.rect.h / 2;
        const isLiving = room.category === 'living';
        addBox(cx, 0.21, cz, r.w, 0.42, r.h, mats.innerWall, true);
        addBox(cx, 0.435, cz, r.w + 0.02, 0.035, r.h + 0.02, mats.woodDark, false);
        if (horiz) {
          const screenW = Math.min(r.w - 0.1, isLiving ? 1.48 : 1.15);
          const screenH = isLiving ? 0.84 : 0.66;
          const backSign = r.y + r.h / 2 < roomCy ? -1 : 1;
          const screenZ = cz + backSign * 0.04;
          // TV foot & neck
          addBox(cx, 0.56, screenZ, 0.14, 0.24, 0.06, mats.frame, false);
          // Flatscreen frame + dark screen panel facing room
          addBox(cx, 0.66 + screenH / 2, screenZ, screenW + 0.04, screenH + 0.04, 0.035, mats.frame, true);
          addBox(cx, 0.66 + screenH / 2, screenZ - backSign * 0.015, screenW, screenH, 0.018, mats.tvScreen, false);
        } else {
          const screenD = Math.min(r.h - 0.08, 1.02);
          const screenH = 0.64;
          const backSign = r.x + r.w / 2 < roomCx ? -1 : 1;
          const screenX = cx + backSign * 0.04;
          addBox(screenX, 0.56, cz, 0.06, 0.24, 0.14, mats.frame, false);
          addBox(screenX, 0.66 + screenH / 2, cz, 0.035, screenH + 0.04, screenD + 0.04, mats.frame, true);
          addBox(screenX - backSign * 0.015, 0.66 + screenH / 2, cz, 0.018, screenH, screenD, mats.tvScreen, false);
        }
      } else if (id.includes('sofa')) {
        const roomCx = room.rect.x + room.rect.w / 2;
        const roomCy = room.rect.y + room.rect.h / 2;
        addBox(cx, 0.22, cz, r.w, 0.42, r.h, mats.fabric, true);
        if (r.w >= r.h) {
          const backSouth = r.y + r.h / 2 > roomCy;
          const backZ = backSouth ? toZ(r.y + r.h - 0.11) : toZ(r.y + 0.11);
          addBox(cx, 0.54, backZ, r.w, 0.38, 0.2, mats.fabric, false);
          // Low coffee table in front of living-room sofa
          if (room.category === 'living') {
            const tableZ = backSouth ? cz - r.h / 2 - 0.46 : cz + r.h / 2 + 0.46;
            addBox(cx, 0.21, tableZ, 0.92, 0.04, 0.46, mats.woodDark, true);
            addBox(cx, 0.1, tableZ, 0.78, 0.2, 0.36, mats.frame, false);
          }
        } else {
          const backEast = r.x + r.w / 2 > roomCx;
          const backX = backEast ? toX(r.x + r.w - 0.11) : toX(r.x + 0.11);
          addBox(backX, 0.54, cz, 0.2, 0.38, r.h, mats.fabric, false);
        }
      } else if (id.includes('fridge')) {
        addBox(cx, 0.92, cz, r.w, 1.82, r.h, mats.steel, true);
      } else if (id.includes('kitchen')) {
        addBox(cx, 0.43, cz, r.w, 0.84, r.h, mats.innerWall, true);
        addBox(cx, 0.87, cz, r.w + 0.02, 0.04, r.h + 0.02, mats.woodDark, false);
      } else if (id.includes('tub') || id.includes('shower')) {
        addBox(cx, 0.26, cz, r.w, 0.5, r.h, mats.ceramic, true);
      } else if (id.includes('vanity') || id.includes('washer')) {
        addBox(cx, 0.42, cz, r.w, 0.82, r.h, mats.ceramic, true);
      } else if (id.includes('toilet')) {
        addBox(cx, 0.22, cz, r.w * 0.8, 0.42, r.h * 0.8, mats.ceramic, false);
      } else if (id.includes('boiler')) {
        addBox(cx, 0.95, cz, r.w * 0.8, 0.85, r.h * 0.75, mats.steel, true);
      } else if (id.includes('bench')) {
        addBox(cx, 0.24, cz, r.w, 0.46, r.h, mats.woodDark, false);
      }
    }
  }

  return group;
}

/** Builds the complete 3D timber-frame house + pile foundation + skirting + canopies + landscape for ANY of the 4 plans. */
export function buildHouse3D(
  plan: HousePlanDef,
  wallSystemId: WallSystemId,
  maxAnisotropy: number,
  showTerrace = false
): BuiltHouseRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackM = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackT = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const root = new THREE.Group();
  const isTwoStory = plan.floors.length === 2;
  const extW = plan.baseExteriorW;
  const extH = plan.baseExteriorH;
  const wallT = WALL_SYSTEMS[wallSystemId].thicknessM;
  const ceilingH = 2.7; // requested 2.70 m across all 4 projects!
  const pileH = DOUBLE_SECTION_SPEC.pileClearanceM; // 0.50 m
  const lowerSlabH = DOUBLE_SECTION_SPEC.lowerSlabM; // 0.30 m
  const slabT = DOUBLE_SECTION_SPEC.interFloorSlabM; // 0.28 m
  const f1FloorY = pileH + lowerSlabH; // 0.80 m
  const floor2BaseY = f1FloorY + ceilingH + slabT; // 3.78 m
  const roofBaseY = isTwoStory ? floor2BaseY + ceilingH : f1FloorY + ceilingH; // 6.48 m or 3.50 m

  // Shared PBR material palette
  const sidingTex = trackT(createSidingTexture(maxAnisotropy));
  const roofTex = trackT(createRoofSeamTexture(maxAnisotropy));
  const meadowTex = trackT(createMeadowTexture(maxAnisotropy));
  const plinthTex = trackT(createPlinthTexture(maxAnisotropy));

  const mats = {
    siding: trackM(new THREE.MeshStandardMaterial({ map: sidingTex, roughness: 0.78, metalness: 0.02 })),
    innerWall: trackM(new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.86, metalness: 0.0 })),
    frame: trackM(new THREE.MeshStandardMaterial({ color: 0x262e36, roughness: 0.38, metalness: 0.55 })),
    glass: trackM(
      new THREE.MeshPhysicalMaterial({
        color: 0x9ec5e6,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    ),
    slidingGlass: trackM(
      new THREE.MeshPhysicalMaterial({
        color: 0x7aa9d4,
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      })
    ),
    door: trackM(new THREE.MeshStandardMaterial({ color: 0x5f4a37, roughness: 0.62, metalness: 0.05 })),
    sill: trackM(new THREE.MeshStandardMaterial({ color: 0x3a434d, roughness: 0.45, metalness: 0.45 })),
    roof: trackM(new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.42, metalness: 0.52 })),
    fascia: trackM(new THREE.MeshStandardMaterial({ color: 0x232a32, roughness: 0.4, metalness: 0.5 })),
    pileSteel: trackM(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.68 })),
    timberBeam: trackM(new THREE.MeshStandardMaterial({ color: 0x7d6245, roughness: 0.8, metalness: 0.02 })),
    slabEdge: trackM(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.08 })),
    slabTop: trackM(new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.75, metalness: 0.0 })),
    woodDark: trackM(new THREE.MeshStandardMaterial({ color: 0x8b6f4e, roughness: 0.68, metalness: 0.04 })),
    fabric: trackM(new THREE.MeshStandardMaterial({ color: 0x6b7f92, roughness: 0.92, metalness: 0.0 })),
    ceramic: trackM(new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.25, metalness: 0.05 })),
    steel: trackM(new THREE.MeshStandardMaterial({ color: 0xbac2cb, roughness: 0.28, metalness: 0.82 })),
    gravel: trackM(new THREE.MeshStandardMaterial({ color: 0xc9c6bf, roughness: 0.95, metalness: 0.0 })),
    plinth: trackM(new THREE.MeshStandardMaterial({ map: plinthTex, roughness: 0.78, metalness: 0.08 })),
    ventDark: trackM(new THREE.MeshStandardMaterial({ color: 0x1e252c, roughness: 0.65, metalness: 0.35 })),
    tvScreen: trackM(new THREE.MeshStandardMaterial({ color: 0x0b1117, roughness: 0.14, metalness: 0.32 })),
  };

  // ── 1. Natural meadow terrain + gravel apron ─────────────────────────
  const meadow = new THREE.Mesh(
    trackG(new THREE.CircleGeometry(68, 48)),
    trackM(new THREE.MeshStandardMaterial({ map: meadowTex, roughness: 0.95, metalness: 0.0 }))
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = 0;
  meadow.receiveShadow = true;
  root.add(meadow);

  const gravelPad = new THREE.Mesh(
    trackG(new THREE.BoxGeometry(extW + 1.8, 0.03, extH + 1.8)),
    mats.gravel
  );
  gravelPad.position.set(0, 0.015, 0);
  gravelPad.receiveShadow = true;
  root.add(gravelPad);

  // Instanced minimalist pines around the plot perimeter (never a floating void!)
  const treeCount = 24;
  const trunkGeom = trackG(new THREE.CylinderGeometry(0.11, 0.16, 1.8, 7));
  const crownLowGeom = trackG(new THREE.ConeGeometry(1.45, 3.1, 8));
  const crownTopGeom = trackG(new THREE.ConeGeometry(1.05, 2.4, 8));
  const trunkMat = trackM(new THREE.MeshStandardMaterial({ color: 0x634b35, roughness: 0.92 }));
  const crownMat = trackM(new THREE.MeshStandardMaterial({ color: 0x4f6d52, roughness: 0.88 }));

  const trunks = new THREE.InstancedMesh(trunkGeom, trunkMat, treeCount);
  const crownsLow = new THREE.InstancedMesh(crownLowGeom, crownMat, treeCount);
  const crownsTop = new THREE.InstancedMesh(crownTopGeom, crownMat, treeCount);
  trunks.castShadow = true;
  crownsLow.castShadow = true;
  crownsTop.castShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const rand = makeSeededRandom(isTwoStory ? 77 : 31);
  for (let i = 0; i < treeCount; i++) {
    // Keep front-south camera sightline open (-PI/4 .. PI*0.8)
    const angle = -Math.PI * 0.15 - (i / treeCount) * Math.PI * 1.5 + (rand() - 0.5) * 0.2;
    const dist = 14 + rand() * 14;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    const sc = 0.85 + rand() * 0.55;

    dummy.position.set(tx, 0.9 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 2.8 * sc, tz);
    dummy.updateMatrix();
    crownsLow.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.35 * sc, tz);
    dummy.updateMatrix();
    crownsTop.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.32 + (rand() - 0.5) * 0.04, 0.22, 0.34 + rand() * 0.12);
    crownsLow.setColorAt(i, tint);
    crownsTop.setColorAt(i, tint.clone().offsetHSL(0, 0, 0.04));
  }
  trunks.instanceMatrix.needsUpdate = true;
  crownsLow.instanceMatrix.needsUpdate = true;
  crownsTop.instanceMatrix.needsUpdate = true;
  if (crownsLow.instanceColor) crownsLow.instanceColor.needsUpdate = true;
  if (crownsTop.instanceColor) crownsTop.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crownsLow.computeBoundingSphere();
  crownsTop.computeBoundingSphere();
  root.add(trunks, crownsLow, crownsTop);

  // ── 2. Screw pile foundation + girder beams + lower slab ─────────────
  const [cols, rows] = plan.pileGrid.split('×').map(Number);
  const pileGeom = trackG(new THREE.CylinderGeometry(0.065, 0.065, pileH + 0.12, 10));
  const capGeom = trackG(new THREE.BoxGeometry(0.24, 0.04, 0.24));
  const pileMesh = new THREE.InstancedMesh(pileGeom, mats.pileSteel, cols * rows);
  const capMesh = new THREE.InstancedMesh(capGeom, mats.pileSteel, cols * rows);
  pileMesh.castShadow = true;

  let pIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = -extW / 2 + 0.25 + (c / (cols - 1)) * (extW - 0.5);
      // Align middle pile row of 2-story plans directly beneath the central load-bearing wall centerline (y = 2.81 m)
      const pz =
        isTwoStory && rows === 3 && r === 1
          ? -extH / 2 + 2.81
          : -extH / 2 + 0.25 + (r / (rows - 1)) * (extH - 0.5);
      dummy.position.set(px, (pileH - 0.04) / 2, pz);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pileMesh.setMatrixAt(pIdx, dummy.matrix);

      dummy.position.set(px, pileH - 0.02, pz);
      dummy.updateMatrix();
      capMesh.setMatrixAt(pIdx, dummy.matrix);
      pIdx++;
    }
  }
  pileMesh.instanceMatrix.needsUpdate = true;
  capMesh.instanceMatrix.needsUpdate = true;
  pileMesh.computeBoundingSphere();
  capMesh.computeBoundingSphere();
  root.add(pileMesh, capMesh);

  // Timber perimeter rim beam (200×200 mm)
  const rimBeam = new THREE.Mesh(
    trackG(new THREE.BoxGeometry(extW, 0.18, extH)),
    mats.timberBeam
  );
  rimBeam.position.set(0, pileH + 0.09, 0);
  rimBeam.castShadow = true;
  rimBeam.receiveShadow = true;
  root.add(rimBeam);

  // Lower insulated slab
  const lowerSlab = new THREE.Mesh(
    trackG(new THREE.BoxGeometry(extW, lowerSlabH - 0.12, extH)),
    mats.slabEdge
  );
  lowerSlab.position.set(0, pileH + 0.18 + (lowerSlabH - 0.12) / 2, 0);
  lowerSlab.castShadow = true;
  lowerSlab.receiveShadow = true;
  root.add(lowerSlab);

  // ── 2b. Ventilated pile skirting (цоколь с продухами) ────────────────
  const plinthGroup = new THREE.Group();
  const skirtH = pileH + 0.06; // reaches slightly past pile cap seam
  const skirtY = skirtH / 2 + 0.02;
  const skirtW = extW - 0.06;
  const skirtD = extH - 0.06;
  const skirtThick = 0.07;

  const addPlinthBox = (x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, cast = true) => {
    const m = new THREE.Mesh(trackG(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    plinthGroup.add(m);
    return m;
  };

  // 4 main perimeter cladding panels (fiber-cement horizontal slats)
  addPlinthBox(0, skirtY, -skirtD / 2, skirtW, skirtH, skirtThick, mats.plinth);
  addPlinthBox(0, skirtY, skirtD / 2, skirtW, skirtH, skirtThick, mats.plinth);
  addPlinthBox(-skirtW / 2, skirtY, 0, skirtThick, skirtH, skirtD, mats.plinth);
  addPlinthBox(skirtW / 2, skirtY, 0, skirtThick, skirtH, skirtD, mats.plinth);

  // Dark drip flashing along top edge of skirting
  const flashY = pileH + 0.075;
  addPlinthBox(0, flashY, -skirtD / 2 - 0.02, extW + 0.06, 0.035, 0.14, mats.fascia, false);
  addPlinthBox(0, flashY, skirtD / 2 + 0.02, extW + 0.06, 0.035, 0.14, mats.fascia, false);
  addPlinthBox(-skirtW / 2 - 0.02, flashY, 0, 0.14, 0.035, extH + 0.06, mats.fascia, false);
  addPlinthBox(skirtW / 2 + 0.02, flashY, 0, 0.14, 0.035, extH + 0.06, mats.fascia, false);

  // Dark vertical corner trims sealing skirting joints
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPlinthBox(sx * (skirtW / 2 + 0.02), skirtY, sz * (skirtD / 2 + 0.02), 0.11, skirtH + 0.02, 0.11, mats.fascia, false);
    }
  }

  // Ventilation grates (продухи) evenly spaced around all 4 sides
  const ventY = skirtH * 0.56;
  const ventNSCount = 4;
  for (let i = 0; i < ventNSCount; i++) {
    const vx = -skirtW / 2 + 1.2 + (i / (ventNSCount - 1)) * (skirtW - 2.4);
    addPlinthBox(vx, ventY, -skirtD / 2 - 0.038, 0.34, 0.14, 0.025, mats.ventDark, false);
    addPlinthBox(vx, ventY, skirtD / 2 + 0.038, 0.34, 0.14, 0.025, mats.ventDark, false);
  }
  const ventEWCount = 3;
  for (let i = 0; i < ventEWCount; i++) {
    const vz = -skirtD / 2 + 1.1 + (i / (ventEWCount - 1)) * (skirtD - 2.2);
    addPlinthBox(-skirtW / 2 - 0.038, ventY, vz, 0.025, 0.14, 0.34, mats.ventDark, false);
    addPlinthBox(skirtW / 2 + 0.038, ventY, vz, 0.025, 0.14, 0.34, mats.ventDark, false);
  }
  root.add(plinthGroup);

  // ── 2c. Front entrance porch deck + steps + FULL porch canopy ────────
  const frontDoor = plan.floors[0].doors.find((d) => d.id.endsWith('front'));
  if (frontDoor) {
    const porchX = frontDoor.x + frontDoor.width / 2 - extW / 2;
    const porchW = 2.4;
    const porchD = 1.4;
    const porchZ = extH / 2 + porchD / 2;
    const deckY = f1FloorY - 0.14;
    const deck = new THREE.Mesh(trackG(new THREE.BoxGeometry(porchW, 0.12, porchD)), mats.timberBeam);
    deck.position.set(porchX, deckY, porchZ);
    deck.castShadow = true;
    deck.receiveShadow = true;
    root.add(deck);

    // Porch piles
    for (const dx of [-porchW / 2 + 0.18, porchW / 2 - 0.18]) {
      const pp = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.055, 0.055, deckY - 0.04, 8)), mats.pileSteel);
      pp.position.set(porchX + dx, (deckY - 0.04) / 2, porchZ + porchD / 2 - 0.18);
      root.add(pp);
    }

    // Under-porch skirting panels inside plinthGroup (toggleable with main skirting!)
    const pSkirtH = deckY - 0.06;
    const pSkirtY = pSkirtH / 2 + 0.02;
    addPlinthBox(porchX - porchW / 2 + 0.08, pSkirtY, porchZ, 0.06, pSkirtH, porchD - 0.12, mats.plinth);
    addPlinthBox(porchX + porchW / 2 - 0.08, pSkirtY, porchZ, 0.06, pSkirtH, porchD - 0.12, mats.plinth);
    // Front skirting flanks left/right of the steps opening
    addPlinthBox(porchX - 0.96, pSkirtY, porchZ + porchD / 2 - 0.08, 0.42, pSkirtH, 0.06, mats.plinth);
    addPlinthBox(porchX + 0.96, pSkirtY, porchZ + porchD / 2 - 0.08, 0.42, pSkirtH, 0.06, mats.plinth);

    // 3 descending timber steps + solid stringer risers
    for (let s = 0; s < 3; s++) {
      const stepY = f1FloorY - 0.18 - (s + 1) * 0.16;
      const stepZ = porchZ + porchD / 2 + 0.18 + s * 0.32;
      const step = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.56, 0.12, 0.34)), mats.timberBeam);
      step.position.set(porchX, Math.max(0.06, stepY), stepZ);
      step.castShadow = true;
      step.receiveShadow = true;
      root.add(step);
    }

    // Full angled entrance porch canopy (posts, beam, knee braces, soffit, standing-seam roof, fascia)
    const canopyW = 2.86;
    const canopyD = 2.02;
    const canopyZCenter = extH / 2 + canopyD / 2 - 0.06;
    const wallAttachY = f1FloorY + 2.52;
    const pitchRad = (14 * Math.PI) / 180;
    const eaveDrop = canopyD * Math.tan(pitchRad); // ~0.50 m
    const frontBeamY = wallAttachY - eaveDrop - 0.08;
    const postH = frontBeamY - (deckY + 0.06);

    // 2 vertical dark-timber corner posts anchored to porch deck + steel base shoes
    for (const dx of [-porchW / 2 + 0.14, porchW / 2 - 0.14]) {
      const px = porchX + dx;
      const pz = porchZ + porchD / 2 - 0.14;
      const shoe = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.16, 0.05, 0.16)), mats.fascia);
      shoe.position.set(px, deckY + 0.085, pz);
      root.add(shoe);

      const post = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.11, postH, 0.11)), mats.fascia);
      post.position.set(px, deckY + 0.06 + postH / 2, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      root.add(post);

      // Angled knee brace supporting front header beam
      const brace = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.08, 0.56, 0.08)), mats.fascia);
      brace.position.set(px + (dx < 0 ? 0.19 : -0.19), deckY + 0.06 + postH - 0.2, pz);
      brace.rotation.z = dx < 0 ? -Math.PI / 4 : Math.PI / 4;
      root.add(brace);
    }

    // Front support header beam & wall ledger
    const frontBeam = new THREE.Mesh(trackG(new THREE.BoxGeometry(porchW + 0.12, 0.14, 0.12)), mats.fascia);
    frontBeam.position.set(porchX, frontBeamY, porchZ + porchD / 2 - 0.14);
    frontBeam.castShadow = true;
    root.add(frontBeam);

    const ledger = new THREE.Mesh(trackG(new THREE.BoxGeometry(canopyW, 0.12, 0.08)), mats.fascia);
    ledger.position.set(porchX, wallAttachY - 0.06, extH / 2 + 0.03);
    root.add(ledger);

    // Sloped canopy roof slab + wooden soffit underneath + dark fascia perimeter
    const slopeLen = canopyD / Math.cos(pitchRad);
    const canopyMidY = wallAttachY - eaveDrop / 2;
    const canopyRoof = new THREE.Mesh(trackG(new THREE.BoxGeometry(canopyW, 0.09, slopeLen)), mats.roof);
    canopyRoof.position.set(porchX, canopyMidY + 0.04, canopyZCenter);
    canopyRoof.rotation.x = pitchRad;
    canopyRoof.castShadow = true;
    canopyRoof.receiveShadow = true;
    root.add(canopyRoof);

    const canopySoffit = new THREE.Mesh(trackG(new THREE.BoxGeometry(canopyW - 0.08, 0.04, slopeLen - 0.06)), mats.woodDark);
    canopySoffit.position.set(porchX, canopyMidY - 0.02, canopyZCenter);
    canopySoffit.rotation.x = pitchRad;
    root.add(canopySoffit);

    // Front drip fascia & side barge trims
    const frontFascia = new THREE.Mesh(trackG(new THREE.BoxGeometry(canopyW + 0.04, 0.15, 0.05)), mats.fascia);
    frontFascia.position.set(porchX, wallAttachY - eaveDrop + 0.01, extH / 2 + canopyD - 0.06);
    root.add(frontFascia);
    for (const side of [-1, 1]) {
      const sideTrim = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.05, 0.14, slopeLen + 0.02)), mats.fascia);
      sideTrim.position.set(porchX + side * (canopyW / 2 + 0.01), canopyMidY + 0.02, canopyZCenter);
      sideTrim.rotation.x = pitchRad;
      root.add(sideTrim);
    }

    // Walkway path
    const walk = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.4, 0.03, 5.2)), mats.gravel);
    walk.position.set(porchX, 0.015, porchZ + 4.1);
    walk.receiveShadow = true;
    root.add(walk);
  }

  // ── 3. Floor 1 ───────────────────────────────────────────────────────
  const floor1Group = buildFloorLevel(plan, plan.floors[0], wallT, ceilingH, false, mats, trackG, trackM, showTerrace);
  floor1Group.position.y = f1FloorY;
  root.add(floor1Group);

  // ── 4. Floor 2 (2-story only) ────────────────────────────────────────
  let floor2Group: THREE.Group | null = null;
  if (isTwoStory) {
    floor2Group = buildFloorLevel(plan, plan.floors[1], wallT, ceilingH, true, mats, trackG, trackM);
    floor2Group.position.y = floor2BaseY;
    root.add(floor2Group);
  }

  // ── 5. Roof group (hip 20° for 2-story, gable 18° for 1-story) ───────
  const roofGroup = new THREE.Group();
  roofGroup.position.y = roofBaseY;
  const overhang = DOUBLE_SECTION_SPEC.eaveOverhangM;
  if (isTwoStory) {
    const pitchRad = (20 * Math.PI) / 180;
    const ridgeH = ((extH + overhang * 2) / 2) * Math.tan(pitchRad);
    const hipGeom = trackG(buildHipRoofGeometry(extW + overhang * 2, extH + overhang * 2, ridgeH, 0.14));
    const hipMesh = new THREE.Mesh(hipGeom, mats.roof);
    hipMesh.position.y = -overhang * Math.tan(pitchRad);
    hipMesh.castShadow = true;
    hipMesh.receiveShadow = true;
    roofGroup.add(hipMesh);

    // Subtle ridge cap beam
    const ridgeLen = Math.max(0.5, extW - extH);
    const ridgeCap = new THREE.Mesh(trackG(new THREE.BoxGeometry(ridgeLen + 0.1, 0.1, 0.22)), mats.fascia);
    ridgeCap.position.set(0, ridgeH - overhang * Math.tan(pitchRad) + 0.14, 0);
    roofGroup.add(ridgeCap);
  } else {
    buildGableRoof(roofGroup, extW, extH, overhang, 18, mats.roof, mats.fascia, mats.siding, trackG);
  }

  // Chimney flue pipe over boiler room
  const boilerRoom = plan.floors[0].rooms.find((r) => r.category === 'boiler');
  if (boilerRoom) {
    const flue = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.11, 0.11, 1.85, 12)), mats.fascia);
    flue.position.set(
      boilerRoom.rect.x + boilerRoom.rect.w / 2 - extW / 2,
      1.15,
      boilerRoom.rect.y + boilerRoom.rect.h / 2 - extH / 2
    );
    flue.castShadow = true;
    roofGroup.add(flue);
    const flueCap = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.2, 0.16, 12)), mats.fascia);
    flueCap.position.set(flue.position.x, 2.15, flue.position.z);
    roofGroup.add(flueCap);
  }
  root.add(roofGroup);

  // ── 6. Optional Phase-2 add-on terrace (independent screw piles + canopy + furniture) ──
  const terraceGroup = new THREE.Group();
  const terrace = TERRACE_SPECS[plan.id];
  {
    const dir = terrace.side === 'south' ? 1 : -1;
    const tW = terrace.width;
    const tD = terrace.depth;
    const tX = terrace.x + tW / 2 - extW / 2;
    const wallZ = dir * (extH / 2);
    const tZ = wallZ + dir * (tD / 2);
    const outerZ = wallZ + dir * tD;
    const deckTopY = f1FloorY - 0.08; // 8 cm step-down below interior floor
    const deckThickness = 0.06;
    const rimY = deckTopY - deckThickness - 0.09;

    const addTBox = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      cast = true
    ) => {
      const m = new THREE.Mesh(trackG(new THREE.BoxGeometry(w, h, d)), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      terraceGroup.add(m);
      return m;
    };

    // Gravel pad under the add-on terrace
    addTBox(tX, 0.014, tZ + dir * 0.45, tW + 0.7, 0.028, tD + 1.4, mats.gravel, false);

    // Independent screw piles (outer row + inner house-side row) with steel caps
    const pileTopY = rimY - 0.09;
    const pileColGeom = trackG(new THREE.CylinderGeometry(0.055, 0.055, pileTopY, 8));
    const pileCapGeom = trackG(new THREE.BoxGeometry(0.2, 0.035, 0.2));
    for (let i = 0; i < terrace.pileCount; i++) {
      const px = tX - tW / 2 + 0.24 + (i / (terrace.pileCount - 1)) * (tW - 0.48);
      for (const pz of [outerZ - dir * 0.22, wallZ + dir * 0.24]) {
        const pile = new THREE.Mesh(pileColGeom, mats.pileSteel);
        pile.position.set(px, pileTopY / 2, pz);
        pile.castShadow = true;
        terraceGroup.add(pile);

        const cap = new THREE.Mesh(pileCapGeom, mats.pileSteel);
        cap.position.set(px, pileTopY + 0.01, pz);
        terraceGroup.add(cap);
      }
    }

    // Timber deck frame / rim joists
    addTBox(tX, rimY, tZ, tW, 0.16, tD - 0.08, mats.timberBeam, true);

    // Individual slatted terrace decking boards (running parallel to house facade)
    const boardPitch = 0.16;
    const boardCount = Math.floor((tD - 0.04) / boardPitch);
    const boardW = tW;
    const boardD = 0.142;
    const slatGeom = trackG(new THREE.BoxGeometry(boardW, 0.04, boardD));
    for (let i = 0; i < boardCount; i++) {
      const bz = wallZ + dir * (0.09 + i * boardPitch);
      const slat = new THREE.Mesh(slatGeom, mats.woodDark);
      slat.position.set(tX, deckTopY - 0.02, bz);
      slat.receiveShadow = true;
      slat.castShadow = false;
      terraceGroup.add(slat);
    }

    // Perimeter dark fascia skirt board around terrace rim
    addTBox(tX, rimY + 0.04, outerZ - dir * 0.02, tW + 0.04, 0.24, 0.04, mats.fascia, false);
    addTBox(tX - tW / 2, rimY + 0.04, tZ, 0.04, 0.24, tD, mats.fascia, false);
    addTBox(tX + tW / 2, rimY + 0.04, tZ, 0.04, 0.24, tD, mats.fascia, false);

    // 3 descending wide steps aligned directly with the glazed terrace door
    const doorCenterWorldX = terrace.door.x + terrace.door.width / 2 - extW / 2;
    const stepW = Math.min(1.8, tW * 0.34);
    const stepX = Math.max(
      tX - tW / 2 + stepW / 2 + 0.2,
      Math.min(tX + tW / 2 - stepW / 2 - 0.2, doorCenterWorldX)
    );
    for (let s = 0; s < 3; s++) {
      const sy = Math.max(0.08, deckTopY - (s + 1) * 0.18);
      const sz = outerZ + dir * (0.16 + s * 0.32);
      addTBox(stepX, sy - 0.04, sz, stepW, 0.1, 0.32, mats.woodDark, true);
      addTBox(stepX, sy / 2 - 0.04, sz, stepW - 0.12, Math.max(0.04, sy - 0.04), 0.26, mats.timberBeam, false);
    }

    // Lean-to standing-seam canopy attached strictly BELOW F2 window line / main eave
    const canopyW = tW + 0.28;
    const canopyD = tD + 0.18;
    const pitchDeg = isTwoStory ? 10 : 8;
    const pitchRad = (pitchDeg * Math.PI) / 180;
    const wallAttachY = isTwoStory ? f1FloorY + 2.66 : f1FloorY + 2.48;
    const eaveDrop = canopyD * Math.tan(pitchRad);
    const frontBeamY = wallAttachY - eaveDrop - 0.07;
    const postH = frontBeamY - deckTopY;
    const postCount = Math.min(4, Math.max(3, terrace.pileCount - 1));

    // Support posts + steel base shoes + knee braces
    for (let i = 0; i < postCount; i++) {
      const px = tX - tW / 2 + 0.14 + (i / (postCount - 1)) * (tW - 0.28);
      const pz = outerZ - dir * 0.14;
      addTBox(px, deckTopY + 0.025, pz, 0.15, 0.05, 0.15, mats.fascia, false);
      addTBox(px, deckTopY + postH / 2, pz, 0.11, postH, 0.11, mats.fascia, true);

      if (i === 0 || i === postCount - 1) {
        const s = i === 0 ? 1 : -1;
        const brace = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.075, 0.56, 0.075)), mats.fascia);
        brace.position.set(px + s * 0.2, deckTopY + postH - 0.22, pz);
        brace.rotation.z = s * (-Math.PI / 4);
        terraceGroup.add(brace);
      }
    }

    // Header beam & wall ledger
    addTBox(tX, frontBeamY, outerZ - dir * 0.14, tW + 0.08, 0.14, 0.12, mats.fascia, true);
    addTBox(tX, wallAttachY - 0.06, wallZ + dir * 0.04, canopyW, 0.12, 0.08, mats.fascia, false);

    // Sloped standing-seam canopy roof + timber soffit underneath
    const slopeLen = canopyD / Math.cos(pitchRad);
    const canopyMidY = wallAttachY - eaveDrop / 2;
    const canopyZ = wallZ + dir * (canopyD / 2 - 0.04);
    const roofTiltX = dir * pitchRad;

    const cRoof = new THREE.Mesh(trackG(new THREE.BoxGeometry(canopyW, 0.08, slopeLen)), mats.roof);
    cRoof.position.set(tX, canopyMidY + 0.04, canopyZ);
    cRoof.rotation.x = roofTiltX;
    cRoof.castShadow = true;
    cRoof.receiveShadow = true;
    terraceGroup.add(cRoof);

    const cSoffit = new THREE.Mesh(
      trackG(new THREE.BoxGeometry(canopyW - 0.08, 0.04, slopeLen - 0.06)),
      mats.woodDark
    );
    cSoffit.position.set(tX, canopyMidY - 0.02, canopyZ);
    cSoffit.rotation.x = roofTiltX;
    terraceGroup.add(cSoffit);

    addTBox(tX, wallAttachY - eaveDrop + 0.01, wallZ + dir * (canopyD - 0.04), canopyW + 0.04, 0.14, 0.05, mats.fascia, false);
    for (const side of [-1, 1]) {
      const barge = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.05, 0.13, slopeLen + 0.02)), mats.fascia);
      barge.position.set(tX + side * (canopyW / 2), canopyMidY + 0.02, canopyZ);
      barge.rotation.x = roofTiltX;
      terraceGroup.add(barge);
    }

    // Outdoor dining table + 2 benches placed strictly opposite the terrace door lane
    const doorOnEast = terrace.door.x + terrace.door.width / 2 >= terrace.x + tW / 2;
    const tableX = doorOnEast ? tX - tW / 2 + 1.25 : tX + tW / 2 - 1.25;
    const tableZ = tZ;
    addTBox(tableX, deckTopY + 0.74, tableZ, 1.8, 0.05, 0.84, mats.woodDark, true);
    for (const lx of [-0.72, 0.72]) {
      addTBox(tableX + lx, deckTopY + 0.36, tableZ, 0.06, 0.72, 0.74, mats.frame, true);
    }
    for (const bzSign of [-1, 1]) {
      const benchZ = tableZ + bzSign * 0.64;
      addTBox(tableX, deckTopY + 0.44, benchZ, 1.6, 0.045, 0.32, mats.woodDark, true);
      for (const lx of [-0.6, 0.6]) {
        addTBox(tableX + lx, deckTopY + 0.22, benchZ, 0.05, 0.44, 0.26, mats.frame, false);
      }
    }
  }
  root.add(terraceGroup);

  return {
    root,
    floor1Group,
    floor2Group,
    roofGroup,
    plinthGroup,
    terraceGroup,
    floor2BaseY,
    roofBaseY,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
