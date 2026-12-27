import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRITICAL_FIXTURES,
  DOUBLE_SECTION_SPEC,
  DOUBLE_STAIR_SPEC,
  HOUSE_PLANS,
  TERRACE_SPECS,
  TWO_STORY_ROOF_OPTIONS,
  WALL_SYSTEMS,
  findRectOverlaps,
  getDoorSwingRect,
  getPlanMetrics,
  getRoomArea,
} from './plans';

for (const plan of Object.values(HOUSE_PLANS)) {
  if (plan.floors.length === 1) {
    const maxExt = plan.id === 'single' ? 103 : 95;
    test(`${plan.name}: total EXTERIOR area (outer walls) is strictly 85–${maxExt} m² at timber_250`, () => {
      const metrics = getPlanMetrics(plan, 'timber_250');
      assert.ok(
        metrics.totalExteriorArea >= 85 && metrics.totalExteriorArea <= maxExt,
        `Expected 85–${maxExt} m² exterior area, got ${metrics.totalExteriorArea}`
      );
    });
  } else {
    const maxNet = plan.id === 'double_master_down' ? 125 : 105;
    test(`${plan.name}: total NET INTERIOR area is strictly 90–${maxNet} m² and exterior > net`, () => {
      const metrics = getPlanMetrics(plan, 'timber_250');
      assert.ok(
        metrics.totalNetArea >= 90 && metrics.totalNetArea <= maxNet,
        `Expected 90–${maxNet} m² net interior area, got ${metrics.totalNetArea}`
      );
      assert.ok(
        metrics.totalExteriorArea > metrics.totalNetArea,
        `Exterior area (${metrics.totalExteriorArea}) must exceed net interior area (${metrics.totalNetArea})`
      );
    });
  }

  test(`${plan.name}: uses timber-frame 120 mm interior walls and pile foundation`, () => {
    assert.ok(plan.pileCount >= 12, `Expected >= 12 piles, got ${plan.pileCount}`);
    for (const floor of plan.floors) {
      for (const wall of floor.interiorWalls) {
        const thickness = Math.min(wall.w, wall.h);
        assert.ok(
          Math.abs(thickness - 0.12) < 0.001,
          `Expected 0.12 m frame wall, got ${thickness} on ${floor.id}`
        );
      }
    }
  });

  test(`${plan.name}: no overlapping rooms or interior walls, all rooms stay within inner shell`, () => {
    for (const floor of plan.floors) {
      const overlaps = findRectOverlaps(floor.rooms);
      assert.deepEqual(
        overlaps,
        [],
        `Overlapping rooms on ${floor.id}: ${JSON.stringify(overlaps)}`
      );

      const wallItems = floor.interiorWalls.map((w, idx) => ({
        id: `w-${idx}`,
        rect: { x: w.x, y: w.y, w: w.w, h: w.h },
      }));
      assert.deepEqual(
        findRectOverlaps(wallItems),
        [],
        `Overlapping interior walls on ${floor.id}`
      );

      for (const room of floor.rooms) {
        for (const wall of floor.interiorWalls) {
          assert.deepEqual(
            findRectOverlaps([
              { id: room.id, rect: room.rect },
              { id: 'wall', rect: { x: wall.x, y: wall.y, w: wall.w, h: wall.h } },
            ]),
            [],
            `Room ${room.id} overlaps interior wall on ${floor.id}`
          );
        }
      }

      for (const room of floor.rooms) {
        const minX = plan.baseOuterWallM;
        const minY = plan.baseOuterWallM;
        const maxX = plan.baseOuterWallM + plan.innerW;
        const maxY = plan.baseOuterWallM + plan.innerH;
        assert.ok(room.rect.x >= minX - 0.001, `${room.id} left edge out of bounds`);
        assert.ok(room.rect.y >= minY - 0.001, `${room.id} top edge out of bounds`);
        assert.ok(
          room.rect.x + room.rect.w <= maxX + 0.001,
          `${room.id} right edge out of bounds`
        );
        assert.ok(
          room.rect.y + room.rect.h <= maxY + 0.001,
          `${room.id} bottom edge out of bounds`
        );
      }
    }
  });

  test(`${plan.name}: contains all required rooms (2 kids, 1 study <= 10 m², 1 master, boiler, bath, kitchen <= 10 m², living, breakfast bar)`, () => {
    const allRooms = plan.floors.flatMap((f) => f.rooms);
    assert.equal(allRooms.filter((r) => r.category === 'kids').length, 2, 'Expected 2 kids rooms');
    const studies = allRooms.filter((r) => r.category === 'study');
    assert.equal(studies.length, 1, 'Expected 1 guest study');
    assert.ok(getRoomArea(studies[0]) <= 10, `Study must be <= 10 m², got ${getRoomArea(studies[0])}`);
    assert.equal(allRooms.filter((r) => r.category === 'bedroom').length, 1, 'Expected 1 master bedroom');
    assert.ok(allRooms.filter((r) => r.category === 'boiler').length >= 1, 'Expected boiler room');
    assert.ok(allRooms.filter((r) => r.category === 'bath').length >= 1, 'Expected bathroom');
    const kitchens = allRooms.filter((r) => r.category === 'kitchen');
    assert.equal(kitchens.length, 1, 'Expected kitchen');
    assert.ok(getRoomArea(kitchens[0]) <= 10, `Kitchen must be <= 10 m², got ${getRoomArea(kitchens[0])}`);
    assert.equal(allRooms.filter((r) => r.category === 'living').length, 1, 'Expected living room');
    assert.equal(plan.floors[0].slidingPartitions.length, 0, 'Expected no extra sliding partition between kitchen and living');
    assert.ok((plan.floors[0].breakfastBars ?? []).length >= 1, 'Expected breakfast bar between kitchen and living');
  });

  test(`${plan.name}: all doors meet minimum widths, never hit perpendicular walls, and breakfast bar never overlaps fixtures/walls`, () => {
    for (const floor of plan.floors) {
      const floorRoomIds = new Set(floor.rooms.map((r) => r.id));
      const fixtures = Object.entries(CRITICAL_FIXTURES)
        .filter(([roomId]) => floorRoomIds.has(roomId))
        .flatMap(([, list]) => list);

      for (const door of floor.doors) {
        const minW = door.isExterior ? (door.id.endsWith('-front') ? 0.9 : 0.78) : 0.72;
        assert.ok(door.width >= minW - 0.001, `Door ${door.id} too narrow: ${door.width} < ${minW}`);

        const thick = door.isExterior ? plan.baseOuterWallM : door.wallThickness;
        const dRect =
          door.orientation === 'h'
            ? { x: door.x, y: door.y, w: door.width, h: thick }
            : { x: door.x, y: door.y, w: thick, h: door.width };

        for (const w of floor.interiorWalls) {
          const wIsH = w.w >= w.h;
          const dIsH = door.orientation === 'h';
          if (wIsH !== dIsH) {
            const overlaps = findRectOverlaps([
              { id: door.id, rect: dRect },
              { id: 'wall', rect: { x: w.x, y: w.y, w: w.w, h: w.h } },
            ]);
            assert.deepEqual(
              overlaps,
              [],
              `Door ${door.id} is blocked by perpendicular wall on ${floor.id}!`
            );
          }
        }
      }

      for (const bb of floor.breakfastBars ?? []) {
        for (const w of floor.interiorWalls) {
          assert.deepEqual(
            findRectOverlaps([
              { id: bb.id, rect: bb.rect },
              { id: 'wall', rect: { x: w.x, y: w.y, w: w.w, h: w.h } },
            ]),
            [],
            `Breakfast bar ${bb.id} overlaps interior wall on ${floor.id}`
          );
        }
        for (const fx of fixtures) {
          assert.deepEqual(
            findRectOverlaps([
              { id: bb.id, rect: bb.rect },
              { id: fx.id, rect: fx.rect },
            ]),
            [],
            `Breakfast bar ${bb.id} overlaps fixture ${fx.id} on ${floor.id}`
          );
        }
      }
    }
  });

  test(`${plan.name}: wall system selector updates exterior dims/area without altering interior net area`, () => {
    const m200 = getPlanMetrics(plan, 'timber_200');
    const m250 = getPlanMetrics(plan, 'timber_250');
    const m300 = getPlanMetrics(plan, 'timber_300');

    assert.equal(m200.totalNetArea, m250.totalNetArea);
    assert.equal(m250.totalNetArea, m300.totalNetArea);
    assert.ok(m200.exteriorW < m250.exteriorW && m250.exteriorW < m300.exteriorW);
    assert.ok(m200.totalExteriorArea < m250.totalExteriorArea && m250.totalExteriorArea < m300.totalExteriorArea);
    assert.ok(
      Math.abs(
        m250.exteriorW - m200.exteriorW - 2 * (WALL_SYSTEMS.timber_250.thicknessM - WALL_SYSTEMS.timber_200.thicknessM)
      ) < 0.001
    );
  });

  test(`${plan.name}: NO door swing collides with ANY critical fixture`, () => {
    for (const floor of plan.floors) {
      const floorRoomIds = new Set(floor.rooms.map((r) => r.id));
      const fixtures = Object.entries(CRITICAL_FIXTURES)
        .filter(([roomId]) => floorRoomIds.has(roomId))
        .flatMap(([, list]) => list);

      for (const door of floor.doors) {
        const swingRect = getDoorSwingRect(door);
        for (const fix of fixtures) {
          const overlaps = findRectOverlaps([
            { id: door.id, rect: swingRect },
            { id: fix.id, rect: fix.rect },
          ]);
          assert.deepEqual(
            overlaps,
            [],
            `Door ${door.id} swings into fixture ${fix.id} on ${floor.id}!`
          );
        }
      }
    }
  });

  test(`${plan.name}: front entrance door swings OUTWARD (down) and aligns with foyer`, () => {
    const f1 = plan.floors[0];
    const frontDoor = f1.doors.find((d) => d.id.endsWith('front'));
    const entry = f1.rooms.find((r) => r.id.endsWith('entry'));
    assert.ok(frontDoor && entry, 'Expected front door and foyer');
    assert.equal(frontDoor.isExterior, true);
    assert.equal(frontDoor.swing, 'down', `${frontDoor.id} must open outward (down)`);
    assert.ok(
      frontDoor.x >= entry.rect.x && frontDoor.x + frontDoor.width <= entry.rect.x + entry.rect.w,
      `Front door ${frontDoor.id} must sit inside foyer width`
    );
  });

  test(`${plan.name}: boiler room has NO exterior door (interior entry only)`, () => {
    const f1 = plan.floors[0];
    assert.equal(
      f1.doors.some((d) => d.id.endsWith('boiler-out')),
      false,
      `${plan.name} must not have an exterior boiler door`
    );
    assert.ok(
      f1.doors.some((d) => d.id.endsWith('boiler-in') && !d.isExterior),
      `${plan.name} must have an interior boiler door`
    );
  });

  test(`${plan.name}: living room and master bedroom have TV fixtures, kids rooms have study desks`, () => {
    const allRooms = plan.floors.flatMap((f) => f.rooms);
    const living = allRooms.find((r) => r.category === 'living')!;
    const master = allRooms.find((r) => r.category === 'bedroom')!;
    const kids = allRooms.filter((r) => r.category === 'kids');
    assert.ok((CRITICAL_FIXTURES[living.id] ?? []).some((f) => f.id.includes('-tv')), `Expected TV in ${living.id}`);
    assert.ok((CRITICAL_FIXTURES[master.id] ?? []).some((f) => f.id.includes('-tv')), `Expected TV in ${master.id}`);
    for (const k of kids) {
      assert.ok((CRITICAL_FIXTURES[k.id] ?? []).some((f) => f.id.includes('-desk')), `Expected desk in ${k.id}`);
      assert.ok((CRITICAL_FIXTURES[k.id] ?? []).some((f) => f.id.includes('-wardrobe')), `Expected wardrobe in ${k.id}`);
    }
  });

  test(`${plan.name}: foyer includes a dedicated coat wardrobe`, () => {
    const entry = plan.floors[0].rooms.find((r) => r.id.endsWith('entry'));
    assert.ok(entry);
    const fixtures = CRITICAL_FIXTURES[entry.id] ?? [];
    assert.ok(
      fixtures.some((f) => f.id.includes('wardrobe')),
      `Expected coat wardrobe in ${entry.id}`
    );
  });
}

