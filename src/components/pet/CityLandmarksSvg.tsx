import type { CityLandmarkId } from '../../domain/petSchedule';
import { CityLandmarksCoreSvg } from './CityLandmarksCoreSvg';
import { CityLandmarksProvincialSvg } from './CityLandmarksProvincialSvg';
import { CityLandmarksWorldSvg } from './CityLandmarksWorldSvg';
import { getLandmarkPalette } from './landmarkPalette';

interface CityLandmarkLayerProps {
  landmark: CityLandmarkId;
  isNight: boolean;
  /** Soften atmospheric contrast slightly during dense fog or heavy storms. */
  muted?: boolean;
}

/**
 * Colored simplified picture-book city landmarks (77 distinct cities: all 34 Chinese
 * provincial capitals/municipalities/SARs + 10 major Tier-1/Tier-2 cities + 33 world capitals/global cities).
 */
export function CityLandmarkLayer({ landmark, isNight, muted = false }: CityLandmarkLayerProps) {
  if (!landmark) return null;

  const palette = getLandmarkPalette(isNight);
  const opacity = muted ? 0.66 : isNight ? 0.88 : 0.9;

  return (
    <g aria-hidden="true" opacity={opacity} style={{ transform: 'translateX(var(--pet-parallax, 0px))' }}>
      <CityLandmarksCoreSvg landmark={landmark} p={palette} isNight={isNight} />
      <CityLandmarksProvincialSvg landmark={landmark} p={palette} isNight={isNight} />
      <CityLandmarksWorldSvg landmark={landmark} p={palette} isNight={isNight} />
    </g>
  );
}
