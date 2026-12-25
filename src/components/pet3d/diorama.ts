import {
  ACESFilmicToneMapping, DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, OrthographicCamera,
  Scene, WebGLRenderer, type Material, type Texture, type Object3D,
} from 'three';
import { isGateBreed } from '../../domain/gateBreeds';
import type { PetSceneState } from '../../domain/petSceneState';
import { buildPet3DPosterKey, savePet3DPoster } from '../../storage/pet3dPoster';
import { sculptBody } from './body';
import { effects } from './effects';
import { sculptHead } from './face';
import { accessories, parasol } from './headwear';
import { bodyYaw, headYaw, pitch, orbitLimit, fit, palette, rigs } from './rig';
import { contactShadow, island } from './island';
import { skyline } from './skyline';
import { Portraits } from './textures';

// Portraits outlive individual groups and are released with the renderer.
function release(root: Object3D) {
  const materials = new Set<Material & { map?: Texture; alphaMap?: Texture }>();
  root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    if (child instanceof InstancedMesh) child.dispose();
    child.geometry.dispose();
    materials.add(child.material);
  });
  for (const m of materials) {
    if (!m.map?.userData.portrait) m.map?.dispose();
    m.alphaMap?.dispose();
    m.dispose();
  }
  root.removeFromParent();
}