test('Горизонт-93: living room has regular enclosing walls and swing door s1d-living', () => {
  const f1 = HOUSE_PLANS.single.floors[0];
  const livingDoor = f1.doors.find((d) => d.id === 's1d-living');
  assert.ok(livingDoor, 'Expected regular swing door into s1-living');
  const living = f1.rooms.find((r) => r.id === 's1-living')!;
  const sw = getDoorSwingRect(livingDoor);
  const overlaps = findRectOverlaps([{ id: 'd', rect: sw }, { id: living.id, rect: living.rect }]);
  assert.ok(overlaps.length === 1, 'Living room door should swing into s1-living');
});

test('Горизонт-93 & Поляна-94: boiler interior door opens directly from Прихожая', () => {
  for (const id of ['single', 'single_split'] as const) {
    const f1 = HOUSE_PLANS[id].floors[0];
    const boilerDoor = f1.doors.find((d) => d.id.endsWith('boiler-in'))!;
    const entry = f1.rooms.find((r) => r.id.endsWith('entry'))!;
    assert.ok(Math.abs(boilerDoor.x + boilerDoor.wallThickness - entry.rect.x) < 0.02);
    assert.ok(boilerDoor.y >= entry.rect.y && boilerDoor.y + boilerDoor.width <= entry.rect.y + entry.rect.h);
  }
});

