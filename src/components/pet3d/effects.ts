import {
  Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, Shape, ExtrudeGeometry,
  Color, DoubleSide, InstancedBufferAttribute, RingGeometry, SphereGeometry, type BufferGeometry,
} from 'three';
import type { PetSceneState } from '../../domain/petSceneState';
import { painted, patch, tau } from './sculpt';

function softDisc(color: string, opacity: number) {
  const alphaMap = painted(128, 128, c => {
    const falloff = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    falloff.addColorStop(0, 'white');
    falloff.addColorStop(.44, '#999');
    falloff.addColorStop(1, 'black');
    c.fillStyle = falloff;
    c.fillRect(0, 0, 128, 128);
  });
  return new Mesh(new PlaneGeometry(), new MeshBasicMaterial({
    color, alphaMap, transparent: true, opacity, depthWrite: false, toneMapped: false,
  }));
}

function relief(shape: Shape) {
  return new ExtrudeGeometry(shape, { depth: .08, bevelThickness: .055, bevelSize: .04,
    bevelSegments: 2, curveSegments: 6 });
}

function glyph(kind: 'heart' | 'sleep' | 'star' | 'leaf') {
  const shape = new Shape();
  if (kind === 'heart') {
    shape.moveTo(0, -.56);
    shape.bezierCurveTo(-1.24, .27, -.39, .84, 0, .38);
    shape.bezierCurveTo(.39, .84, 1.24, .27, 0, -.56);
  } else if (kind === 'sleep') {
    shape.moveTo(-.44, .56);
    for (const [x, y] of [[.44, .56], [.44, .41], [-.209, -.41], [.44, -.41],
      [.44, -.56], [-.44, -.56], [-.44, -.41], [.209, .41], [-.44, .41]]) shape.lineTo(x, y);
  } else if (kind === 'leaf') {
    shape.moveTo(-.63, 0);
    shape.quadraticCurveTo(0, .58, .63, 0);
    shape.quadraticCurveTo(0, -.58, -.63, 0);
  } else {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = tau * i / n, r = i % 2 ? .157 : .55;
      shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  shape.closePath();
  return relief(shape);
}

function particles(count: number, geometry: BufferGeometry, color: string) {
  const fade = new InstancedBufferAttribute(new Float32Array(count).fill(1), 1);
  geometry.setAttribute('fade', fade);
  const material = new MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float fade; varying float alpha;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n alpha = fade;');
    shader.fragmentShader = 'varying float alpha;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= alpha;');
  };
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  return mesh;
}

function ribbons() {
  const geometry = patch(44,7,() => [0,0,0]);
  const mesh = new Mesh(geometry,new MeshBasicMaterial({
    color: '#FAFFFF', transparent: true, opacity: .71, side: DoubleSide, depthWrite: false,
  }));
  mesh.material.forceSinglePass = true;
  mesh.frustumCulled = false;
  // Four strips sharing one buffer. Move the original vertices only.
  const pos = geometry.attributes.position;
  geometry.setIndex(Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 44 }, (_, j) => {
      const k = i * 90 + j;
      return [k,k+1,k+45,k+1,k+46,k+45];
    })).flat(2));
  function animate(time: number) {
    for (let i = 0; i < 4; i++) for (let j = 0; j <= 44; j++) {
      const t = j / 44, phase = (time * .225 + i * .27) % 1;
      const x = (phase - .5) * 8.6 + (t - .5) * 2.93;
      const wave = time * 2.25 + t * 5 + i;
      const y = .69 + i * .72 + .245 * Math.sin(wave) + .105 * Math.sin(2 * wave);
      const z = (i === 0 ? 2.19 : -1.28) + .24 * Math.cos(wave);
      const w = .029 * Math.sin(t * Math.PI) * Math.max(0, Math.min(1, (3.15 - Math.abs(x)) * 3));
      const index = i * 90 + j;
      pos.setXYZ(index,x,y-w,z);
      pos.setXYZ(index+45,x,y+w,z+.52*w);
    }
    pos.needsUpdate = true;
  }
  return { mesh, animate };
}

