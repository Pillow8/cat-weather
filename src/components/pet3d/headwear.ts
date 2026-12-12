import type { WardrobePlan } from '../../domain/wardrobeEngine';
import { eyeX, eyeY, surface } from './face';
import { palette, type Pet3DRig } from './rig';
import { clay, patch, Sculpt, sides, tau, type Point } from './sculpt';

export function accessories(r: Pet3DRig, w: WardrobePlan) {
  const matte = clay(), props = new Sculpt(matte);
  const [main, accent] = palette(w);
  let cap;
  if (w.headwear === 'beanie' || w.headwear === 'sun_hat') {
    const straw = w.headwear === 'sun_hat';
    const top = r.height + (r.id === 'dog-bichon' ? .13 : r.id === 'dog-poodle' ? .245 : 0) - .085;
    const hat = new Sculpt(matte);
    if (straw) {
      hat.turn([[0,0],[.61,0],[.625,.026],[.605,.063],[.43,.08],[.386,.31],[.35,.345],[0,.35]], '#EAC997', .93);
      hat.turn([[.44,.08],[.447,.114],[.428,.179],[.414,.18]], main, .93);
    } else {
      hat.turn([[0,0],[.508,0],[.508,.19],[.46,.326],[.35,.43],[.2,.51],[0,.54]], main);
      hat.turn([[.46,-.035],[.536,-.025],[.563,.01],[.563,.135],[.539,.174],[.46,.18]], accent);
      for (let i = 0; i < 28; i++) {
        const a = i * tau / 28;
        hat.oval([.557 * Math.cos(a), .07, .557 * Math.sin(a)], [.02,.085,.02], accent, 0, matte, 6);
      }
      hat.oval([0,.604,0], [.155,.154,.155], accent);
    }
    cap = hat.build();
    cap.position.set(-.045, top, .07);
    cap.rotation.z = .085;
  }
  if (w.mask !== 'none') {
    const respirator = w.mask === 'n95';
    const fabric = clay(.72);
    fabric.name = w.mask;
    fabric.color.set(respirator ? '#5E9EC7' : '#7CC4EA');
    const trim = respirator ? '#E0F0FC' : '#FFFFFF';
    const contour = (u: number, v: number): Point => {
      const t = u*2 - 1, k = 1 - Math.abs(t);
      const x = t * r.width * (respirator ? .474 : .494) * (1 - .062*(2*v-1)**4);
      const h = respirator ? .245 + .33*k : .347 + .093*(1 - t*t);
      const y = -.362 + (v - .5)*h + (respirator ? .035*k : .03*(1 - t*t));
      const fold = respirator ? k*(.083 + .128*Math.sin(v*Math.PI))
        : (1 - t*t)*(.071*Math.sin(v*Math.PI) + .012*Math.sin(v*3*tau));
      return [x, y, surface(r, x, y) + .054 + fold];
    };
    props.add(patch(28, 18, (u, v, c) => {
      c.multiplyScalar(respirator ? .88 + .12*v : .91 + .09*Math.cos(v*3*tau));
      return contour(u, v);
    }), '#fff', fabric);
    const seam = (fn: (t: number) => Point, width: number, tint: string) =>
      props.cord(Array.from({ length: 17 }, (_, i) => fn(i/16)), width, tint, matte, 16);
    for (const v of [0, 1]) seam(t => contour(t,v), v ? .023 : .014, trim);
    if (respirator) seam(t => contour(.5,t), .014, '#ACD5EE');
    else for (const v of [1/3, 2/3]) seam(t => contour(.04+.92*t,v), .009, '#BCE8FC');
    for (const s of sides) {
      const edge = (s+1)/2;
      seam(t => contour(edge,t), .014, trim);
      const loop = (ratio: number, y: number): Point => {
        const x = s * r.width * ratio;
        return [x, y, surface(r,x,y) + (r.id === 'dog-bichon' ? .126 : .032)];
      };
      props.cord([contour(edge,1), loop(.68,-.14), loop(.82,-.12), loop(.73,-.34), contour(edge,0)],
        .016, '#E0EDF5');
    }
  } else if (w.eyewear === 'sunglasses') {
    const front = r.depth + .051;
    const glass = clay(.21), tortoise = '#694538';
    for (const s of sides) {
      const x = s * eyeX(r);
      props.oval([x,eyeY,front], [.346,.256,.046], tortoise, s * .095);
      props.oval([x,eyeY,front+.025], [.312,.222,.05], '#493E3B', s * .095, glass, 22);
      props.cord([[x + s * .31,0,front],[s * .94,.02,.7],[s * 1.08,.032,.22]], .026, tortoise);
      props.cord([[x - .195,.02,front+.07],[x - .16,.063,front+.07],[x - .107,.09,front+.07]], .014, '#CDB5A2');
    }
    props.cord([[-.26,-.012,front],[0,.02,front+.04],[.26,-.012,front]], .026, tortoise);
  }
  const group = props.build();
  if (cap) group.add(cap);
  return group;
}

// A little paper parasol planted on the near rim with breed/sleep clearance.
export function parasol(w: WardrobePlan, r?: Pet3DRig, asleep = false) {
  const [main, accent] = palette(w);
  const p = new Sculpt(clay(.46));
  p.cord([[0,0,0],[0,1.56,0]], .028, accent);
  for (let i = 0; i < 10; i++) {
    const color = i % 2 ? main : '#F7EAD2';
    p.add(patch(5, 6, (u, v, c) => {
      const a = tau * (i + u) / 10, radius = .55 * (1 - v * v);
      c.set(color);
      return [radius * Math.sin(a), 1.18 + .34 * v + .045 * Math.sin(Math.PI * u) * (1 - v), radius * Math.cos(a)];
    }), color);
  }
  p.oval([0,1.55,0], [.046,.065,.046], accent);
  const umbrella = p.build();
  const extraX = Math.max(0, (r?.width ?? 1.18) - 1.18) * .45 + (asleep ? .14 : 0);
  umbrella.position.set(2.26 + extraX, 0, .74);
  umbrella.rotation.z = -.26;
  return umbrella;
}