test('Поляна-94: master bedroom is separated from kids wing by >= 5.5 m buffer (zero shared walls)', () => {
  const f1 = HOUSE_PLANS.single_split.floors[0];
  const master = f1.rooms.find((r) => r.category === 'bedroom')!;
  const kids = f1.rooms.filter((r) => r.category === 'kids');
  for (const k of kids) {
    const gapX = k.rect.x - (master.rect.x + master.rect.w);
    assert.ok(gapX >= 5.5, `Expected >= 5.5 m buffer between master and ${k.name}, got ${gapX}`);
  }
});

test('Дуэт-94: BOTH master bedroom AND guest study are on Floor 1 while ALL kids rooms are on Floor 2', () => {
  const f1 = HOUSE_PLANS.double_master_down.floors[0];
  const f2 = HOUSE_PLANS.double_master_down.floors[1];
  assert.ok(f1.rooms.some((r) => r.category === 'bedroom'), 'Master must be on F1');
  assert.ok(f1.rooms.some((r) => r.category === 'study'), 'Guest study must be on F1');
  const kids = f2.rooms.filter((r) => r.category === 'kids');
  assert.equal(kids.length, 2, 'Both kids rooms must be on F2');
  assert.ok(kids.every((k) => k.rect.y === 0.25), 'Both kids rooms must sit on the north (top) side of F2');
  assert.equal(f2.rooms.some((r) => r.id === 'u2-closet'), false, 'Walk-in closet should be removed');
});

