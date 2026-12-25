import { Component, lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { isGateBreed } from '../../domain/gateBreeds';
import { resolvePetSceneState, type PetSceneInput } from '../../domain/petSceneState';
import { getPetBreed, type CatBreedId, type DogBreedId, type PetBreedId } from '../../domain/petCatalog';
import { buildPet3DPosterKey, loadPet3DPoster } from '../../storage/pet3dPoster';
import { CatBreedBody, CatBreedHead } from './CatBreedsSvg';
import { DogBreedBody, DogBreedHead } from './DogBreedsSvg';
import { PetAccessoryLayer, PetTorsoOutfitLayer } from './PetOutfitLayer';
import { SceneBackdrop, SceneForeground } from './SceneBackdrop';

const PetStage3D = lazy(() => import('../pet3d/PetStage3D'));

class StageBoundary extends Component<{ fallback: ReactNode; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)');
const skipMotion = () => true;
const prefersReducedMotion = () => reducedMotion()?.matches ?? true;
const noSubscription = () => () => {};
function subscribeMotion(notify: () => void) {
  const query = reducedMotion();
  if (!query) return () => {};
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

interface PetStageProps extends Omit<PetSceneInput, 'nowMs'> {
  nowMs?: number;
  enable3D?: boolean;
  /** Render a clean sky + shimmer placeholder without mounting WebGL or flashing 2D SVG (used during >24h loading). */
  loadingPlaceholder?: boolean;
  paused?: boolean;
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
  unclothed = false,
  className = 'pet-stage-svg',
  showOutfitSummary = true,
  enable3D = false,
  loadingPlaceholder = false,
  paused = false,
}: PetStageProps) {
  const [reacting, setReacting] = useState(false);
  useEffect(() => {
    if (!reacting) return;
    const timeout = window.setTimeout(() => setReacting(false), 900);
    return () => window.clearTimeout(timeout);
  }, [reacting]);

  const eligible = enable3D && isGateBreed(breedId);
  const reduce = useSyncExternalStore(
    eligible ? subscribeMotion : noSubscription,
    eligible ? prefersReducedMotion : skipMotion,
    skipMotion,
  );
  const scene = resolvePetSceneState({ breedId, mood, snapshot, location, nowMs: nowMs ?? Date.now(), unclothed, landmarkOverride });
  const { profile, wardrobe, effectiveWardrobe, isSleeping, isNight, landmark, hideMouth, hideEyes, ariaLabel } = scene;

  const svg = (
    <>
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
        <g className={reacting ? 'pet-bounce' : undefined}>
          <g className={mood === 'windy' && !isSleeping ? 'cat-wind-sway' : 'cat-breathe'} style={{ transformOrigin: '140px 168px' }}>
            {/* Layer 1: Breed Body & Tail */}
            {profile.species === 'cat' ? (
              <CatBreedBody breed={profile.id as CatBreedId} mood={mood} />
            ) : (
              <DogBreedBody breed={profile.id as DogBreedId} mood={mood} />
            )}

            {/* Layer 3A: Fitted Torso Outfit + Scarf / Rain Poncho */}
            {!unclothed && <PetTorsoOutfitLayer rig={profile.rig} wardrobe={wardrobe} mood={mood} />}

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
            {!unclothed && <PetAccessoryLayer rig={profile.rig} wardrobe={effectiveWardrobe} />}
          </g>
        </g>

        {/* Layer 4: Foreground Weather Atmosphere + Sleep Zzz */}
        <SceneForeground backdrop={wardrobe.backdrop} isNight={isNight} isSleeping={isSleeping} />
      </svg>
      {reacting && (
        <span className="pet-reaction" aria-hidden="true">{isSleeping ? 'Zzz' : '♥'}</span>
      )}
    </>
  );

  const use3D = eligible && !reduce;
  const posterUrl = use3D ? loadPet3DPoster(buildPet3DPosterKey(scene)) : null;

  const loading3DStage = (
    <>
      <svg
        className={className}
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
      >
        <SceneBackdrop
          skyOnly
          backdrop={wardrobe.backdrop}
          isNight={isNight}
          landmark={landmark}
          hasRainPoncho={wardrobe.rainPoncho}
        />
      </svg>
      {posterUrl && !loadingPlaceholder ? (
        <img
          className="pet-poster"
          src={posterUrl}
          alt=""
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        <span className="pet-stage-shimmer" aria-hidden="true" />
      )}
    </>
  );

  return (
    <div className="pet-stage-wrap">
      <button
        type="button"
        className="pet-stage-frame"
        aria-label={`摸摸${ariaLabel}`}
        onClick={() => setReacting(true)}
      >
        {loadingPlaceholder ? (
          loading3DStage
        ) : use3D ? (
          <StageBoundary fallback={svg}>
            <Suspense fallback={loading3DStage}>
              <PetStage3D
                scene={scene}
                paused={paused}
                className={className}
                placeholder={loading3DStage}
                fallback={svg}
              />
            </Suspense>
          </StageBoundary>
        ) : svg}
      </button>

      {showOutfitSummary && (
        <div className="pet-outfit-bar" aria-label="当前宠物与穿搭">
          <span className="pet-outfit-bar__breed">{profile.name}</span>
          {!unclothed && effectiveWardrobe.outfitTags.map((tag) => (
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