export function createDiorama(canvas: HTMLCanvasElement, fail: () => void, onReady: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const world = new Scene(), toy = new Group();
  let ready = false;
  let shaderFailed = false;
  if (renderer.debug) {
    renderer.debug.onShaderError = () => {
      shaderFailed = true;
      stopAfterFailure();
    };
  }
  let resize = true;
  const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { resize = true; });
  resizeObserver?.observe(canvas);
  const camera = new OrthographicCamera(-3.5, 3.5, 2.5, -2.5, .1, 40);
  const targetY = 1.425;
  camera.position.set(0, targetY + Math.tan(pitch) * 12, 12);
  camera.lookAt(0, targetY, 0);
  const key = new DirectionalLight('#FFF9F3', 2.08);
  key.position.set(-3, 5, 4);
  const sky = new HemisphereLight('#FFF9F3', '#E2E4F6', 1.54);
  const rim = new DirectionalLight('#FFF5ED', 1.15);
  rim.position.set(3, 3, -3);
  world.add(toy, key, sky, rim);
  toy.position.x = -.115;
  const portraits = new Portraits();
  let face: ReturnType<typeof sculptHead>;
  let body: ReturnType<typeof sculptBody>;
  let headwear: Group | undefined, umbrella: Group | undefined;
  let fx: ReturnType<typeof effects>;
  let town: Group, ground: Group;
  let faceKey = '', bodyKey = '', propKey = '', skyKey = '', cityKey = '', posterKey = '', capturedPosterKey = '';
  let neckY = 0, hideEyes = false, windy = false, storm = false, daylight = 0;
  let asleep = false, paused = true, visible = true, stopped = false;
  let frame = 0, previous = 0, time = 0, tap = -10;
  let angle = 0, speed = 0, target = 0;
  const frameEl = canvas.parentElement!;
  let pointer: number | null = null, startX = 0, startAngle = 0, moved = false;
  const events = new AbortController();
  const options = { signal: events.signal };
  function stopAfterFailure() {
    stopped = true;
    schedule();
    fail();
  }
  canvas.addEventListener('webglcontextlost', stopAfterFailure, options);
  frameEl.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    startX = e.clientX;
    startAngle = target = angle;
    speed = 0;
    moved = false;
    frameEl.setPointerCapture(pointer);
  }, options);
  frameEl.addEventListener('pointermove', e => {
    if (pointer !== e.pointerId) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    target = Math.min(1, Math.max(-1, startAngle + dx / (frameEl.clientWidth * .29)));
  }, options);
  function end(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    pointer = null;
    target = 0;
  }
  frameEl.addEventListener('pointerup', end, options);
  frameEl.addEventListener('pointercancel', end, options);
  frameEl.addEventListener('lostpointercapture', end, options);
  frameEl.addEventListener('click', e => {
    if (!moved || e.detail === 0) tap = time;
    moved = false;
  }, options);

  function update(scene: PetSceneState, pause: boolean) {
    const { id } = scene.profile;
    if (!isGateBreed(id)) throw new Error('Missing breed rig');
    const rig = rigs[id];
    const w = scene.effectiveWardrobe;
    asleep = scene.isSleeping;
    const bare = scene.unclothed;
    if (faceKey !== id) {
      if (face) release(face.head);
      headwear = undefined;
      face = sculptHead(rig, portraits);
      face.head.name = 'head';
      toy.add(face.head);
      faceKey = id;
      propKey = '';
    }
    const nextProps = [id, bare, w.headwear, w.eyewear, w.mask, palette(w)].join();
    if (propKey !== nextProps) {
      if (headwear) release(headwear);
      headwear = bare ? undefined : accessories(rig, w);
      if (headwear) face.head.add(headwear);
      propKey = nextProps;
    }
    const nextBody = [id, asleep, bare, w.baseOutfit, w.rainPoncho, w.scarf, w.handheld, palette(w)].join();
    if (bodyKey !== nextBody) {
      if (body) release(body.body);
      if (umbrella) release(umbrella);
      umbrella = bare || w.handheld !== 'umbrella' ? undefined : parasol(w, rig, asleep);
      if (umbrella) world.add(umbrella);
      body = sculptBody(rig, asleep, w, bare);
      body.body.add(contactShadow(rig, asleep));
      toy.add(body.body);
      bodyKey = nextBody;
    }
    const night = scene.isNight;
    const nextCity = [scene.landmark, night].join();
    if (cityKey !== nextCity) {
      if (town) release(town);
      town = skyline(scene.landmark, night);
      world.add(town);
      cityKey = nextCity;
    }
    const nextSky = [w.backdrop, night, asleep].join();
    if (skyKey !== nextSky) {
      if (fx) release(fx.group);
      if (ground) release(ground);
      ground = island(scene);
      fx = effects(scene);
      world.add(fx.group, ground);
      windy = w.backdrop === 'windy';
      storm = w.backdrop === 'stormy';
      const cool = ['rainy', 'stormy', 'snowy'].includes(w.backdrop);
      rim.color.set(night ? '#AFC7FF' : cool ? '#E0F2FF' : '#FFF5ED');
      sky.color.set(night ? '#B8C7FF' : cool ? '#EAF3FF' : '#F7FAFF');
      daylight = night ? 1.16 : 2.08;
      renderer.toneMappingExposure = night ? .68 : .94;
      skyKey = nextSky;
    }
    const pose = fit(rig, asleep);
    neckY = pose.chin + rig.height;
    face.head.position.set(0, neckY, pose.neck);
    face.muzzle.visible = !scene.hideMouth;
    hideEyes = scene.hideEyes;
    posterKey = buildPet3DPosterKey(scene);
    paused = pause;
    schedule();
  }

  function draw(now: number) {
    frame = 0;
    if (resize) {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      resize = false;
    }
    const dt = previous ? Math.min(.04, (now - previous) / 1000) : 0;
    time += dt;
    previous = now;
    speed += ((target - angle) * 211 - 24 * speed) * dt;
    angle = Math.max(-1, Math.min(1, angle + speed * dt));
    if (!target && Math.abs(angle) + Math.abs(speed) < .001) angle = speed = 0;
    toy.rotation.y = bodyYaw + angle * orbitLimit;
    const age = time - tap;
    const pulse = age < .84 ? Math.sin(age * 12) * (1 - age / .84) ** 2 : 0;
    const breath = Math.sin(time * (asleep ? 1.59 : 2.33));
    const gust = windy ? Math.sin(time * 3) * (.65 + .35 * Math.sin(time * 1.7)) : 0;
    body.shoulders.scale.y = 1 + .016 * breath + .024 * pulse;
    face.head.position.y = neckY + (asleep ? .006 : .019) * breath + (asleep ? .017 : .08) * pulse;
    face.head.rotation.set((asleep ? -.064 : -.211) + .011 * breath - pulse * .077,
      headYaw - bodyYaw, (asleep ? -.025 : .024) + .016 * Math.sin(time * 1.51) + pulse * .12, 'YXZ');
    face.sway(gust);
    body.wag.rotation.z = (Math.sin(time * 2.36) * .12 + pulse * .21 + gust * .14) * (asleep ? .076 : 1);
    body.scarf.rotation.z = .15 * gust + .038 * breath;
    key.intensity = daylight + (storm ? .79 * Math.exp(-(((time % 8.1 - 4) / .092) ** 2)) : 0);
    const blink = Math.min(1, Math.abs((time % 4.39) - 3.27) / .108, Math.abs((time % 9.81) - 2.14) / .1);
    face.pupils.visible = !hideEyes && !asleep && blink > .24;
    face.pupils.scale.y = blink;
    face.closed.visible = !hideEyes && !face.pupils.visible;
    fx.animate(time, age);
    renderer.render(world, camera);
    if (shaderFailed || stopped) return;
    if (posterKey && capturedPosterKey !== posterKey && !target && Math.abs(angle) < .01) {
      capturedPosterKey = posterKey;
      savePet3DPoster(posterKey, canvas);
    }
    if (!ready) {
      ready = true;
      onReady();
    }
    if (import.meta.env.DEV && (canvas.dataset.drawCalls !== String(renderer.info.render.calls)
      || canvas.dataset.triangles !== String(renderer.info.render.triangles))) {
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
    }
  }

  function tick(now: number) {
    try {
      draw(now);
      schedule();
    } catch (error) {
      if (import.meta.env.DEV) console.error(error);
      stopAfterFailure();
    }
  }

  function schedule() {
    if (stopped || paused || !visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  if (!resizeObserver) window.addEventListener('resize', () => { resize = true; }, options);
  document.addEventListener('visibilitychange', schedule, options);
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer?.observe(canvas);
  return {
    update,
    dispose() {
      stopped = true;
      schedule();
      events.abort();
      observer?.disconnect();
      resizeObserver?.disconnect();
      portraits.dispose();
      release(world);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