test('Both 2-story plans have balanced room sizes, compact kitchens, aligned stairs, and Blondel 600–640 mm', () => {
  for (const id of ['double', 'double_master_down'] as const) {
    const plan = HOUSE_PLANS[id];
    const metrics = getPlanMetrics(plan, 'timber_250');
    const maxNet = id === 'double_master_down' ? 125 : 105;
    assert.ok(
      metrics.totalNetArea >= 90 && metrics.totalNetArea <= maxNet,
      `${plan.name} expected net area 90–${maxNet} m², got ${metrics.totalNetArea}`
    );
    const f1 = plan.floors[0];
    const f2 = plan.floors[1];
    const allRooms = [...f1.rooms, ...f2.rooms];
    const master = allRooms.find((r) => r.category === 'bedroom')!;
    const kids = allRooms.filter((r) => r.category === 'kids');
    const study = allRooms.find((r) => r.category === 'study')!;
    const kitchen = f1.rooms.find((r) => r.category === 'kitchen')!;
    assert.ok(getRoomArea(master) >= 11.0, `${plan.name} master too small: ${getRoomArea(master)}`);
    for (const k of kids) {
      assert.ok(getRoomArea(k) >= 8.0, `${plan.name} ${k.name} too small: ${getRoomArea(k)}`);
    }
    assert.ok(getRoomArea(study) <= 10.0, `${plan.name} study > 10 m²: ${getRoomArea(study)}`);
    assert.ok(getRoomArea(kitchen) <= 9.0, `${plan.name} kitchen > 9.0 m²: ${getRoomArea(kitchen)}`);
    assert.ok(f1.rooms.some((r) => r.category === 'kitchen'));
    assert.ok(f1.rooms.some((r) => r.category === 'bath'));
    assert.ok(f1.rooms.some((r) => r.category === 'boiler'));
    assert.ok(f1.rooms.filter((r) => r.habitable).length >= 2);
    const s1 = f1.rooms.find((r) => r.category === 'stair')!;
    const s2 = f2.rooms.find((r) => r.category === 'stair')!;
    assert.deepEqual(s1.rect, s2.rect);
  }
  assert.equal(DOUBLE_STAIR_SPEC.risers, 17);
  assert.ok(DOUBLE_STAIR_SPEC.riserMm <= 180);
  assert.ok(
    DOUBLE_STAIR_SPEC.blondelMm >= 600 && DOUBLE_STAIR_SPEC.blondelMm <= 640,
    `Expected Blondel 600–640 mm, got ${DOUBLE_STAIR_SPEC.blondelMm}`
  );
  assert.ok(DOUBLE_STAIR_SPEC.headroomMinM >= 2.0, 'Stair headroom must be >= 2.00 m');
});

