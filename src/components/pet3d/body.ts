import { Color, Group } from 'three';
import type { WardrobePlan } from '../../domain/wardrobeEngine';
import { fit, palette, type Pet3DRig } from './rig';
import { clay, cream, patch, Sculpt, seal, sides, tau, type Point } from './sculpt';

export function footPlacements(r: Pet3DRig, asleep: boolean) {
  const { spine, neck } = fit(r, asleep);
  return sides.flatMap(s => [
    { x: s * (asleep ? .40 : .445), z: asleep ? neck + .22 : spine + r.length * .58, front: true },
    { x: s * .443, z: spine - r.length * .592, front: false },
  ]);
}

function feet(r: Pet3DRig, asleep: boolean) {
  const paws = new Sculpt(clay(.92));
  const color = r.id === 'cat-siamese' ? seal : r.id === 'dog-husky' ? snow
    : ['cat-orange', 'dog-shiba', 'dog-corgi'].includes(r.id) ? cream : r.coat;
  for (const { x, z, front } of footPlacements(r, asleep)) {
    const resting = asleep && front;
    const leg = paws.turn([[0,0],[.172,0],[.222,.025],[.251,.08],[.259,.137],
      [.244,.22],[.216,.316],[.195,.417],[.166,.544],[0,.63]],color,resting ? 1.62 : 1.12,paws.matte,20);
    leg.scale(1, asleep ? (resting ? .435 : .48) : r.id === 'dog-corgi' ? .85 : 1, 1).translate(x,0,z);
  }
  return paws.build();
}

const snow = '#FFFDFA';
const tabby = '#505B69';
const calico = ['#E09B5A', '#4A433F'] as const;
const tails: Partial<Record<Pet3DRig['id'], Point[]>> = {
  'cat-british': [[0,0,0],[-.57,.02,-.14],[-.98,.29,-.26],[-1.06,.74,-.21],[-.96,.97,-.15]],
  'dog-golden': [[0,0,0],[-.55,.13,-.24],[-1.06,.44,-.25],[-1.28,.89,-.17],[-1.43,1.31,-.06]],
  'dog-poodle': [[0,0,0],[-.54,.18,-.15],[-.89,.64,-.15],[-.95,1.05,-.1]],
  'dog-shiba': [[0,0,0],[-.65,.11,-.1],[-1.08,.51,-.11],[-1.12,1,-.1],[-.81,1.28,-.06],
    [-.41,1.14,0],[-.37,.79,.04],[-.66,.72,.09],[-.79,.93,.16]],
  'dog-husky': [[0,0,0],[-.7,.18,-.1],[-1.13,.72,-.11],[-1.06,1.3,-.1],[-.58,1.6,0],[-.06,1.48,.19]],
  'dog-bichon': [[0,0,0],[-.64,.22,-.14],[-.94,.71,-.21],[-.81,1.2,-.16],[-.36,1.39,.03],[.025,1.2,.34],[.09,.78,.61]],
};
const widths: Partial<Record<Pet3DRig['id'], number>> = {
  'cat-siamese': .123, 'cat-british': .235, 'cat-ragdoll': .27, 'dog-bichon': .365,
  'dog-husky': .25, 'dog-golden': .235, 'dog-poodle': .117, 'dog-shiba': .191,
};

