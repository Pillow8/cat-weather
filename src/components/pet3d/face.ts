import { Color, Group, Mesh } from 'three';
import type { Pet3DRig } from './rig';
import { Sculpt, clay, ink, patch, seal, sides, tau, type Point } from './sculpt';
import type { Portraits } from './textures';

function section(r: Pet3DRig, h: number) {
  const british = r.id === 'cat-british';
  const span = Math.max(0, 1 - h * h) ** (british ? .36 : .45);
  return { x: r.width * span * (1 - (british ? .175 : .085) * h), z: r.depth * span };
}

// Keep facial details, the mask and the portrait on the same curved surface.
export function surface(r: Pet3DRig, x: number, y: number) {
  const cross = section(r, y / r.height);
  const muzzle = r.id === 'dog-golden' ? .102 * Math.exp(-((x / .42) ** 2 + ((y + .25) / .24) ** 2)) : 0;
  return cross.z * Math.sqrt(Math.max(0, 1 - (x / cross.x) ** 2)) + muzzle;
}

export const eyeY = -.055;
export const eyeX = (r: Pet3DRig) => (r.id === 'dog-bichon' ? .418 : .39) * r.width;

function crown(r: Pet3DRig, portraits: Portraits) {
  const fluffy = r.id === 'dog-bichon', teddy = r.id === 'dog-poodle';
  const face = new Sculpt(clay(.92, portraits.get(r)));
  // One continuous silhouette. Broad, shallow lobes overlap around the
  // perimeter and fade before reaching the eyes, nose and mask.
  const geometry = patch(fluffy || teddy ? 80 : 56, fluffy || teddy ? 48 : 32, (u, v, c) => {
    const a = tau * (u - .5), h = Math.sin(Math.PI * (v - .5));
    const span = section(r, h);
    const x = span.x * Math.sin(a), y = r.height * h;
    const z = r.id === 'dog-golden' && Math.cos(a) > 0 && Math.abs(h) < 1
      ? surface(r, x, y) : span.z * Math.cos(a);
    let rad = 1;
    c.multiplyScalar(.75 + .25 * Math.min(1, (h + 1) * 2.2));
    if (fluffy || teddy) {
      const angle = Math.atan2(Math.abs(x) / r.width, h);
      const edge = Math.max(0, 1 - (z / r.depth) ** 2);
      const curls = .022 * Math.cos(angle * 12) + .006 * Math.cos(angle * 18);
      if (fluffy) {
        const cheeks = Math.exp(-(((angle - 1.81) / .45) ** 2));
        const cap = Math.max(0, h);
        const puff = .035 + .088 * cheeks + .095 * cap;
        rad += edge ** 2 * (puff + curls * (1 - .38 * Math.max(0, -h)));
        c.r *= 1 - .12 * edge * (1 - cap);
        c.g *= 1 - .052 * edge;
        c.b *= 1.07;
      } else {
        rad += Math.max(0, h) ** 1.7 * (.27 + curls * 1.4 + .047 * Math.cos(a * 6) * (1 - h));
      }
    }
    return [x * rad, y * rad, z * rad];
  });
  face.add(geometry, '#fff');
  if (fluffy) {
    const p = geometry.attributes.position, bent = p.clone();
    for (let i = 0; i < p.count; i++) {
      const weight = Math.max(0, Math.abs(p.getX(i)) - .98);
      bent.setY(i, p.getY(i) + .19 * weight * Math.sign(p.getX(i)));
    }
    geometry.morphAttributes.position = [bent];
  }
  return face.build();
}