test('2-story vertical section, acoustic slab, ceiling heights, and roof math are physically consistent', () => {
  const S = DOUBLE_SECTION_SPEC;
  assert.ok(S.floor1CeilingM === 2.7 && S.floor2CeilingM === 2.7, 'All 2-story ceilings must be 2.70 m');
  assert.ok(S.interFloorSlabM >= 0.25, 'Timber acoustic floor slab must be >= 0.25 m');
  assert.ok(Math.abs(S.floorToFloorM - (S.floor1CeilingM + S.interFloorSlabM)) < 0.001);
  assert.equal(DOUBLE_STAIR_SPEC.floorToFloorM, S.floorToFloorM);
  assert.ok(
    Math.abs(DOUBLE_STAIR_SPEC.risers * (DOUBLE_STAIR_SPEC.riserMm / 1000) - S.floorToFloorM) < 0.01,
    '17 risers × riserMm must match floorToFloorM'
  );
  assert.ok(
    S.northClearSpanM <= 3.5 && S.southClearSpanM <= 3.5,
    'Spans must stay within standard 50x200 timber joist range (<= 3.5 m)'
  );
  // Check exact trigonometry for every roof option
  const baseFloorZ = S.pileClearanceM + S.lowerSlabM;
  for (const r of TWO_STORY_ROOF_OPTIONS) {
    const rad = (r.pitchDeg * Math.PI) / 180;
    const expectedFromFloor =
      r.kneeWallM > 0
        ? S.floorToFloorM + r.kneeWallM + S.halfSpanM * Math.tan(rad)
        : S.eaveHeightFromFloorM + S.halfSpanM * Math.tan(rad);
    assert.ok(
      Math.abs(r.ridgeFromFloorM - expectedFromFloor) < 0.02,
      `${r.id} ridgeFromFloorM mismatch: ${r.ridgeFromFloorM} vs ${expectedFromFloor.toFixed(3)}`
    );
    assert.ok(Math.abs(r.ridgeFromGroundM - (baseFloorZ + r.ridgeFromFloorM)) < 0.02);
  }
  const hip = TWO_STORY_ROOF_OPTIONS.find((r) => r.id === 'hip_20')!;
  const mansard = TWO_STORY_ROOF_OPTIONS.find((r) => r.id === 'mansard_35')!;
  assert.ok(hip.ridgeFromGroundM < 7.7 && mansard.lowZonePerWallM >= 0.7);
  // Every room in ALL 4 projects uses 2.70 m ceilings
  for (const plan of Object.values(HOUSE_PLANS)) {
    for (const fl of plan.floors) {
      assert.ok(fl.rooms.every((rm) => rm.ceilingHeightM === 2.7), `Expected 2.70 m ceiling on ${plan.name} ${fl.id}`);
    }
  }
});