function tail(r: Pet3DRig, asleep: boolean) {
  const part = new Sculpt(clay(.92));
  const root = fit(r, asleep).spine - r.length * .87;
  const { id } = r;
  const corgi = id === 'dog-corgi';
  if (corgi) {
    part.oval([-.19, .082, -.22], [.29, .275, .29], cream, 0, part.matte, 18);
  } else {
    const path: Point[] = asleep
      ? [[0,0,0],[-.65,-.16,.03],[-.95,-.24,.62],[-1.09,-.24,1.41],[-.86,-.24,2.03],[-.49,-.21,2.24]]
      : tails[id] ?? [[0,0,0],[-.51,.02,-.22],[-1.04,.34,-.25],[-1.26,.86,-.14],[-1.18,1.26,-.08],[-.96,1.39,0]];
    const radius = widths[id] ?? .186;
    const tube = part.cord(path, radius, r.coat, part.matte, 48, 14);
    const { color, uv, position, normal } = tube.attributes;
    const c = new Color(), base = new Color(r.coat);
    const plume = id === 'dog-golden' || id === 'cat-ragdoll' || id === 'dog-husky';
    const point = id === 'cat-siamese' ? seal : id === 'cat-ragdoll' ? '#85655B' : snow;
    const tip = new Color(point);
    let scale = 1;
    for (let i = 0; i < color.count; i++) {
      const t = uv.getX(i);
      c.copy(base);
      if (id === 'cat-american' || id === 'cat-orange') {
        if (Math.cos(tau * t * 4) > 0) c.set(id === 'cat-american' ? tabby : '#D88B48');
      } else if (id === 'cat-calico') {
        if (t > .71 || t < .22) c.set(calico[1]);
        else if (t < .56) c.set(calico[0]);
      } else if (id === 'cat-siamese' || id === 'cat-ragdoll' || id === 'dog-husky' || id === 'dog-shiba') {
        c.lerp(tip, Math.min(1, Math.max(0, (t - (id.startsWith('dog') ? .68 : .12)) * 5)));
      }
      scale = plume ? .55 + .67*Math.sin(Math.PI*t)
        : id === 'dog-bichon' ? .79 + .072*Math.sin(tau*t*6) + .23*Math.sin(Math.PI*t)
        : id === 'dog-shiba' ? 1 - .25*t**4 : 1;
      if (asleep) scale = Math.min(scale, .244/radius);
      const d = radius * (scale - 1);
      position.setXYZ(i, position.getX(i)+normal.getX(i)*d, position.getY(i)+normal.getY(i)*d,
        position.getZ(i)+normal.getZ(i)*d);
      color.setXYZ(i, c.r, c.g, c.b);
    }
    // Retain the smooth radial normals on tightly curled tails to avoid
    // pinching or a dark crease on the inside of each curl.
    if (plume) tube.computeVertexNormals();
    const cap = id === 'dog-poodle' ? (asleep ? .25 : .325) : radius * scale;
    part.oval(path.at(-1)!, [cap, cap, cap], c.getStyle(), 0, part.matte, 18);
  }
  const wag = part.build();
  wag.position.set(-.19, asleep ? .51 : corgi ? 1.04 : .87, root);
  return wag;
}

