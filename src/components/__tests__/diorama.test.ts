import { afterEach, expect, it, vi } from 'vitest';
import { Box3, Color, InstancedMesh, Mesh, type Scene, type Texture } from 'three';
import { gateBreeds } from '../../domain/gateBreeds';
import { resolvePetSceneState } from '../../domain/petSceneState';
import { DAY_MS, gateCities, gateLooks, makeMockSnapshot, SLEEP_MS } from '../previewWeather';
import { CITY_LANDMARKS } from '../../domain/petSchedule';
import { skyline } from '../pet3d/skyline';
import { bodyYaw, fit, headYaw, orbitLimit, rigs } from '../pet3d/rig';
import { Portraits } from '../pet3d/textures';
import { footPlacements } from '../pet3d/body';
import { createDiorama } from '../pet3d/diorama';

// Let the real Three renderer cull, sort, batch and count submissions.
// Only the WebGL context is a test double. The browser fixture also exercises
// shader compilation and rasterization on a real WebGL2 context.
function testContext() {
  const constants = new Map<string, number>();
  const value = (key: string) => {
    if (!constants.has(key)) constants.set(key, constants.size + 1);
    return constants.get(key);
  };
  const commands = {
    drawElements: gpu.submit, drawElementsInstanced: gpu.submit,
    drawArrays: gpu.submit, drawArraysInstanced: gpu.submit,
    getExtension: () => null,
    getContextAttributes: () => ({ alpha: true }),
    getShaderPrecisionFormat: () => ({ precision: 23 }),
    getProgramParameter: (_: unknown, key: number) => key === value('LINK_STATUS') ? true : 0,
    getParameter(key: number) {
      if (key === value('VERSION')) return 'WebGL 2.0';
      if (key === value('VIEWPORT') || key === value('SCISSOR_BOX')) return [0,0,560,400];
      if (key === value('MAX_TEXTURE_SIZE')) return 4096;
      return 16;
    },
  };
  return new Proxy(commands, {
    get(target, key: string) {
      if (key in target) return Reflect.get(target,key);
      if (/^[A-Z_0-9]+$/.test(key)) return value(key);
      return key.startsWith('create') ? () => ({}) : () => undefined;
    },
  });
}

const gpu = vi.hoisted(() => ({
  submit: vi.fn(), created: vi.fn(), dispose: vi.fn(), forceContextLoss: vi.fn(), render: vi.fn<(world: Scene) => void>(),
}));
vi.mock('three', async importOriginal => {
  const three = await importOriginal<typeof import('three')>();
  return { ...three, WebGLRenderer: class extends three.WebGLRenderer {
    constructor(options: import('three').WebGLRendererParameters) {
      super(options);
      gpu.created();
      const render = this.render, dispose = this.dispose;
      this.render = (world, camera) => {
        render.call(this,world,camera);
        gpu.render(world as Scene);
      };
      this.dispose = () => { dispose.call(this); gpu.dispose(); };
      this.forceContextLoss = gpu.forceContextLoss;
    }
  } };
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function stubPainting() {
  const context = new Proxy({}, { get: () => () => context });
  const doc = Object.assign(new EventTarget(), { hidden: false, createElement: () => ({ getContext: () => context }) });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { devicePixelRatio: 3 }));
  vi.stubGlobal('document', doc);
  vi.stubGlobal('Path2D', class {});
  return doc;
}

it('refreshes portrait recency, disposes evictions and releases each remaining map once', () => {
  stubPainting();
  const portraits = new Portraits();
  const first = gateBreeds.slice(0, 6).map(id => portraits.get(rigs[id]));
  const dispose = first.map(texture => vi.spyOn(texture, 'dispose'));
  expect(portraits.get(rigs['cat-orange'])).toBe(first[0]);
  const next = portraits.get(rigs['dog-shiba']);
  const last = vi.spyOn(next, 'dispose');
  expect(dispose[1]).toHaveBeenCalledOnce();
  expect(dispose[0]).not.toHaveBeenCalled();
  expect(portraits.get(rigs['cat-british'])).not.toBe(first[1]);
  expect(dispose[2]).toHaveBeenCalledOnce();
  portraits.dispose();
  portraits.dispose();
  for (const release of [...dispose, last]) expect(release).toHaveBeenCalledOnce();
});

