export type PetSpecies = 'cat' | 'dog';

export type CatBreedId =
  | 'cat-orange'
  | 'cat-british'
  | 'cat-ragdoll'
  | 'cat-american'
  | 'cat-calico'
  | 'cat-siamese';

export type DogBreedId =
  | 'dog-shiba'
  | 'dog-corgi'
  | 'dog-golden'
  | 'dog-poodle'
  | 'dog-husky'
  | 'dog-bichon';

export type PetBreedId = CatBreedId | DogBreedId;

/**
 * Shared vector rigging anchors in the 280x200 stage coordinate space.
 * Every outfit, headwear, mask, and handheld prop aligns to these coordinates
 * so all 12 breeds wear clothes accurately without per-breed duplication.
 */
export interface PetRigAnchors {
  /** Horizontal center of the character. */
  cx: number;
  /** Y position of the neckline / collar center. */
  neckY: number;
  /** Width of the torso at chest level for fitting garments cleanly. */
  torsoWidth: number;
  /** Y position where torso meets the ground line. */
  groundY: number;
  /** Y center of the eyes (used for sunglasses placement). */
  eyeY: number;
  /** Horizontal spacing from cx to each eye center. */
  eyeOffsetX: number;
  /** Y center of the nose/muzzle (used for mask placement). */
  muzzleY: number;
  /** Mask width tailored to muzzle shape (cats narrower, dogs slightly broader). */
  maskWidth: number;
  /** Y position of the crown of the head (used for hats/beanies). */
  hatY: number;
  /** Hat horizontal scale factor to fit wide vs slender skulls. */
  hatScale: number;
  /** Anchor for handheld umbrella / paper fan. */
  handX: number;
  handY: number;
}

export interface PetBreedProfile {
  id: PetBreedId;
  species: PetSpecies;
  name: string;
  shortName: string;
  /** Concise visual trait summary grounded in CFA / FCI breed standards. */
  traitSummary: string;
  rig: PetRigAnchors;
}

export const DEFAULT_PET_BREED: PetBreedId = 'cat-orange';

