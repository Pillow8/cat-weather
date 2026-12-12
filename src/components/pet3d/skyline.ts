import { BoxGeometry, CylinderGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { CityLandmarkId } from '../../domain/petSchedule';
import { clay, patch, Sculpt, sides, type Point } from './sculpt';

const plaster = '#E2CEB9', roof = '#9DADBA', rose = '#D69580', mint = '#A2C6BC';
const gold = '#D8AE77', ivory = '#F6E8D4', blue = '#B5C9D3';

export function skyline(id: CityLandmarkId, night: boolean) {
  const town = new Sculpt(clay());
  const glow = clay();
  glow.emissive.set('#FFC27F');
  glow.emissiveIntensity = 1.35;
  let seed = 21;
  for (const char of id ?? 'village') seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    town.add(new RoundedBoxGeometry(w,h,d,1,.032).translate(x, y + h / 2,z), color);
  }
  function cone(x: number, y: number, z: number, r: number, top: number, h: number, color: string, n = 14) {
    town.add(new CylinderGeometry(top,r,h,n).rotateY(Math.PI / n).translate(x,y + h / 2,z), color);
  }
  function light(x: number, y: number, z: number, w = .052, h = .078) {
    town.add(new BoxGeometry(w,h,.022).translate(x,y,z), night ? ivory : '#A89284', night ? glow : town.matte);
  }
  function home(x: number, z: number, h: number, color: string, w = .34) {
    block(x,0,z,w,h,.33,color);
    cone(x,h,z,w * .77,w * .45,.15,roof,4);
    for (const s of sides) light(x + s * w * .22,h - .112,z + .164);
  }
  function pavilion(x: number, z: number, levels: number) {
    block(x,0,z,.98,.12,.52,ivory);
    for (let i = 0; i < levels; i++) {
      const w = .58 - i * .103, y = .12 + i * .414;
      block(x,y,z,w * 1.42,.32,.41,rose);
      for (const s of [-1,0,1]) light(x + s * w * .43,y + .148,z + .21,.076,.162);
      // Tiled roof slopes into a thin eave that sweeps up at both ends.
      for (const sign of sides) town.add(patch(16,6,(u,v,c) => {
        const t = (u * 2 - 1) * sign;
        c.set(gold).multiplyScalar(.86 + .14 * Math.cos(u * Math.PI * 16));
        return [x + t * w * (1 - v * .41), y + .283 + .224 * v ** 2 + .101 * t ** 6,
          z + sign * .376 * (1 - v)];
      }),gold);
      block(x,y + .49,z,w * 1.34,.058,.082,gold);
      town.cord([[-w,.38,.37],[-w * .66,.292,.37],[0,.28,.37],[w * .66,.292,.37],[w,.38,.37]]
        .map(([a,b,d]): Point => [x + a,y + b,z + d]),.034,gold);
    }
    cone(x,.25 + levels * .414,z,.07,0,.177,gold);
  }
  function arch(x: number,z: number,w: number,h: number) {
    town.cord([[x-w,0,z],[x-w*.72,h*.76,z],[x,h,z],[x+w*.72,h*.76,z],[x+w,0,z]],.054,plaster);
  }
  function tower(x: number,z: number,tokyo: boolean) {
    const color = tokyo ? rose : '#AB9186';
    for (const s of sides) town.cord([[x+s*.36,.02,z],[x+s*.20,.36,z],[x+s*.088,.74,z],[x,1.24,z]],.058,color);
    arch(x,z,.29,.304);
    block(x,.36,z,.562,.093,.25,tokyo ? ivory : color);
    block(x,.78,z,.308,.106,.231,tokyo ? ivory : color);
    cone(x,.89,z,.102,.026,.42,color);
    cone(x,1.29,z,.036,.011,.208,tokyo ? ivory : color);
    light(x,.834,z+.114,.154,.043);
  }
  const x = 2.11, z = -1.014;
  switch (id) {
    case 'beijing':
      pavilion(2.035,z,2);
      home(-2.22,-.87,.48,rose);
      break;
    case 'shanghai':
      for (const s of [-1,0,1]) town.cord([[x+s*.2,0,z],[x+s*.054,.43,z],[x+s*.054,1.15,z]],.032,plaster);
      for (const [y,r] of [[.387,.203],[1.046,.156],[1.31,.066]]) {
        town.oval([x,y,z],[r,r,r],rose);
        cone(x,y-.027,z,r+.002,r+.002,.048,ivory);
        light(x,y,z+r);
      }
      cone(x,1.12,z,.045,.009,.41,rose);
      cone(1.69,0,-1.29,.218,.044,1.25,blue,4);
      block(2.444,0,-.796,.247,.65,.28,roof);
      if (night) {
        for (const y of [.17,.33,.49]) light(2.444,y,-.652,.143,.045);
        for (const s of sides) for (const [y,r] of [[.387,.203],[1.046,.156]]) {
          light(x+s*r*.59,y,z+r*.816,.045,.047);
        }
      }
      break;
    case 'guangzhou':
      town.turn([[.19,0],[.18,.18],[.092,.63],[.08,.83],[.093,1],[.148,1.25],[0,1.29]],mint)
        .translate(x,0,z);
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * i / 3;
        town.cord([[x+.19*Math.sin(a),0,z+.19*Math.cos(a)],[x+.084*Math.sin(a+1),.78,z+.084*Math.cos(a+1)],
          [x+.15*Math.sin(a+1.8),1.25,z+.15*Math.cos(a+1.8)]],.012,ivory);
      }
      cone(x,1.25,z,.035,.008,.246,roof);
      home(1.68,-1.27,.46,blue);
      block(2.38,0,-.72,.44,.218,.37,plaster);
      break;
    case 'shenzhen':
      cone(x,0,z,.236,.097,1.18,blue,4);
      cone(x,1.18,z,.097,.008,.328,roof,4);
      town.turn([[.18,0],[.196,.31],[.164,.633],[.083,.937],[.008,1.064]],mint).translate(1.677,0,-1.3);
      for (let i = 1; i <= 5; i++) light(x,.181*i,z+.158-.016*i,.085,.028);
      break;
    case 'tokyo':
      tower(x,z,true);
      if (night) {
        for (const i of [-2,-1,0,1,2]) light(x+.096*i,.404,z+.126,.058,.046);
        light(x,1.34,z+.032,.044,.085);
      }
      cone(-2.12,0,-1.32,.72,.33,.58,blue);
      cone(-2.12,.578,-1.32,.34,.17,.24,ivory);
      break;
    case 'new-york':
      for (const [i,w] of [.496,.378,.267,.15].entries()) {
        const y = [0,.31,.926,1.127][i], h = [.32,.63,.21,.153][i];
        block(x,y,z,w,h,w,plaster);
        for (const s of sides) light(x + s*w*.19,y+h*.5,z+w*.5,.03,h*.69);
      }
      cone(x,1.273,z,.05,.009,.235,roof);
      block(-2.21,0,-.93,.39,.31,.34,plaster);
      cone(-2.21,.304,-.93,.16,.068,.499,mint);
      town.oval([-2.21,.85,-.93],[.086,.107,.086],mint);
      town.cord([[-2.21,.63,-.93],[-2.38,.91,-.93],[-2.39,1.055,-.93]],.034,mint);
      light(-2.39,1.084,-.93);
      break;
    case 'paris':
      tower(x,z,false);
      home(-2.19,-.886,.597,plaster,.478);
      home(-1.757,-1.273,.75,ivory);
      break;
    case 'london':
      block(x,0,z,.349,1.068,.342,plaster);
      for (const y of [.71,1.057]) block(x,y,z,.416,.066,.408,gold);
      cone(x,1.116,z,.267,.026,.39,roof,4);
      town.oval([x,.922,z+.175],[.124,.124,.023],ivory,0,night ? glow : town.matte);
      town.cord([[x,.997,z+.202],[x,.922,z+.202],[x+.06,.91,z+.202]],.013,roof);
      arch(-2,-.815,.49,.38);
      block(-2,.389,-.815,1.169,.096,.28,blue);
      for (const s of sides) home(-2+s*.379,-.846,.71,plaster,.245);
      break;
    default: {
      const key = id ?? '';
      const historic = /xian|suzhou|chengdu|nanjing|hangzhou|taiyuan|seoul|bangkok|hanoi|lhasa/.test(key);
      const coastal = /qingdao|xiamen|sanya|haikou|dalian|ningbo|kong|macau|sydney|lisbon|singapore|jakarta|wellington|reykjavik|fuzhou/.test(key);
      const mountain = /chengdu|kunming|chongqing|lhasa|bern|urumqi|xining|guiyang|lanzhou|taipei/.test(key);
      if (mountain) for (const s of sides) {
        town.oval([-2.08+s*.22,.045,-1.32],[.51,.60+random()*.50,.34],s < 0 ? mint : blue);
      }
      if (historic) pavilion(1.99,z,2);
      else if (coastal) {
        cone(x,0,z,.192,.105,.858,ivory);
        cone(x,.582,z,.148,.132,.148,rose);
        block(x,.854,z,.268,.212,.268,plaster);
        light(x,.96,z+.136,.179,.13);
        cone(x,1.066,z,.224,0,.23,rose);
      } else {
        const h = 1.04 + random() * .268;
        home(x,z,h,random() > .5 ? plaster : blue,.395);
        cone(x,h+.138,z,.072,0,.152,roof);
      }
      for (const s of sides) {
        if (s > 0 && historic) continue;
        for (const offset of [1.64,2.41]) home(s*offset,offset > 2 ? -.66 : -1.37,.27+random()*.44,
          [rose,plaster,blue,ivory][Math.floor(random()*4)],.26+.11*random());
      }
    }
  }
  // Repeated small forms tie the two sides into the same horizon.
  for (const sign of sides) {
    for (const [a,b] of [[1.36,-1.59],[2.59,-.424],[1.561,-1.11]]) {
      const h = .22 + random() * .284;
      town.oval([sign*a,h*.47,b],[.166,h*.62,.154],random() > .46 ? mint : '#AAB69D',0,town.matte,10);
    }
    home(sign*1.253,-1.71,.39+random()*.38,plaster);
  }
  const group = town.build();
  group.name = 'skyline';
  // Reserve rear-rim clearance for animated tails across the full horizontal orbit range.
  group.position.z = -.22;
  return group;
}