it('reuses a single renderer, batches all twelve rigs, suspends and releases resources', { timeout: 30000 }, () => {
  const doc = stubPainting();
  let intersect: (entries: { isIntersecting: boolean }[]) => void;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: typeof intersect) { intersect = callback; }
    observe() {}
    disconnect() {}
  });
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++id, fn); return id; });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
  const frame = Object.assign(new EventTarget(), { clientWidth: 280, setPointerCapture() {} });
  const canvas = Object.assign(new EventTarget(), { parentElement: frame, dataset: { drawCalls: '', triangles: '' },
    width: 560, height: 400, clientWidth: 280, clientHeight: 200, style: {}, getContext: testContext });
  const fail = vi.fn(), ready = vi.fn();
  const live = createDiorama(canvas as unknown as HTMLCanvasElement, fail, ready);
  const resources = new Set<Mesh['geometry']>();
  const track = (resource: Mesh['geometry']) => {
    if (resources.has(resource)) return;
    resources.add(resource);
    resource.addEventListener('dispose', () => resources.delete(resource));
  };
  const portraits = new Set<Texture>();
  const released = vi.fn();
  const step = () => {
    expect(frames.size).toBe(1);
    const next = frames.get(id)!;
    frames.clear();
    next(16 * id);
    expect(fail).not.toHaveBeenCalled();
    return gpu.render.mock.calls.at(-1)![0];
  };
  let peakCalls = 0, peakTriangles = 0, samples = 0;
  let callsScene = '', trianglesScene = '';
  function check(scene: ReturnType<typeof resolvePetSceneState>) {
    live.update(scene, false);
    frame.dispatchEvent(new Event('click'));
    gpu.submit.mockClear();
    const world = step();
    let draws = 0, triangles = 0;
    const materials = new Map<string, Mesh['material']>();
    const { mask, rainPoncho, baseOutfit } = scene.effectiveWardrobe;
    world.traverseVisible(child => {
      if (!(child instanceof Mesh)) return;
      const map = child.material.map;
      if (child.material.name) materials.set(child.material.name, child.material);
      if (map?.userData.portrait) {
        expect(child.material.roughness).toBeGreaterThanOrEqual(.88);
        expect(child.material.roughness).toBeLessThanOrEqual(.94);
        expect(child.material.metalness).toBe(0);
      }
      if (map?.userData.portrait && !portraits.has(map)) {
        expect([map.image.width, map.image.height]).toEqual([1024, 512]);
        map.addEventListener('dispose', released);
        portraits.add(map);
      }
      draws++;
      triangles += (child.geometry.index?.count ?? child.geometry.attributes.position.count)
        * (child instanceof InstancedMesh ? child.count : 1) / 3;
      track(child.geometry);
      child.geometry.computeBoundingSphere();
      expect(Number.isFinite(child.geometry.boundingSphere!.radius)).toBe(true);
    });
    expect(portraits.size - released.mock.calls.length).toBeLessThanOrEqual(6);
    const clothing = materials.get(rainPoncho ? 'rain_poncho' : baseOutfit);
    if (scene.unclothed) expect(clothing).toBeUndefined();
    else expect(clothing).toHaveProperty('roughness', rainPoncho ? .26 : baseOutfit === 'puffer_jacket'
      ? .49 : baseOutfit === 'windbreaker' ? .58 : .76);
    if (mask !== 'none') expect(materials.get(mask)).toHaveProperty('color',
      new Color(mask === 'n95' ? '#5E9EC7' : '#7CC4EA'));
    else expect(materials.has('surgical') || materials.has('n95')).toBe(false);
    expect(world.getObjectByName('skyline')!.children.length).toBeLessThanOrEqual(3);
    const fx = world.getObjectByName('weather')!;
    expect(fx.children.length).toBeLessThanOrEqual(5);
    const pools = fx.children.filter(c => c instanceof InstancedMesh).map(m => m.count);
    const backdrop = scene.wardrobe.backdrop;
    if (backdrop === 'snowy') expect(pools).toContain(64);
    if (backdrop === 'rainy' || backdrop === 'stormy') expect(pools).toEqual([84,14,3]);
    if (backdrop === 'windy') expect(pools).toContain(12);
    expect(draws).toBeLessThanOrEqual(30);
    expect(triangles).toBeLessThanOrEqual(40000);
    expect(gpu.submit).toHaveBeenCalledTimes(draws);
    expect(Number(canvas.dataset.drawCalls)).toBe(draws);
    expect(Number(canvas.dataset.triangles)).toBe(triangles);
    const label = [scene.profile.id, backdrop, scene.landmark, scene.isNight ? 'night' : 'day'].join('/');
    if (peakCalls < draws) callsScene = label;
    if (peakTriangles < triangles) trianglesScene = label;
    peakCalls = Math.max(peakCalls, draws);
    peakTriangles = Math.max(peakTriangles, triangles);
    samples++;
    live.update(scene, true);
    expect(frames.size).toBe(0);
    live.update(scene, false);
  }
  for (const breedId of gateBreeds) for (const [, mood, weather] of gateLooks) {
    const snapshot = makeMockSnapshot(weather);
    const nowMs = snapshot.current.isDay ? DAY_MS : SLEEP_MS;
    for (const unclothed of [false, true]) for (const [landmarkOverride] of gateCities) {
      check(resolvePetSceneState({ breedId, mood, snapshot, nowMs, landmarkOverride, unclothed }));
    }
  }
  // Find the most detailed city, then stress the layers that can stack at
  // night before 23:00 (open eyes, window lights, weather and a tap reaction).
  let largest = CITY_LANDMARKS[0].id, maxCity = 0;
  for (const { id } of CITY_LANDMARKS) {
    const town = skyline(id, true);
    let total = 0;
    for (const mesh of town.children) {
      if (!(mesh instanceof Mesh)) throw Error('Expected merged city');
      total += mesh.geometry.index.count / 3;
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    if (total > maxCity) { largest = id; maxCity = total; }
    check(resolvePetSceneState({ breedId: 'cat-orange', mood: 'snowy', nowMs: SLEEP_MS,
      snapshot: makeMockSnapshot({ temp: -2, isDay: false }), landmarkOverride: id }));
  }
  const stress = [
    ['snowy', { temp: -3, isDay: false }], ['stormy', { temp: 7, isDay: false }],
    ['rainy', { temp: 1, isDay: false }], ['rainy', { temp: 8 }], ['sunny_day', { temp: 32 }],
    ['cloudy', { temp: 2, isDay: false }], ['windy', { temp: 1, isDay: false }],
    ['windy', { temp: 1, aqi: 120, isDay: false }], ['cloudy', { temp: 1, aqi: 120, isDay: false }],
    ['stormy', { temp: 1, aqi: 185, isDay: false }], ['snowy', { temp: 1, aqi: 185, isDay: false }],
    ['snowy', { temp: -3, aqi: 120, isDay: false }], ['rainy', { temp: 2, aqi: 120, isDay: false }],
    ['foggy', { temp: 12, aqi: 185 }], ['cloudy', { temp: 17 }], ['cloudy', { temp: 8 }],
    ['cloudy', { temp: 20 }], ['sunny_day', { temp: 31, aqi: 180 }],
  ] as const;
  for (const breedId of gateBreeds) for (const [mood, weather] of stress) {
    const snapshot = makeMockSnapshot(weather);
    check(resolvePetSceneState({ breedId, mood, snapshot, nowMs: DAY_MS, landmarkOverride: largest }));
  }
  console.info({ samples, largest, maxCity, peakCalls, callsScene, peakTriangles, trianglesScene });
  expect(portraits.size).toBeGreaterThanOrEqual(12);
  expect(released).toHaveBeenCalledTimes(portraits.size - 6);

  const paws = step().getObjectByName('paws')!;
  const before = paws.matrixWorld.clone();
  for (let i = 0; i < 12; i++) step();
  expect(paws.matrixWorld.equals(before)).toBe(true);
  expect(new Box3().setFromObject(paws, true).min.y).toBeCloseTo(0);
  const toy = paws.parent!.parent!;
  const pointer = (type: string, x: number) => frame.dispatchEvent(Object.assign(new Event(type),
    { isPrimary: true, button: 0, pointerId: 7, clientX: x }));
  pointer('pointerdown', 140);
  for (const direction of [-1, 1]) {
    pointer('pointermove', 140 + direction * 138);
    for (let i = 0; i < 48; i++) step();
    expect(toy.rotation.y).toBeCloseTo(bodyYaw + direction * orbitLimit, 3);
  }
  pointer('pointerup', 278);
  for (let i = 0; i < 60; i++) step();
  expect(toy.rotation.y).toBeCloseTo(bodyYaw, 4);
  expect(toy.getObjectByName('head')!.rotation.y + bodyYaw).toBeCloseTo(headYaw);
  expect(gpu.created).toHaveBeenCalledOnce();
  expect(ready).toHaveBeenCalledOnce();
  intersect!([{ isIntersecting: false }]);
  expect(frames.size).toBe(0);
  intersect!([{ isIntersecting: true }]);
  expect(frames.size).toBe(1);
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  expect(frames.size).toBe(0);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  expect(fail).toHaveBeenCalledOnce();
  live.dispose();
  expect(released).toHaveBeenCalledTimes(portraits.size);
  expect(resources.size).toBe(0);
  expect(gpu.dispose).toHaveBeenCalledOnce();
  expect(gpu.forceContextLoss).toHaveBeenCalledOnce();
});

