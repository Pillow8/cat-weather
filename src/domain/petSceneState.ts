import { resolveAtmosphereTheme } from './atmosphereTheme';
import { getPetBreed, type PetBreedId } from './petCatalog';
import { isPetSleepingTime, resolveCityLandmark, type CityLandmarkId } from './petSchedule';
import type { CatMood, CityLocation, WeatherSnapshot } from './types';
import { resolveWardrobePlan, type WardrobePlan } from './wardrobeEngine';

export interface PetSceneInput {
  breedId: PetBreedId;
  mood: CatMood;
  snapshot: WeatherSnapshot | null;
  location?: CityLocation | null;
  nowMs: number;
  unclothed?: boolean;
  landmarkOverride?: CityLandmarkId;
}

export function resolvePetSceneState({
  breedId, mood, snapshot, location, nowMs, landmarkOverride, unclothed = false,
}: PetSceneInput) {
  const profile = getPetBreed(breedId);
  const wardrobe = resolveWardrobePlan(snapshot, mood);
  const isSleeping = isPetSleepingTime(snapshot, nowMs);
  const isNight = resolveAtmosphereTheme(snapshot, mood, nowMs).polarity === 'night';
  const landmark = landmarkOverride === undefined ? resolveCityLandmark(location) : landmarkOverride;
  const effectiveWardrobe: WardrobePlan = { ...wardrobe };
  if (unclothed) {
    Object.assign(effectiveWardrobe, {
      scarf: false, rainPoncho: false, eyewear: 'none', headwear: 'none',
      handheld: 'none', mask: 'none', outfitTags: [],
    });
  } else if (isSleeping || wardrobe.mask !== 'none') {
    effectiveWardrobe.eyewear = 'none';
    if (isSleeping && wardrobe.handheld === 'paper_fan') effectiveWardrobe.handheld = 'none';
    effectiveWardrobe.outfitTags = wardrobe.outfitTags
      .map(tag => tag === '遮阳帽·墨镜' ? '遮阳帽' : tag)
      .filter(tag => !isSleeping || tag !== '小折扇');
  }
  const hideMouth = effectiveWardrobe.mask !== 'none';
  const hideEyes = effectiveWardrobe.eyewear === 'sunglasses';
  const ariaLabel = `${profile.name}${isSleeping ? '（正在睡觉）' : ''}，${unclothed ? '无衣裸宠' : '当前穿着' + effectiveWardrobe.outfitTags.join('、')}`;
  return { unclothed, profile, wardrobe, effectiveWardrobe, isSleeping, isNight, landmark, hideMouth, hideEyes, ariaLabel };
}

export type PetSceneState = ReturnType<typeof resolvePetSceneState>;