export const PET_BREEDS: readonly PetBreedProfile[] = [
  // ---- 6 Major Domestic Cat Categories (CFA-grounded silhouettes & coat patterns) ----
  {
    id: 'cat-orange',
    species: 'cat',
    name: '大橘猫',
    shortName: '大橘',
    traitSummary: '圆润饱满大脸、额头经典 M 虎斑纹与环纹粗尾',
    rig: {
      cx: 140, neckY: 117, torsoWidth: 70, groundY: 168,
      eyeY: 96, eyeOffsetX: 10, muzzleY: 106, maskWidth: 25,
      hatY: 77, hatScale: 1.0, handX: 171, handY: 146,
    },
  },
  {
    id: 'cat-british',
    species: 'cat',
    name: '英短蓝猫',
    shortName: '英短',
    traitSummary: '宽圆发腮包子脸、小圆耳、低饱和蓝灰与圆钝短尾',
    rig: {
      cx: 140, neckY: 117, torsoWidth: 78, groundY: 168,
      eyeY: 97, eyeOffsetX: 11, muzzleY: 107, maskWidth: 27,
      hatY: 78, hatScale: 1.06, handX: 175, handY: 147,
    },
  },
  {
    id: 'cat-ragdoll',
    species: 'cat',
    name: '布偶猫',
    shortName: '布偶',
    traitSummary: '标志性倒 V 重点色面具、灰蓝大眼、蓬松围脖与羽尾',
    rig: {
      cx: 140, neckY: 117, torsoWidth: 74, groundY: 168,
      eyeY: 96, eyeOffsetX: 10, muzzleY: 106, maskWidth: 25,
      hatY: 77, hatScale: 1.0, handX: 173, handY: 146,
    },
  },
  {
    id: 'cat-american',
    species: 'cat',
    name: '美短虎斑',
    shortName: '美短',
    traitSummary: '银灰底色、额头 M 纹与经典脸颊螺旋虎斑条纹',
    rig: {
      cx: 140, neckY: 117, torsoWidth: 68, groundY: 168,
      eyeY: 96, eyeOffsetX: 10, muzzleY: 106, maskWidth: 25,
      hatY: 77, hatScale: 0.98, handX: 170, handY: 146,
    },
  },
  {
    id: 'cat-calico',
    species: 'cat',
    name: '三花猫',
    shortName: '三花',
    traitSummary: '暖米白底配不对称暖橘与炭墨大块花斑',
    rig: {
      cx: 140, neckY: 117, torsoWidth: 68, groundY: 168,
      eyeY: 96, eyeOffsetX: 10, muzzleY: 106, maskWidth: 25,
      hatY: 77, hatScale: 0.98, handX: 170, handY: 146,
    },
  },
  {
    id: 'cat-siamese',
    species: 'cat',
    name: '暹罗猫',
    shortName: '暹罗',
    traitSummary: '纤细楔形尖脸、大尖立耳、炭褐重点色面罩与细长尾',
    rig: {
      cx: 140, neckY: 118, torsoWidth: 56, groundY: 168,
      eyeY: 97, eyeOffsetX: 9, muzzleY: 107, maskWidth: 22,
      hatY: 79, hatScale: 0.88, handX: 166, handY: 146,
    },
  },

  // ---- 6 Major Companion Dog Categories (FCI / AKC-grounded silhouettes & coat markings) ----
  {
    id: 'dog-shiba',
    species: 'dog',
    name: '柴犬',
    shortName: '柴犬',
    traitSummary: '三角小立耳、标志性白豆眉、赤棕白颊与卷卷菊花尾',
    rig: {
      cx: 140, neckY: 118, torsoWidth: 70, groundY: 168,
      eyeY: 94, eyeOffsetX: 10, muzzleY: 106, maskWidth: 27,
      hatY: 76, hatScale: 0.98, handX: 172, handY: 146,
    },
  },
  {
    id: 'dog-corgi',
    species: 'dog',
    name: '柯基',
    shortName: '柯基',
    traitSummary: '超大狐狸立耳、通天白鼻线、短腿长身与圆毛球尾',
    rig: {
      cx: 140, neckY: 122, torsoWidth: 78, groundY: 168,
      eyeY: 98, eyeOffsetX: 10, muzzleY: 110, maskWidth: 27,
      hatY: 80, hatScale: 0.92, handX: 176, handY: 149,
    },
  },
  {
    id: 'dog-golden',
    species: 'dog',
    name: '金毛',
    shortName: '金毛',
    traitSummary: '宽阔微笑口吻、柔和垂耳、暖金毛色与飘逸羽毛长尾',
    rig: {
      cx: 140, neckY: 118, torsoWidth: 74, groundY: 168,
      eyeY: 93, eyeOffsetX: 10, muzzleY: 106, maskWidth: 29,
      hatY: 75, hatScale: 1.02, handX: 174, handY: 146,
    },
  },
  {
    id: 'dog-poodle',
    species: 'dog',
    name: '泰迪贵宾',
    shortName: '泰迪',
    traitSummary: '焦糖暖棕云朵卷毛顶、毛绒大垂耳与小圆球尾',
    rig: {
      cx: 140, neckY: 119, torsoWidth: 64, groundY: 168,
      eyeY: 96, eyeOffsetX: 9, muzzleY: 107, maskWidth: 25,
      hatY: 74, hatScale: 0.98, handX: 169, handY: 147,
    },
  },
  {
    id: 'dog-husky',
    species: 'dog',
    name: '哈士奇',
    shortName: '哈士奇',
    traitSummary: '高挺尖狼耳、炭灰三火面具、浅蓝杏仁眼与蓬松镰刀尾',
    rig: {
      cx: 140, neckY: 118, torsoWidth: 70, groundY: 168,
      eyeY: 94, eyeOffsetX: 10, muzzleY: 106, maskWidth: 27,
      hatY: 76, hatScale: 0.96, handX: 172, handY: 146,
    },
  },
  {
    id: 'dog-bichon',
    species: 'dog',
    name: '比熊',
    shortName: '比熊',
    traitSummary: '纯白棉花糖大圆蓬头、黑豆三点五官与卷翘羽尾',
    rig: {
      cx: 140, neckY: 119, torsoWidth: 68, groundY: 168,
      eyeY: 95, eyeOffsetX: 10, muzzleY: 106, maskWidth: 25,
      hatY: 71, hatScale: 1.04, handX: 171, handY: 147,
    },
  },
] as const;

export const CAT_BREEDS = PET_BREEDS.filter((b) => b.species === 'cat');
export const DOG_BREEDS = PET_BREEDS.filter((b) => b.species === 'dog');

const BREED_MAP = new Map<string, PetBreedProfile>(PET_BREEDS.map((b) => [b.id, b]));

export function isValidPetBreed(id: unknown): id is PetBreedId {
  return typeof id === 'string' && BREED_MAP.has(id);
}

export function getPetBreed(id: PetBreedId | string | null | undefined): PetBreedProfile {
  if (typeof id === 'string') {
    const found = BREED_MAP.get(id);
    if (found) return found;
  }
  return PET_BREEDS[0];
}
