import { SRGBColorSpace, type CanvasTexture } from 'three';
import type { Pet3DRig } from './rig';
import { painted, sides, tau } from './sculpt';

// One cache per renderer. Wardrobe, lid and pose updates never repaint a coat.
export class Portraits {
  private maps = new Map<Pet3DRig['id'], CanvasTexture>();
  get(rig: Pet3DRig) {
    let map = this.maps.get(rig.id);
    // Map iteration follows insertion order. Move hits to the most recent end.
    this.maps.delete(rig.id);
    if (!map) {
      map = paintPortrait(rig);
      map.userData.portrait = true;
      if (this.maps.size >= 6) {
        const oldest = this.maps.keys().next().value!;
        this.maps.get(oldest)!.dispose();
        this.maps.delete(oldest);
      }
    }
    this.maps.set(rig.id, map);
    return map;
  }
  dispose() {
    this.maps.forEach(map => map.dispose());
    this.maps.clear();
  }
}

function paintPortrait({ id, coat }: Pet3DRig) {
  const map = painted(1024, 512, c => {
    c.translate(512, 256);
    c.fillStyle = coat;
    c.fillRect(-512, -256, 1024, 512);
    const ginger = id === 'cat-orange', corgi = id === 'dog-corgi';
    if (id === 'cat-siamese') {
      const point = c.createRadialGradient(0, 31, 0, 0, 31, 48);
      point.addColorStop(0, '#AD8070');
      point.addColorStop(.54, '#C49983C0');
      point.addColorStop(1, '#D8B89A00');
      c.fillStyle = point;
      c.fillRect(-50, -20, 100, 102);
    }
    const tabby = id === 'cat-american';
    if (id === 'cat-ragdoll') {
      c.fillStyle = '#A18578';
      c.fill(new Path2D('M-300 -256 H300 V-56 C222 80 101 117 63 31 Q0 -122 -63 31 C-101 117 -222 80 -300 -56Z'));
      c.fillStyle = '#FFFDFA';
      c.fill(new Path2D('M-154 70 C-42 90 -40 -53 0 -56 C40 -53 42 90 154 70 Q0 210 -154 70Z'));
    }
    if (id === 'cat-calico') {
      c.fillStyle = '#E09B5A';
      c.fill(new Path2D('M-364 -229 C-280 -281 -73 -263 -33 -170 C11 -91 -55 -32 -105 -27 C-172 -19 -145 73 -258 25 Q-382 8 -364 -229Z'));
      c.fillStyle = '#4A433F';
      c.fill(new Path2D('M53 -209 C-39 -107 53 -23 114 -23 C193 -23 149 75 245 63 Q365 44 320 -180 Q221 -272 53 -209Z'));
    }
    if (id === 'dog-shiba' || id === 'dog-husky') {
      const wolf = id === 'dog-husky';
      c.fillStyle = wolf ? '#FFFEFA' : '#FFF2D8';
      c.fill(new Path2D('M-315 -20 C-188 -4 -181 74 -90 47 Q-64 43 -36 21 Q0 -7 36 21 Q64 43 90 47 C181 74 188 -4 315 -20 V256 H-315Z'));
      if (wolf) {
        c.fill(new Path2D('M-114 60 C-163 -26 -104 -103 -66 -94 C-40 -89 -46 -49 -29 -51 C-8 -54 -43 -174 0 -180 C43 -174 8 -54 29 -51 C46 -49 40 -89 66 -94 C104 -103 163 -26 114 60 Q0 149 -114 60Z'));
      } else for (const s of sides) {
        c.beginPath();
        c.ellipse(65*s, -37, 19, 12, s*.12, 0, tau);
        c.fill();
      }
    }
    if (id === 'dog-golden' || id === 'dog-poodle') {
      c.fillStyle = id === 'dog-golden' ? '#FBD698' : '#DB9D68';
      c.beginPath();
      c.ellipse(0, 46, id === 'dog-golden' ? 73 : 57, 48, 0, 0, tau);
      c.fill();
    }
    if (ginger || corgi || tabby) {
      c.fillStyle = tabby ? '#F7F6F1' : '#FFF3DC';
      c.fill(new Path2D('M-256 85 Q-145 108 -75 70 C-36 54 -35 19 0 18 C35 19 36 54 75 70 Q145 108 256 85 V256 H-256Z'));
      if (corgi) c.fill(new Path2D('M-33 45 C-2 -2 -16 -38 -19 -94 Q-19 -170 0 -222 Q19 -170 19 -94 C16 -38 2 -2 33 45Z'));
      if (ginger || tabby) {
        c.fillStyle = tabby ? '#515D6B' : '#CB7C40';
        if (tabby) for (const s of sides) {
          c.save();
          c.scale(s, 1);
          c.fill(new Path2D('M280 -73 Q158 -58 110 8 Q166 -17 187 -6 C144 4 137 70 220 58 C135 39 212 -11 270 6Z'));
          c.restore();
        }
        for (const x of [-43, 0, 43]) {
          c.save();
          c.translate(x, x ? -80 : -65);
          c.rotate(x * .004);
          c.fill(new Path2D('M-14 -91 Q0 -130 14 -91 Q12 0 0 0 Q-12 0 -14 -91'));
          c.restore();
        }
      }
    }
    for (const side of sides) {
      c.save();
      const puff = id === 'dog-bichon';
      c.translate(side * (puff ? 83 : 99), puff ? 41 : 49);
      c.scale(1, .58);
      const blush = c.createRadialGradient(0, 0, 10, 0, 0, 28);
      blush.addColorStop(0, puff ? '#FFAAB1' : '#FF978B');
      blush.addColorStop(.67, puff ? '#FF9EA9AA' : '#FFA18ED6');
      blush.addColorStop(1, '#FFAC9400');
      c.fillStyle = blush;
      c.beginPath();
      c.arc(0, 0, 29, 0, tau);
      c.fill();
      c.restore();
    }
  });
  map.colorSpace = SRGBColorSpace;
  return map;
}