test('Both 2-story plans have an isolated dirty-zone entryway, staircase outside entryway, and boiler accessed STRICTLY from entryway', () => {
  for (const id of ['double', 'double_master_down'] as const) {
    const f1 = HOUSE_PLANS[id].floors[0];
    const entry = f1.rooms.find((r) => r.id.endsWith('-entry'))!;
    const hall = f1.rooms.find((r) => r.id.endsWith('-hall'))!;
    const stair = f1.rooms.find((r) => r.category === 'stair')!;
    const boiler = f1.rooms.find((r) => r.category === 'boiler')!;
    const entryHallDoor = f1.doors.find((d) => d.id.endsWith('-entry-hall'));
    const boilerDoor = f1.doors.find((d) => d.id.endsWith('-boiler-in'))!;

    assert.ok(entryHallDoor, `${id}: expected door separating dirty entryway from clean hall`);
    // Stair must be physically separated from entryway by a 120 mm partition wall (never directly touching)
    assert.ok(
      entry.rect.x >= stair.rect.x + stair.rect.w + 0.11,
      `${id}: entryway (${entry.rect.x}) must be separated from stair right edge (${stair.rect.x + stair.rect.w}) by a wall`
    );
    // Entry-to-hall door sits on the wall between dirty entryway (south) and clean hall (north)
    assert.equal(entryHallDoor.orientation, 'h');
    assert.ok(Math.abs(entryHallDoor.y + entryHallDoor.wallThickness - entry.rect.y) < 0.02);
    assert.ok(entryHallDoor.x >= entry.rect.x && entryHallDoor.x + entryHallDoor.width <= entry.rect.x + entry.rect.w);
    assert.ok(Math.abs(entryHallDoor.y - (hall.rect.y + hall.rect.h)) < 0.02);
    // Boiler door must sit strictly on the wall shared by entryway and boiler (NOT accessible from clean hall)
    assert.equal(boilerDoor.orientation, 'v');
    assert.ok(Math.abs(boilerDoor.x - (entry.rect.x + entry.rect.w)) < 0.02);
    assert.ok(Math.abs(boilerDoor.x + boilerDoor.wallThickness - boiler.rect.x) < 0.02);
    assert.ok(
      boilerDoor.y >= entry.rect.y &&
        boilerDoor.y + boilerDoor.width <= entry.rect.y + entry.rect.h,
      `${id}: boiler door must fall inside entryway vertical range`
    );
    assert.ok(
      boilerDoor.y >= boiler.rect.y &&
        boilerDoor.y + boilerDoor.width <= boiler.rect.y + boiler.rect.h,
      `${id}: boiler door must fall inside boiler vertical range`
    );
  }
});

test('Both 2-story plans convert the dead F2 landing into an enclosed Кладовая above F1 entry and place the south window on the staircase', () => {
  for (const id of ['double', 'double_master_down'] as const) {
    const f1 = HOUSE_PLANS[id].floors[0];
    const f2 = HOUSE_PLANS[id].floors[1];
    const entry = f1.rooms.find((r) => r.id.endsWith('-entry'))!;
    const storage = f2.rooms.find((r) => r.id.endsWith('-storage'))!;
    const stair2 = f2.rooms.find((r) => r.category === 'stair')!;
    const hallUpper = f2.rooms.find((r) => r.id.endsWith('-hall-upper'))!;
    const storageDoor = f2.doors.find((d) => d.id.endsWith('-storage'))!;

    assert.ok(storage, `${id}: expected enclosed Кладовая on F2`);
    assert.deepEqual(storage.rect, entry.rect, `${id}: F2 storage should align directly over F1 entry`);
    assert.equal(storage.windowsCount, 0);
    assert.equal(stair2.windowsCount, 1);

    // Door into storage sits on horizontal wall between upper gallery and storage
    assert.equal(storageDoor.orientation, 'h');
    assert.ok(Math.abs(storageDoor.y + storageDoor.wallThickness - storage.rect.y) < 0.02);
    assert.ok(Math.abs(storageDoor.y - (hallUpper.rect.y + hallUpper.rect.h)) < 0.02);
    assert.ok(
      storageDoor.x >= storage.rect.x &&
        storageDoor.x + storageDoor.width <= storage.rect.x + storage.rect.w
    );

    // South window must sit strictly within the staircase width on F2
    const stairWin = f2.windows.find(
      (w) =>
        w.side === 'south' &&
        w.start >= stair2.rect.x &&
        w.start + w.length <= stair2.rect.x + stair2.rect.w
    );
    assert.ok(stairWin, `${id}: expected south window centered on F2 staircase`);
  }

  // Вертикаль-95 laundry must be accessible directly from F2 bathroom (not blocked by storage)
  const d2 = HOUSE_PLANS.double.floors[1];
  const d2Bath = d2.rooms.find((r) => r.id === 'd2-bath')!;
  const d2Laundry = d2.rooms.find((r) => r.id === 'd2-laundry')!;
  const d2LaundryDoor = d2.doors.find((d) => d.id === 'd2d-laundry')!;
  assert.equal(d2LaundryDoor.orientation, 'h');
  assert.ok(Math.abs(d2LaundryDoor.y - (d2Bath.rect.y + d2Bath.rect.h)) < 0.02);
  assert.ok(Math.abs(d2LaundryDoor.y + d2LaundryDoor.wallThickness - d2Laundry.rect.y) < 0.02);
});