function ears(r: Pet3DRig) {
  const parts = new Sculpt(clay(.91));
  const { id } = r;
  const corgi = id === 'dog-corgi', dark = id === 'cat-siamese', british = id === 'cat-british';
  const wolf = id === 'dog-husky', shiba = id === 'dog-shiba';
  const inside = new Color(dark ? '#B9887F' : wolf ? '#F2D6C9' : '#F4AD9B');
  for (const s of sides) {
    if (id === 'dog-golden' || id === 'dog-poodle') {
      const teddy = id === 'dog-poodle';
      // Fold at the temple, then flare into a broad round hanging lobe.
      parts.add(patch(28, 22, (u, v, c) => {
        const a = tau * u, h = Math.sin(Math.PI * (v - .5));
        const curl = teddy ? .065 * Math.cos(12 * h) * Math.cos(a * 4) : 0;
        const span = (1 - h*h) ** .42 * (1 - .22*h + curl);
        c.set(teddy ? '#A36640' : '#CA904D').multiplyScalar(.92 + .08*h);
        return [s * (1.045 - .121*h) + (teddy ? .41 : .38)*span*Math.sin(a),
          (teddy ? .665 : .73)*h + .006, .265 + .14*h + .39*span*Math.cos(a)];
      }), r.coat);
      continue;
    }
    const rim = new Color(dark ? seal : id === 'cat-ragdoll' ? '#917369'
      : id === 'cat-calico' ? (s < 0 ? '#E09B5A' : '#4A433F') : r.coat);
    const height = corgi ? 1.46 : british ? .976 : wolf ? 1.43 : shiba ? 1.25 : 1.17;
    const width = corgi ? .56 : british ? .34 : wolf || shiba ? .53 : .455;
    parts.add(patch(28, 20, (u, v, color) => {
      const a = tau * (u - .5), front = Math.cos(a);
      v = Math.sin(v * Math.PI / 2);
      const radius = (1 - v) ** (british ? .27 : wolf || shiba ? .57 : .4) * (1 - (corgi || british || wolf || shiba ? .048 : .31) * v)
        * Math.sqrt(1 - Math.max(0, 1 - v * 4.2) ** 2);
      const x = s * ((british ? .81 : .72) + (corgi ? .422 : .173) * v) + width * radius * Math.sin(a);
      const hollow = Math.min(1, Math.max(0, (front - .57) * 3.5))
        * Math.max(0, Math.min(1, (v - .23) * 11, (.88 - v) * 12));
      color.copy(rim).lerp(inside, Math.min(1, hollow * 2)).multiplyScalar(1 - hollow * .19);
      return [x, v * height, -.045 + (shiba ? .33 : .135) * v + radius * (.355 * front - hollow * .154)];
    }), r.coat);
  }
  const group = parts.build();
  group.position.y = .14;
  return group;
}

const eyeColors: Partial<Record<Pet3DRig['id'], string>> = {
  'cat-ragdoll': '#2D4A6B', 'cat-siamese': '#2A3F59', 'cat-british': '#633C20',
  'dog-husky': '#477BA3', 'dog-bichon': '#160F13', 'dog-golden': '#39201A',
};

export function sculptHead(r: Pet3DRig, portraits: Portraits) {
  const head = crown(r, portraits);
  const fluffy = r.id === 'dog-bichon';
  const pinnae = fluffy ? new Group() : ears(r);
  const matte = clay(.92), gloss = clay(fluffy ? .19 : .29);
  const eyes = new Sculpt(gloss), lids = new Sculpt(matte), mouth = new Sculpt(matte);
  const siam = r.id === 'cat-siamese', dog = r.id.startsWith('dog');
  const size = (fluffy ? .095 : .08) * r.width;
  const z = surface(r, eyeX(r), eyeY) + (fluffy ? .032 : .018);
  for (const s of sides) {
    const x = s * eyeX(r);
    eyes.oval([x, 0, z], [size, size * (fluffy ? 1.085 : 1), size * .79], eyeColors[r.id] ?? '#382326', 0, gloss, 18);
    const glint = .20 * size;
    eyes.oval([x - .26*size, .35*size, z + size * .705], [glint, glint, .012], '#fff', 0, matte, 8);
    const lid = (dx: number, dy: number): Point =>
      [x + dx, eyeY + dy, surface(r, x + dx, eyeY + dy) + (fluffy ? .036 : .015)];
    lids.cord([lid(-.125, .013), lid(0, -.045), lid(.125, .013)], .022, ink);
    const lip = (dx: number, y: number): Point => [s * dx, y, surface(r, dx, y) + .023];
    const drop = fluffy ? .121 : dog ? .034 : 0;
    mouth.cord([lip(0, -.18 - drop), lip(.024, -.23 - drop), lip(.093, -.249 - drop),
      lip(fluffy ? .168 : .147, -.196 - drop)], fluffy ? .021 : .017, ink);
  }
  const nose = fluffy ? .143 : dog ? .106 : .062;
  const noseY = fluffy ? -.196 : -.155;
  const pigment = fluffy ? '#191115' : r.id === 'dog-poodle' ? '#40231C' : dog || siam ? ink : '#884D42';
  mouth.oval([0, noseY, surface(r, 0, noseY) + .023], [nose, nose * .72, nose * .68], pigment, 0, gloss, 18);
  const pupils = eyes.build(), closed = lids.build(), muzzle = mouth.build();
  pupils.position.y = eyeY;
  head.add(pinnae, pupils, closed, muzzle);
  const cloud = head.children[0];
  function sway(gust: number) {
    if (cloud instanceof Mesh && cloud.morphTargetInfluences) {
      cloud.morphTargetInfluences[0] = gust;
    } else pinnae.rotation.z = -.057 * gust;
  }
  return { head, pupils, closed, muzzle, sway };
}
