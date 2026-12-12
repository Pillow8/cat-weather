import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import type { PetSceneState } from '../../domain/petSceneState';
import { clay, painted, Sculpt } from './sculpt';
import { footPlacements } from './body';
import type { Pet3DRig } from './rig';

export function island({ wardrobe: { backdrop }, isNight }: PetSceneState) {
  const wet = backdrop === 'rainy' || backdrop === 'stormy';
  const snow = backdrop === 'snowy';
  const base = new Sculpt(clay());
  const top = wet ? clay(.23) : base.matte;
  const surface = snow ? '#F6FCFF' : wet ? '#AEC4CA' : isNight ? '#B7B8C8' : '#F2DDC1';
  const stone = snow ? '#B6CDDC' : wet ? '#96A9B2' : isNight ? '#8589A1' : '#D4AF92';
  base.turn([[0,-.332],[2.68,-.332],[2.81,-.311],[2.89,-.24],[2.91,-.14],[2.89,-.09],[0,-.09]],
    stone, .78, base.matte, 72);
  base.turn([[2.82,-.195],[2.93,-.162],[2.97,-.107],[2.96,-.061],[2.914,-.018],[2.83,0],[0,0]],
    surface, .78, top, 72);
  // Low drifts and pebbles at the waterline.
  for (const [x,z,s] of [[-2.47,.5,.23],[-2.22,.72,.11],[2.55,-.32,.145],[2.36,-.17,.09],[-1.68,1.49,.085]]) {
    base.oval([x,0,z], [s,s * .54,s * .71], snow ? '#FFFFFF' : wet ? '#99B4BB' : '#E2C5A1', 0, base.matte, 10);
  }
  return base.build();
}

export function contactShadow(rig: Pet3DRig, asleep: boolean) {
  // Store the broad occlusion and four smaller contact patches in one decal.
  const map = painted(256, 256, c => {
    c.translate(128, 128);
    c.scale(256 / 4.6, 256 / 4.6);
    function shade(x: number, z: number, w: number, d: number, opacity: number) {
      c.save();
      c.translate(x,z);
      c.scale(w,d);
      const gradient = c.createRadialGradient(0,0,.15,0,0,1);
      gradient.addColorStop(0, 'rgba(53,35,40,' + opacity + ')');
      gradient.addColorStop(.56, 'rgba(53,35,40,' + opacity * .64 + ')');
      gradient.addColorStop(1, 'rgba(53,35,40,0)');
      c.fillStyle = gradient;
      c.fillRect(-1,-1,2,2);
      c.restore();
    }
    shade(0,-.13,1.46,2.05,asleep ? .56 : .39);
    shade(.01,1,1.21,1,.19);
    for (const { x,z } of footPlacements(rig, asleep)) shade(x,z,.405,.51,.65);
  });
  const shadow = new Mesh(new PlaneGeometry(4.6,4.6), new MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .005;
  shadow.renderOrder = -1;
  return shadow;
}