test('Buildability audit: real stair dimensions, enlarged kids windows, zero tall-fixture/window clashes, stacked F2 wet walls, and terrace clearance', () => {
  // 1. Honest stair math inside 1.80 × 2.08 m bay
  for (const id of ['double', 'double_master_down'] as const) {
    const stair = HOUSE_PLANS[id].floors[0].rooms.find((r) => r.category === 'stair')!;
    assert.equal(stair.rect.w, 1.8);
    assert.equal(stair.rect.h, 2.08);
  }
  assert.equal(DOUBLE_STAIR_SPEC.flightWidthM, 0.8);
  assert.equal(DOUBLE_STAIR_SPEC.treadMm, 250);
  const exactBlondel = 2 * ((DOUBLE_STAIR_SPEC.floorToFloorM * 1000) / DOUBLE_STAIR_SPEC.risers) + DOUBLE_STAIR_SPEC.treadMm;
  assert.ok(exactBlondel >= 600 && exactBlondel <= 640, `Exact Blondel must be 600–640 mm, got ${exactBlondel.toFixed(1)}`);

  // 2. Kids' room windows enlarged to >= 1.70 m on ALL 4 houses
  for (const plan of Object.values(HOUSE_PLANS)) {
    for (const fl of plan.floors) {
      for (const room of fl.rooms.filter((r) => r.category === 'kids')) {
        const overlappingWins = fl.windows.filter((w) => {
          const isHoriz = w.side === 'north' || w.side === 'south';
          const onEdge =
            (w.side === 'north' && Math.abs(room.rect.y - plan.baseOuterWallM) < 0.02) ||
            (w.side === 'south' && Math.abs(room.rect.y + room.rect.h - (plan.baseOuterWallM + plan.innerH)) < 0.02) ||
            (w.side === 'west' && Math.abs(room.rect.x - plan.baseOuterWallM) < 0.02) ||
            (w.side === 'east' && Math.abs(room.rect.x + room.rect.w - (plan.baseOuterWallM + plan.innerW)) < 0.02);
          if (!onEdge) return false;
          const rStart = isHoriz ? room.rect.x : room.rect.y;
          const rEnd = rStart + (isHoriz ? room.rect.w : room.rect.h);
          return w.start >= rStart - 0.01 && w.start + w.length <= rEnd + 0.01;
        });
        assert.ok(overlappingWins.length >= 1, `${plan.name} ${room.id} must have a window`);
        assert.ok(
          overlappingWins.some((w) => w.length >= 1.7),
          `${plan.name} ${room.id} window must be >= 1.70 m, got ${overlappingWins.map((w) => w.length).join(', ')}`
        );
      }

      // 3. No tall fixture (wardrobe, fridge, shower) overlaps any window opening
      for (const room of fl.rooms) {
        const tallFixtures = (CRITICAL_FIXTURES[room.id] ?? []).filter(
          (f) => f.id.includes('wardrobe') || f.id.includes('fridge') || f.id.includes('shower')
        );
        for (const fx of tallFixtures) {
          for (const w of fl.windows) {
            const winBand = 0.14;
            const winRect =
              w.side === 'north'
                ? { x: w.start, y: plan.baseOuterWallM, w: w.length, h: winBand }
                : w.side === 'south'
                  ? { x: w.start, y: plan.baseOuterWallM + plan.innerH - winBand, w: w.length, h: winBand }
                  : w.side === 'west'
                    ? { x: plan.baseOuterWallM, y: w.start, w: winBand, h: w.length }
                    : { x: plan.baseOuterWallM + plan.innerW - winBand, y: w.start, w: winBand, h: w.length };
            assert.deepEqual(
              findRectOverlaps([
                { id: fx.id, rect: fx.rect },
                { id: w.id, rect: winRect },
              ]),
              [],
              `${plan.name} ${fl.id}: tall fixture ${fx.id} overlaps window ${w.id}`
            );
          }
        }
      }
    }
  }

  // 4. Вертикаль-95 F2 bath/laundry dividing wall stacked directly over F1 wet wall (y = 4.67)
  const d1WetWall = HOUSE_PLANS.double.floors[0].interiorWalls.find((w) => Math.abs(w.y - 4.67) < 0.01 && w.x > 7);
  const d2WetWall = HOUSE_PLANS.double.floors[1].interiorWalls.find((w) => Math.abs(w.y - 4.67) < 0.01 && w.x > 7);
  assert.ok(d1WetWall && d2WetWall, 'Expected Вертикаль-95 wet dividing wall stacked at y = 4.67 on both floors');

  // 5. Optional add-on terrace specs stay within exterior bounds, clear front porch, and have a REAL unobstructed door from the house!
  for (const plan of Object.values(HOUSE_PLANS)) {
    const f1 = plan.floors[0];
    const t = TERRACE_SPECS[plan.id];
    assert.ok(t, `Missing terrace spec for ${plan.id}`);
    assert.ok(t.x >= 0 && t.x + t.width <= plan.baseExteriorW + 0.01, `${plan.id}: terrace exceeds house width`);
    assert.ok(t.depth >= 2.2 && t.pileCount >= 4, `${plan.id}: terrace needs realistic depth & piles`);

    // Terrace door sits strictly inside terrace width and never overlaps any window on that wall
    const dStart = t.door.x;
    const dEnd = t.door.x + t.door.width;
    assert.ok(t.door.width >= 0.85, `${plan.id}: terrace door must be >= 0.85 m wide`);
    assert.ok(dStart >= t.x + 0.15 && dEnd <= t.x + t.width - 0.15, `${plan.id}: terrace door must fit inside terrace deck`);
    for (const w of f1.windows.filter((win) => win.side === t.side)) {
      const overlaps = dStart < w.start + w.length + 0.12 && dEnd > w.start - 0.12;
      assert.equal(overlaps, false, `${plan.id}: terrace door [${dStart}, ${dEnd}] conflicts with window ${w.id} [${w.start}, ${w.start + w.length}]`);
    }

    // Interior walkway immediately inside the terrace door (0.90 × 0.80 m) must be 100% free of furniture, walls, breakfast bars, and bar stools!
    const innerClearRect =
      t.side === 'north'
        ? { x: dStart, y: plan.baseOuterWallM, w: t.door.width, h: 0.8 }
        : { x: dStart, y: plan.baseOuterWallM + plan.innerH - 0.8, w: t.door.width, h: 0.8 };
    const allFixtures = Object.entries(CRITICAL_FIXTURES)
      .filter(([roomId]) => f1.rooms.some((r) => r.id === roomId))
      .flatMap(([, list]) => list);
    for (const fx of allFixtures) {
      assert.deepEqual(
        findRectOverlaps([
          { id: 'terrace-entry', rect: innerClearRect },
          { id: fx.id, rect: fx.rect },
        ]),
        [],
        `${plan.id}: fixture ${fx.id} blocks interior walkway to terrace door!`
      );
    }
    for (const w of f1.interiorWalls) {
      assert.deepEqual(
        findRectOverlaps([
          { id: 'terrace-entry', rect: innerClearRect },
          { id: 'wall', rect: { x: w.x, y: w.y, w: w.w, h: w.h } },
        ]),
        [],
        `${plan.id}: interior wall blocks terrace door walkway!`
      );
    }
    for (const bb of f1.breakfastBars) {
      // Include bar stool zone (0.38 m along stoolSide)
      const expandedBar =
        bb.stoolSide === 'west'
          ? { x: bb.rect.x - 0.38, y: bb.rect.y, w: bb.rect.w + 0.38, h: bb.rect.h }
          : bb.stoolSide === 'east'
            ? { x: bb.rect.x, y: bb.rect.y, w: bb.rect.w + 0.38, h: bb.rect.h }
            : bb.rect;
      assert.deepEqual(
        findRectOverlaps([
          { id: 'terrace-entry', rect: innerClearRect },
          { id: bb.id, rect: expandedBar },
        ]),
        [],
        `${plan.id}: breakfast bar / stools ${bb.id} block terrace door walkway!`
      );
    }

    if (t.side === 'south') {
      const frontDoor = f1.doors.find((d) => d.id.endsWith('-front'))!;
      const porchCenter = frontDoor.x + frontDoor.width / 2;
      const porchRight = porchCenter + 2.86 / 2;
      assert.ok(t.x >= porchRight, `${plan.id}: south terrace (${t.x}) must clear porch canopy right edge (${porchRight})`);
    }
  }
});