export function effects(scene: PetSceneState) {
  const group = new Group();
  group.name = 'weather';
  const dummy = new Object3D();
  const { isSleeping, isNight, wardrobe: { backdrop } } = scene;
  const rain = backdrop === 'rainy' || backdrop === 'stormy';
  const wind = backdrop === 'windy', snow = backdrop === 'snowy', fog = backdrop === 'foggy';
  const stars = isNight && !rain && !snow && !wind && !fog;
  const sunny = backdrop === 'sunny_day' && !isNight;
  if (stars) {
    const glow = softDisc('#FFCE87', .29);
    glow.position.set(2.11,2.81,-1.35);
    glow.scale.setScalar(1.65);
    const crescent = new Shape();
    crescent.moveTo(-.04,.327);
    crescent.bezierCurveTo(-.45,.23,-.347,-.48,.227,-.226);
    crescent.bezierCurveTo(-.044,-.21,-.19,.096,-.04,.327);
    const moon = new Mesh(relief(crescent),new MeshBasicMaterial({ color: '#FFE2A6', toneMapped: false }));
    moon.position.copy(glow.position);
    moon.rotation.x = -.23;
    group.add(glow,moon);
  }
  const weather = rain ? particles(84,new SphereGeometry(1,6,4),isNight ? '#BCD9F2' : '#6593AF')
    : snow ? particles(64,new SphereGeometry(1,7,5),'#FFFFFF')
    : wind ? particles(12,glyph('leaf'),'#FFFFFF')
    : fog ? particles(8,new SphereGeometry(1,10,6),isNight ? '#B8C4D4' : '#F4F1EC')
    : stars || sunny ? particles(19,stars ? glyph('star') : new SphereGeometry(1,6,4),stars ? '#FFDFAB' : '#F2BB58') : null;
  const ripples = rain ? particles(14,new RingGeometry(.80,1,24).rotateX(-Math.PI/2),'#F1FFFF') : null;
  const trails = wind ? ribbons() : null;
  if (weather) group.add(weather);
  if (trails) group.add(trails.mesh);
  if (ripples) group.add(ripples);
  const reaction = particles(3,glyph(isSleeping ? 'sleep' : 'heart'),isSleeping ? '#FFE6AF' : '#E98A89');
  group.add(reaction);
  const layers = Array.from({ length: weather?.count ?? 0 }, (_, i) => {
    const impact = ripples && i < ripples.count;
    const a = tau * i / 14;
    const z = impact ? 1.77 * Math.sin(a) : ((i * .38197) % 1 - .5) * 5.28;
    const depth = (z + 2.64) / 5.28;
    const x = impact ? Math.cos(a) * 2.37 : ((i * .75488) % 1 - .5) * 5.79;
    if (wind) weather!.setColorAt(i,new Color(['#A6B692','#D9AF79','#82A89F'][i % 3]));
    if (snow && depth < .55) weather!.setColorAt(i,new Color('#ACC9DE'));
    return { x,z,depth,impact,phase: i * .56984 % 1 };
  });
  function place(mesh: InstancedMesh, i: number, opacity: number) {
    dummy.updateMatrix();
    mesh.setMatrixAt(i,dummy.matrix);
    mesh.geometry.attributes.fade.setX(i,opacity);
  }
  function flush(mesh: InstancedMesh) {
    mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.fade.needsUpdate = true;
  }
  function animate(time: number, tapAge: number) {
    trails?.animate(time);
    if (weather) {
      for (const [i,layer] of layers.entries()) {
        const { x,z,depth,impact,phase } = layer;
        const f = (phase + time * (rain ? .97 + .48 * depth : wind ? .18 + depth * .116 : .079 + depth * .136)) % 1;
        const fade = Math.min(1, 10*f, 12*(1-f));
        dummy.rotation.set(0,0,0);
        let opacity = fade;
        if (impact && ripples) {
          // f wraps at impact. The corresponding ring starts at that exact XZ.
          dummy.position.set(x,.016,z);
          dummy.scale.setScalar(.027+.213*f);
          place(ripples,i,.94*(1-f)**1.36);
        }
        if (rain) {
          const h = 4.2*(1-f);
          dummy.position.set(x+h*.185,h,z);
          dummy.rotation.z = -.183;
          const w = .009 + depth*.008;
          dummy.scale.set(w,.069+.092*depth,w);
          opacity *= .26+.37*depth;
        } else if (snow) {
          dummy.position.set(x+(.083+.15*depth)*Math.sin(f*tau+i),4.06*(1-f),z);
          dummy.scale.setScalar(.023+.039*depth);
          opacity *= .41+.55*depth;
        } else if (wind) {
          dummy.position.set((f-.5)*6.24,.65+i*1.76%2.7+.314*Math.sin(f*8+i),z);
          dummy.rotation.set(.45*Math.sin(time+i),f*9,i+time*2);
          dummy.scale.setScalar(.129+depth*.093);
          opacity *= .84;
        } else if (fog) {
          const drift = ((phase + time * (.028 + .018 * depth)) % 1) - .5;
          dummy.position.set(drift * 6.8, .72 + (i % 4) * .56 + .09 * Math.sin(time * .7 + i), z * .75 - .4);
          dummy.scale.set(.95 + .55 * depth, .21 + .09 * depth, .18);
          opacity = (.22 + .1 * Math.sin(time * .6 + i)) * Math.min(1, 4 * (.5 - Math.abs(drift)));
        } else {
          dummy.position.set(x,.798+i*1.87%2.65+Math.sin(time+i)*.102,stars ? -1.98 : z);
          dummy.scale.setScalar(stars ? .079 + .027*Math.sin(time*2+i) : .032);
          opacity = .62+.35*Math.sin(i+2*time);
        }
        // Keep bright foreground particles from blinking across the eyes.
        if (z > 1.42) {
          const focus = Math.hypot((dummy.position.x - .51) / 1.07, (dummy.position.y - (isSleeping ? 1.21 : 2.04)) / .58);
          opacity *= Math.max(.14, Math.min(1, focus - .21));
        }
        place(weather,i,opacity);
      }
      flush(weather);
      if (ripples) flush(ripples);
    }
    reaction.visible = isSleeping || tapAge < 1.22;
    if (reaction.visible) {
      for (let i = 0; i < 3; i++) {
        const f = isSleeping ? (time * .32 + i / 3) % 1 : Math.max(0, Math.min(1, tapAge - i * .108));
        const size = isSleeping ? (.129 + f * .158) * (tapAge < 1 ? 1.32 : 1) : .257;
        const side = isSleeping || i === 1 ? -1 : 1;
        dummy.position.set(side * (1.19 + f * .81 + .069 * Math.sin(8 * f + i)),
          2.43 + f * 1.35 + (isSleeping ? 0 : .15 * i), 1.65);
        dummy.rotation.set(0, .363 * Math.sin(7 * f), -.24 + .19 * Math.sin(i + time));
        dummy.scale.setScalar(size);
        place(reaction,i,Math.min(1, f * 7, (1 - f) * 6));
      }
      flush(reaction);
    }
  }
  return { group, animate };
}
