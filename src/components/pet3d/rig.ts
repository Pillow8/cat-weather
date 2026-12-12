import type { GateBreed } from '../../domain/gateBreeds';
import type { WardrobePlan } from '../../domain/wardrobeEngine';

// All dimensions are half extents. The local spine points along +Z.
export const rigs = {
  'cat-orange': { id: 'cat-orange', width: 1.22, height: .89, depth: .92,
    waist: .96, length: 1.39, chest: .74, coat: '#F2AC62' },
  'cat-british': { id: 'cat-british', width: 1.33, height: .94, depth: .97,
    waist: 1, length: 1.4, chest: .8, coat: '#9AA7B4' },
  'cat-ragdoll': { id: 'cat-ragdoll', width: 1.22, height: .93, depth: .93,
    waist: .96, length: 1.45, chest: .76, coat: '#FAF5EE' },
  'cat-american': { id: 'cat-american', width: 1.19, height: .89, depth: .92,
    waist: .94, length: 1.39, chest: .74, coat: '#CCD1D6' },
  'cat-calico': { id: 'cat-calico', width: 1.21, height: .9, depth: .91,
    waist: .94, length: 1.39, chest: .73, coat: '#FBF4EA' },
  'cat-siamese': { id: 'cat-siamese', width: 1.15, height: .88, depth: .89,
    waist: .89, length: 1.34, chest: .73, coat: '#F5ECE0' },
  'dog-shiba': { id: 'dog-shiba', width: 1.21, height: .9, depth: .94,
    waist: .93, length: 1.39, chest: .75, coat: '#DC9652' },
  'dog-corgi': { id: 'dog-corgi', width: 1.19, height: .85, depth: .9,
    waist: .97, length: 1.50, chest: .65, coat: '#E89B54' },
  'dog-golden': { id: 'dog-golden', width: 1.19, height: .91, depth: .96,
    waist: .98, length: 1.5, chest: .8, coat: '#E4B86E' },
  'dog-poodle': { id: 'dog-poodle', width: 1.09, height: .91, depth: .92,
    waist: .9, length: 1.33, chest: .75, coat: '#BA7B4A' },
  'dog-husky': { id: 'dog-husky', width: 1.2, height: .92, depth: .94,
    waist: .96, length: 1.44, chest: .78, coat: '#5C6673' },
  'dog-bichon': { id: 'dog-bichon', width: 1.32, height: 1.18, depth: 1.04,
    waist: 1, length: 1.52, chest: .76, coat: '#FFFDF8' },
} as const satisfies { [K in GateBreed]: { id: K; width: number; height: number; depth: number;
  waist: number; length: number; chest: number; coat: string } };

export type Pet3DRig = typeof rigs[GateBreed];
export const radians = Math.PI / 180;
export const bodyYaw = 29 * radians;
export const headYaw = 10 * radians;
export const orbitLimit = 14 * radians;
export const pitch = 14 * radians;

export function fit(r: Pet3DRig, asleep: boolean) {
  const belly = asleep ? .026 : r.id === 'dog-corgi' ? .175 : .235;
  const radius = r.chest * (asleep ? .75 : 1);
  return {
    radius, center: belly + radius, spine: -.26,
    chin: asleep ? .19 : r.id === 'dog-corgi' ? .927 : r.id === 'dog-bichon' ? .87 : 1.036,
    neck: r.length * (asleep ? .84 : .78),
  };
}

const swatches = {
  snow: ['#829EB4', '#F1DFC6'],
  rain: ['#E8C67C', '#AD7249'],
  wind: ['#87A599', '#F1E5CC'],
  mild: ['#C48E84', '#FFE1BC'],
  warm: ['#7DA9A9', '#F6D59F'],
} as const;

export function palette(w: WardrobePlan) {
  if (w.rainPoncho) return swatches.rain;
  switch (w.baseOutfit) {
    case 'puffer_jacket': return swatches.snow;
    case 'windbreaker': return swatches.wind;
    case 'short_tee':
    case 'summer_tank': return swatches.warm;
    default: return swatches.mild;
  }
}