export function sculptBody(r: Pet3DRig, asleep: boolean, w: WardrobePlan, bare: boolean) {
  const { center, radius, spine } = fit(r, asleep);
  const matte = clay(.92), parts = new Sculpt(matte);
  const [main, accent] = palette(w);
  const corgi = r.id === 'dog-corgi';
  // A superellipsoid swept along the spine. The same cross sections fit
  // the coat, piping and folds, including on the compressed sleeping loaf.
  function section(a: number, t: number, pad = 0): Point {
    const span = Math.max(0, 1 - Math.abs(t) ** 2.55) ** .42;
    return [-Math.sin(a) * (r.waist * span + pad), Math.cos(a) * (radius * span + pad), r.length * t];
  }
  const ragdoll = r.id === 'cat-ragdoll', wolf = r.id === 'dog-husky';
  const bib = new Color(wolf || ragdoll ? snow : corgi || r.id === 'dog-shiba' || r.id === 'cat-orange' ? cream : r.coat);
  const slate = new Color(tabby), orange = new Color(calico[0]), charcoal = new Color(calico[1]);
  const coverage = (distance: number) => Math.min(1, Math.max(0, .5 - distance * 10));
  const pattern = r.id === 'cat-calico' || r.id === 'cat-american';
  parts.add(patch(pattern ? 68 : 40, pattern ? 52 : 28, (u, v, c) => {
    const a = tau * u, t = Math.sin(Math.PI * (v - .5));
    const chest = Math.max(0, Math.min(1, 7 * (t - (corgi ? .38 : .6) - .27 * Math.cos(a))));
    c.set(r.coat);
    if (r.id === 'cat-calico') {
      const side = Math.sin(a);
      c.lerp(charcoal, coverage(Math.hypot(t + .43 + .12*side, .53*(Math.cos(a) - .52)) - .395));
      c.lerp(orange, coverage(Math.hypot(t - .16 - .14*side, .47*(Math.cos(a) - .22)) - .38));
    } else if (r.id === 'cat-american') {
      const swirl = Math.hypot((t + .23)*1.42, Math.cos(a)-.23);
      const bar = Math.max(.23 - t, .04 - .15 * Math.sin(20*t + 3*Math.cos(a)));
      c.lerp(slate, coverage(Math.min(swirl-.19, Math.abs(swirl-.47)-.105, .73-Math.cos(a), bar)));
    }
    c.lerp(bib, Math.max(chest, Math.min(1, Math.max(0, -5 * (Math.cos(a) + .51)))));
    c.multiplyScalar(.84 + .16 * Math.cos(a) - .23 * chest);
    const p = section(a, t);
    if (corgi && t > .35) p[0] *= 1 + .043 * Math.cos(a * 11) * chest;
    return p;
  }), r.coat);

  if ((corgi || ragdoll) && !asleep && (bare || !w.scarf || w.rainPoncho)) {
    // A scalloped bib bridging the neck and brisket.
    parts.add(patch(56,24,(u,v,c) => {
      const a = tau * u, t = Math.PI * (v - .5);
      const span = Math.cos(t) * (1 + (ragdoll ? .075 : .034) * Math.cos(9 * a));
      c.copy(bib).multiplyScalar(.73 + .12 * Math.cos(a) - .23 * Math.sin(t));
      return [(ragdoll ? .965 : .739) * Math.sin(a) * span,.087 + .583 * Math.sin(t),1.095 + .555 * Math.cos(a) * span];
    }),cream);
  }
  const scarf = new Group();
  if (!bare) {
    const rain = w.rainPoncho, puff = !rain && w.baseOutfit === 'puffer_jacket';
    const shell = !rain && w.baseOutfit === 'windbreaker';
    const knit = !rain && !puff && !shell;
    const light = w.dressingLevel <= 2 && !rain;
    const sweep = rain ? 1.91 : light ? 1.53 : 1.76;
    const rear = rain ? -.95 : light ? -.69 : -.85;
    const coat = (u: number, v: number) => {
      const a = (u * 2 - 1) * sweep;
      const t = rear + (.57 - rear) * v + .088 * a ** 2 * (.5 - v);
      const quilt = puff ? .089 * Math.sin(v * Math.PI * 4) ** 2 : 0;
      const rib = knit ? .009 * Math.cos(u * tau * 18) : 0;
      return section(a, t, .071 + quilt + rib);
    };
    const finish = clay(rain ? .26 : puff ? .49 : shell ? .58 : .76);
    finish.name = rain ? 'rain_poncho' : w.baseOutfit;
    parts.add(patch(knit ? 72 : 36, puff ? 32 : 16, (u, v, c) => {
      c.set(main).multiplyScalar((.82 + .18 * Math.sin(Math.PI * u)) * (1 - .25 * v ** 4));
      if (knit) c.multiplyScalar(.955 + .045 * Math.cos(u * tau * 18));
      if (puff) c.multiplyScalar(.89 + .11 * Math.sin(v * Math.PI * 4) ** 2);
      return coat(u, v);
    }), main, finish);
    const edge = (fn: (t: number) => Point, color: string, width: number) =>
      parts.cord(Array.from({ length: 33 }, (_, i) => fn(i / 32)), width, color, finish, 32, 8);
    for (const end of [0, 1]) {
      const hem = edge(t => coat(t, end), accent, knit || (shell && end === 1) ? .063 : .043);
      if (knit) {
        const { color, uv } = hem.attributes;
        const yarn = new Color(accent);
        for (let i = 0; i < color.count; i++) {
          const rib = .9 + .1 * Math.cos(uv.getX(i) * tau * 16);
          color.setXYZ(i, yarn.r * rib, yarn.g * rib, yarn.b * rib);
        }
      }
      edge(t => coat(end, t), accent, .029);
    }
    if (rain) {
      // Fold the hood over the withers, open toward the chest.
      const fold = (t: number) => section((t - .5) * 3.08, .29 - .32 * Math.sin(t * Math.PI), .085);
      edge(fold, main, .14);
      for (const t of [0, 1]) parts.oval(fold(t), [.14,.14,.14], main, 0, finish);
      edge(t => section((t - .5) * 3.08, .256 - .32 * Math.sin(t * Math.PI), .19), accent, .028);
    }
    if (w.scarf && !rain) {
      const wrap = Array.from({ length: 25 }, (_, i): Point => {
        const a = tau * i / 24 + Math.PI;
        return [.845 * Math.sin(a), (asleep ? .02 : .104) - .137 * Math.cos(a), .91 + .5 * Math.cos(a)];
      });
      parts.cord(wrap, .126, accent, finish, 32);
      const end = new Sculpt(finish);
      end.cord([[0,0,0],[-.18,-.12,.013],[-.39,-.225,.025],[-.51,-.224,-.04]], .094, accent);
      end.oval([-.51,-.224,-.04], [.093,.093,.093], main);
      scarf.add(end.build());
      scarf.position.set(-.80, asleep ? -.02 : .068, 1);
    }
  }
  const shoulders = parts.build();
  shoulders.position.set(0, center, spine);
  shoulders.add(scarf);
  const paws = feet(r, asleep), wag = tail(r, asleep);
  paws.name = 'paws';
  const body = new Group();
  body.add(paws, shoulders, wag);
  return { body, shoulders, scarf, wag };
}