it.each(gateBreeds)('fits the %s rig to four planted feet in both poses', id => {
  const rig = rigs[id];
  expect(rig.length / rig.waist).toBeGreaterThanOrEqual(1.4);
  expect(rig.length / rig.waist).toBeLessThanOrEqual(1.55);
  expect(rig.width / rig.waist).toBeGreaterThanOrEqual(1.2);
  expect(rig.width / rig.waist).toBeLessThanOrEqual(1.35);
  const up = fit(rig, false), down = fit(rig, true);
  expect(down.chin).toBeLessThan(up.chin * .25);
  expect(down.radius).toBeLessThan(up.radius);
  expect(down.center - down.radius).toBeLessThan(.03);
  for (const asleep of [false, true]) {
    expect(new Set(footPlacements(rig, asleep).map(p => p.x + ',' + p.z)).size).toBe(4);
  }
});


it.each(gateCities)('lights %s landmarks at night with one merged emissive material', id => {
  for (const night of [false, true]) {
    const town = skyline(id, night);
    let lights = 0;
    for (const child of town.children) {
      if (!(child instanceof Mesh)) throw Error('Expected a merged skyline');
      if (child.material.emissive.getHex() === 0xffc27f) {
        lights++;
        const positions = child.geometry.attributes.position;
        expect(positions.count).toBeGreaterThan(0);
        // Ignore the generic houses. Check the lit Pearl Tower globe and
        // Tokyo Tower's lower observation deck specifically.
        if (id === 'shanghai' || id === 'tokyo') {
          const y = id === 'shanghai' ? 1.046 : .404;
          const vertices = Array.from({ length: positions.count }, (_, i) => i);
          expect(vertices.some(i => Math.abs(positions.getY(i) - y) < .03
            && Math.abs(positions.getX(i) - 2.11) > .06
            && Math.abs(positions.getX(i) - 2.11) < .23)).toBe(true);
        }
      }
      child.geometry.dispose();
      child.material.dispose();
    }
    expect(lights).toBe(night ? 1 : 0);
  }
});
