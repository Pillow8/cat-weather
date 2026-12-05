import { getPetBreed, type CatBreedId, type DogBreedId, type PetBreedId } from '../../domain/petCatalog';
import {
  isNightBackdropTime,
  isPetSleepingTime,
  resolveCityLandmark,
  type CityLandmarkId,
} from '../../domain/petSchedule';
import type { CatMood, CityLocation, WeatherSnapshot } from '../../domain/types';
import { resolveWardrobePlan } from '../../domain/wardrobeEngine';
import { CatBreedBody, CatBreedHead } from './CatBreedsSvg';
import { DogBreedBody, DogBreedHead } from './DogBreedsSvg';
import { PetAccessoryLayer, PetTorsoOutfitLayer } from './PetOutfitLayer';
import { SceneBackdrop, SceneForeground } from './SceneBackdrop';

interface PetStageProps {
  breedId: PetBreedId;
  mood: CatMood;
  snapshot: WeatherSnapshot | null;
  location?: CityLocation | null;
  /** Optional overrides for deterministic previews/tests. */
  nowMs?: number;
  landmarkOverride?: CityLandmarkId;
  className?: string;
  showOutfitSummary?: boolean;
}

export function PetStage({
  breedId,
  mood,
  snapshot,
  location = null,
  nowMs,
  landmarkOverride,
  className = 'pet-stage-svg',
  showOutfitSummary = true,
}: PetStageProps) {
  const profile = getPetBreed(breedId);
  const wardrobe = resolveWardrobePlan(snapshot, mood);
  const currentMs = nowMs ?? Date.now();
  const isSleeping = isPetSleepingTime(snapshot, currentMs);
  const isNight = isNightBackdropTime(snapshot, currentMs) || wardrobe.backdrop === 'sunny_night' || isSleeping;
  const landmark = landmarkOverride !== undefined ? landmarkOverride : resolveCityLandmark(location);

  const effectiveWardrobe = isSleeping
    ? {
        ...wardrobe,
        eyewear: 'none' as const,
        handheld: wardrobe.handheld === 'paper_fan' ? ('none' as const) : wardrobe.handheld,
        outfitTags: wardrobe.outfitTags
          .map((tag) => (tag === '遮阳帽·墨镜' ? '遮阳帽' : tag))
          .filter((tag) => tag !== '小折扇'),
      }
    : wardrobe;

  const hideMouth = effectiveWardrobe.mask !== 'none';
  const hideEyes = effectiveWardrobe.eyewear === 'sunglasses' && !isSleeping;

  const ariaLabel = `${profile.name}${isSleeping ? '（正在睡觉）' : ''}，当前穿着${effectiveWardrobe.outfitTags.join('、')}`;

  return (
    <div className="pet-stage-wrap">
      <svg
        className={className}
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
      >
        {/* Layer 0: Weather-customized background + minimalist iconic city landmark */}
        <SceneBackdrop
          backdrop={wardrobe.backdrop}
          isNight={isNight}
          landmark={landmark}
          hasRainPoncho={wardrobe.rainPoncho}
        />

        {/* Layers 1-3: Character Rig + Garments + Accessories */}
        <g className={mood === 'windy' && !isSleeping ? 'cat-wind-sway' : 'cat-breathe'} style={{ transformOrigin: '140px 168px' }}>
          {/* Layer 1: Breed Body & Tail */}
          {profile.species === 'cat' ? (
            <CatBreedBody breed={profile.id as CatBreedId} mood={mood} />
          ) : (
            <DogBreedBody breed={profile.id as DogBreedId} mood={mood} />
          )}

          {/* Layer 3A: Fitted Torso Outfit + Scarf / Rain Poncho */}
          <PetTorsoOutfitLayer rig={profile.rig} wardrobe={wardrobe} mood={mood} />

          {/* Layer 2: Breed Head, Ears, Coat Markings & Cute Expression */}
          {profile.species === 'cat' ? (
            <CatBreedHead
              breed={profile.id as CatBreedId}
              mood={mood}
              isSleeping={isSleeping}
              hideMouth={hideMouth}
              hideEyes={hideEyes}
            />
          ) : (
            <DogBreedHead
              breed={profile.id as DogBreedId}
              mood={mood}
              isSleeping={isSleeping}
              hideMouth={hideMouth}
              hideEyes={hideEyes}
            />
          )}

          {/* Layer 3B: Headwear, Eyewear, Mask & Handheld Props */}
          <PetAccessoryLayer rig={profile.rig} wardrobe={effectiveWardrobe} />
        </g>

        {/* Layer 4: Foreground Weather Atmosphere + Sleep Zzz */}
        <SceneForeground backdrop={wardrobe.backdrop} isNight={isNight} isSleeping={isSleeping} />
      </svg>

      {showOutfitSummary && (
        <div className="pet-outfit-bar" aria-label="当前宠物与穿搭">
          <span className="pet-outfit-bar__breed">{profile.name}</span>
          {effectiveWardrobe.outfitTags.map((tag) => (
            <span key={tag} className="pet-outfit-bar__tag">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Compact head-only avatar rendered from the exact same breed vector geometry,
 * used inside the top-bar PetPicker so every breed is recognizable at a glance.
 */
export function PetAvatar({ breedId, size = 44 }: { breedId: PetBreedId; size?: number }) {
  const profile = getPetBreed(breedId);
  return (
    <svg
      width={size}
      height={size}
      viewBox="96 56 88 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {profile.species === 'cat' ? (
        <CatBreedHead breed={profile.id as CatBreedId} mood="cloudy" />
      ) : (
        <DogBreedHead breed={profile.id as DogBreedId} mood="cloudy" />
      )}
    </svg>
  );
}
