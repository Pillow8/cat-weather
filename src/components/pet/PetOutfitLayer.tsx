import { useId } from 'react';
import type { PetRigAnchors } from '../../domain/petCatalog';
import type { CatMood } from '../../domain/types';
import type { WardrobePlan } from '../../domain/wardrobeEngine';

interface OutfitLayerProps {
  rig: PetRigAnchors;
  wardrobe: WardrobePlan;
  mood: CatMood;
}

const INK = '#332C27';
const SOFT_CREASE = 'rgba(51, 44, 39, 0.18)';

/**
 * Unified soft drop-shoulder garment silhouette where sleeves flow seamlessly
 * out of the shoulders (eliminating rigid "glued-on" sleeve blocks & cardboard edges).
 */
function buildSoftGarmentPath(
  cx: number,
  yTop: number,
  yBot: number,
  neckHalf: number,
  shoulderHalf: number,
  bellyHalf: number,
  hemHalf: number,
  collarDip = 7,
  hemArch = 2,
): string {
  const h = yBot - yTop;
  const yShoulder = yTop + h * 0.22;
  const yBelly = yTop + h * 0.66;
  return [
    `M${cx - neckHalf} ${yTop}`,
    `Q${cx} ${yTop + collarDip}, ${cx + neckHalf} ${yTop}`,
    `C${cx + shoulderHalf} ${yShoulder}, ${cx + bellyHalf} ${yBelly}, ${cx + hemHalf} ${yBot}`,
    `Q${cx} ${yBot + hemArch}, ${cx - hemHalf} ${yBot}`,
    `C${cx - bellyHalf} ${yBelly}, ${cx - shoulderHalf} ${yShoulder}, ${cx - neckHalf} ${yTop}`,
    'Z',
  ].join(' ');
}

/**
 * Soft organic sleeve curves tucked gently along the garment flanks without
 * harsh cutting outlines between shoulder and torso.
 */
function SoftSideSleeves({
  cx,
  yTop,
  hw,
  length,
  fill,
  cuffFill,
}: {
  cx: number;
  yTop: number;
  hw: number;
  length: 'short' | 'long';
  fill: string;
  cuffFill?: string;
}) {
  const shX = hw * 0.68;
  const outX = length === 'short' ? hw * 1.15 : hw * 1.19;
  const endY = length === 'short' ? yTop + 19 : yTop + 32;
  const innerX = length === 'short' ? hw * 0.88 : hw * 0.94;
  const cuffH = length === 'long' ? 4.2 : 0;

  return (
    <g>
      <path
        d={`M${cx - shX} ${yTop + 2} C${cx - outX * 0.96} ${yTop + 7}, ${cx - outX * 1.02} ${endY - 6}, ${cx - outX * 0.94} ${endY} Q${cx - (outX + innerX) * 0.48} ${endY + 2.4}, ${cx - innerX} ${endY - 1}`}
        fill={fill}
        stroke={INK}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${cx + shX} ${yTop + 2} C${cx + outX * 0.96} ${yTop + 7}, ${cx + outX * 1.02} ${endY - 6}, ${cx + outX * 0.94} ${endY} Q${cx + (outX + innerX) * 0.48} ${endY + 2.4}, ${cx + innerX} ${endY - 1}`}
        fill={fill}
        stroke={INK}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {cuffFill && cuffH > 0 && (
        <>
          <path
            d={`M${cx - outX * 0.95} ${endY - cuffH} Q${cx - (outX + innerX) * 0.48} ${endY - cuffH + 1.8}, ${cx - innerX} ${endY - cuffH - 1} L${cx - innerX} ${endY - 1} Q${cx - (outX + innerX) * 0.48} ${endY + 2.4}, ${cx - outX * 0.94} ${endY} Z`}
            fill={cuffFill}
            stroke={INK}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d={`M${cx + outX * 0.95} ${endY - cuffH} Q${cx + (outX + innerX) * 0.48} ${endY - cuffH + 1.8}, ${cx + innerX} ${endY - cuffH - 1} L${cx + innerX} ${endY - 1} Q${cx + (outX + innerX) * 0.48} ${endY + 2.4}, ${cx + outX * 0.94} ${endY} Z`}
            fill={cuffFill}
            stroke={INK}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </>
      )}
    </g>
  );
}

/**
 * Layer 3A: Stylish modern soft-shaded torso garments + plaid cashmere scarf + sunny yellow raincoat.
 */
export function PetTorsoOutfitLayer({ rig, wardrobe, mood }: OutfitLayerProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const { cx, neckY, torsoWidth, groundY } = rig;
  const hw = torsoWidth * 0.5;
  const y0 = neckY - 2.5;
  const yTopHem = groundY - 9;
  const yCoatHem = groundY - 8;
  const yMid = y0 + (yTopHem - y0) * 0.54;
  const isWindy = mood === 'windy';

  const gSailor = `${uid}-sailor`;
  const gTee = `${uid}-tee`;
  const gHoodie = `${uid}-hoodie`;
  const gCardigan = `${uid}-cardigan`;
  const gParka = `${uid}-parka`;
  const gSweater = `${uid}-sweater`;
  const gPuffer = `${uid}-puffer`;
  const gRain = `${uid}-rain`;
  const clipTorso = `${uid}-clip`;

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={gSailor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#EFE9DF" />
        </linearGradient>
        <linearGradient id={gTee} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#EFE5D5" />
        </linearGradient>
        <linearGradient id={gHoodie} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6EAE0" />
          <stop offset="55%" stopColor="#C1DDD0" />
          <stop offset="100%" stopColor="#A9C9BA" />
        </linearGradient>
        <linearGradient id={gCardigan} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EED6B8" />
          <stop offset="100%" stopColor="#D8B68E" />
        </linearGradient>
        <linearGradient id={gParka} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#89A9BA" />
          <stop offset="100%" stopColor="#6B8C9F" />
        </linearGradient>
        <linearGradient id={gSweater} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EBC2B2" />
          <stop offset="100%" stopColor="#D39D8A" />
        </linearGradient>
        <linearGradient id={gPuffer} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A4BCD0" />
          <stop offset="55%" stopColor="#8AA4BA" />
          <stop offset="100%" stopColor="#728CA2" />
        </linearGradient>
        <linearGradient id={gRain} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F9DC7A" />
          <stop offset="60%" stopColor="#F0C758" />
          <stop offset="100%" stopColor="#DFAF3F" />
        </linearGradient>
        <clipPath id={clipTorso}>
          <path d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.72, hw * 1.0, hw * 1.12, hw * 1.07, 7, 1.5)} />
        </clipPath>
      </defs>

      {/* 8. Sunny Butter-Yellow Rain Cape (Ghibli / Paddington vibe — pops beautifully in rain/storm!) */}
      {wardrobe.rainPoncho ? (
        <g>
          <path
            d={`M${cx - hw * 0.74} ${y0} Q${cx} ${y0 + 6}, ${cx + hw * 0.74} ${y0} C${cx + hw * 1.16} ${y0 + 13}, ${cx + hw * 1.25} ${yCoatHem - 10}, ${cx + hw * 1.18} ${yCoatHem} Q${cx + hw * 0.58} ${yCoatHem + 3}, ${cx} ${yCoatHem + 1.5} Q${cx - hw * 0.58} ${yCoatHem + 3}, ${cx - hw * 1.18} ${yCoatHem} C${cx - hw * 1.25} ${yCoatHem - 10}, ${cx - hw * 1.16} ${y0 + 13}, ${cx - hw * 0.74} ${y0} Z`}
            fill={`url(#${gRain})`}
            stroke={INK}
            strokeWidth="1.95"
            strokeLinejoin="round"
          />
          {/* Soft waterproof gloss highlight along left shoulder */}
          <path
            d={`M${cx - hw * 0.78} ${y0 + 11} Q${cx - hw * 0.94} ${y0 + 23}, ${cx - hw * 0.98} ${yCoatHem - 11}`}
            stroke="rgba(255, 253, 245, 0.58)"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Crisp cream raincoat storm yoke & center placket */}
          <path
            d={`M${cx - hw * 0.86} ${y0 + 13} Q${cx} ${y0 + 20}, ${cx + hw * 0.86} ${y0 + 13}`}
            stroke="rgba(255, 253, 245, 0.55)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <rect x={cx - 3.6} y={y0 + 5} width="7.2" height={yCoatHem - y0 - 3} rx="2" fill="rgba(210, 152, 42, 0.28)" />
          <line x1={cx} y1={y0 + 6} x2={cx} y2={yCoatHem + 1} stroke="#9E7324" strokeWidth="1.4" />
          {/* Cute caramel wooden duffle toggles */}
          {[y0 + 15, y0 + 27, y0 + 38].map((ty) => (
            <g key={ty}>
              <line x1={cx - 6} y1={ty} x2={cx + 6} y2={ty} stroke="#9E7324" strokeWidth="1.25" strokeLinecap="round" />
              <rect x={cx - 3.6} y={ty - 1.8} width="7.2" height="3.6" rx="1.8" fill="#8C593A" stroke={INK} strokeWidth="1.05" />
            </g>
          ))}
          {/* Curved rain flap pockets */}
          <path
            d={`M${cx - hw * 0.82} ${yMid + 7} Q${cx - hw * 0.58} ${yMid + 9.5}, ${cx - hw * 0.34} ${yMid + 7} L${cx - hw * 0.38} ${yMid + 16} Q${cx - hw * 0.6} ${yMid + 18}, ${cx - hw * 0.8} ${yMid + 15} Z`}
            fill="rgba(255, 250, 232, 0.38)"
            stroke="#9E7324"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d={`M${cx + hw * 0.82} ${yMid + 7} Q${cx + hw * 0.58} ${yMid + 9.5}, ${cx + hw * 0.34} ${yMid + 7} L${cx + hw * 0.38} ${yMid + 16} Q${cx + hw * 0.6} ${yMid + 18}, ${cx + hw * 0.8} ${yMid + 15} Z`}
            fill="rgba(255, 250, 232, 0.38)"
            stroke="#9E7324"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <>
          {/* 1. Summer Resort Sailor Top (>=28°C) — fresh French-Japanese sea-salt sailor collar + coral bow */}
          {wardrobe.baseOutfit === 'summer_tank' && (
            <g>
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.7, hw * 0.98, hw * 1.1, hw * 1.05, 8, 1.5)}
                fill={`url(#${gSailor})`}
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Soft powder-blue sailor bib collar */}
              <path
                d={`M${cx - hw * 0.68} ${y0 + 1} Q${cx - hw * 0.72} ${y0 + 15}, ${cx - hw * 0.44} ${y0 + 18} L${cx} ${y0 + 14} L${cx + hw * 0.44} ${y0 + 18} Q${cx + hw * 0.72} ${y0 + 15}, ${cx + hw * 0.68} ${y0 + 1} Q${cx} ${y0 + 8}, ${cx - hw * 0.68} ${y0 + 1} Z`}
                fill="#88B6D4"
                stroke={INK}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Crisp white sailor collar double trim */}
              <path
                d={`M${cx - hw * 0.6} ${y0 + 6} Q${cx - hw * 0.62} ${y0 + 13}, ${cx - hw * 0.41} ${y0 + 15.2} L${cx} ${y0 + 11.5} L${cx + hw * 0.41} ${y0 + 15.2} Q${cx + hw * 0.62} ${y0 + 13}, ${cx + hw * 0.6} ${y0 + 6}`}
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              {/* Adorable coral neckerchief bow */}
              <path d={`M${cx} ${y0 + 14} L${cx - 6.5} ${y0 + 21} L${cx - 2} ${y0 + 22.5} Z M${cx} ${y0 + 14} L${cx + 6.5} ${y0 + 21} L${cx + 2} ${y0 + 22.5} Z`} fill="#E07D6B" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
              <circle cx={cx} cy={y0 + 14.2} r="2.6" fill="#E07D6B" stroke={INK} strokeWidth="1.1" />
              {/* Subtle hem marine stripe */}
              <path d={`M${cx - hw * 1.0} ${yTopHem - 4.5} Q${cx} ${yTopHem - 2}, ${cx + hw * 1.0} ${yTopHem - 4.5}`} stroke="#88B6D4" strokeWidth="2.2" fill="none" opacity="0.75" />
            </g>
          )}

          {/* 2. Trendy Colorblock Raglan Tee (24-27.9°C) — Japanese cream + apricot raglan sleeves & sun badge */}
          {wardrobe.baseOutfit === 'short_tee' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="short" fill="#EBB98C" />
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.72, hw * 0.99, hw * 1.1, hw * 1.05, 8, 1.5)}
                fill={`url(#${gTee})`}
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Colorblock raglan shoulder panels clipped cleanly inside torso */}
              <g clipPath={`url(#${clipTorso})`}>
                <path
                  d={`M${cx - hw * 0.76} ${y0 - 2} L${cx - hw * 0.34} ${y0 + 2} Q${cx - hw * 0.62} ${y0 + 16}, ${cx - hw * 1.05} ${y0 + 22} L${cx - hw * 1.15} ${y0 - 2} Z`}
                  fill="#EBB98C"
                />
                <path
                  d={`M${cx + hw * 0.76} ${y0 - 2} L${cx + hw * 0.34} ${y0 + 2} Q${cx + hw * 0.62} ${y0 + 16}, ${cx + hw * 1.05} ${y0 + 22} L${cx + hw * 1.15} ${y0 - 2} Z`}
                  fill="#EBB98C"
                />
              </g>
              {/* Soft raglan seam stitching */}
              <path
                d={`M${cx - hw * 0.36} ${y0 + 3} Q${cx - hw * 0.62} ${y0 + 15}, ${cx - hw * 0.96} ${y0 + 21} M${cx + hw * 0.36} ${y0 + 3} Q${cx + hw * 0.62} ${y0 + 15}, ${cx + hw * 0.96} ${y0 + 21}`}
                stroke={SOFT_CREASE}
                strokeWidth="1.35"
                fill="none"
              />
              {/* Contrast ringer crew collar */}
              <path
                d={`M${cx - hw * 0.44} ${y0 + 2} Q${cx} ${y0 + 12.5}, ${cx + hw * 0.44} ${y0 + 2}`}
                fill="none"
                stroke="#DF9D6B"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Minimalist sunny-cloud embroidered chest patch */}
              <circle cx={cx + 10.5} cy={y0 + 19.5} r="3.2" fill="#F2C864" />
              <path d={`M${cx + 5.5} ${y0 + 23.5} H${cx + 15.5} C${cx + 17} ${y0 + 23.5}, ${cx + 17} ${y0 + 20.5}, ${cx + 14.5} ${y0 + 20.5} C${cx + 13.8} ${y0 + 18.8}, ${cx + 11.2} ${y0 + 18.8}, ${cx + 10.5} ${y0 + 20.5} C${cx + 8.5} ${y0 + 20.5}, ${cx + 7.5} ${y0 + 21.5}, ${cx + 5.5} ${y0 + 23.5} Z`} fill="#FFFDF9" stroke="#C59D77" strokeWidth="1" />
              {/* Re-stroke clean outer silhouette */}
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.72, hw * 0.99, hw * 1.1, hw * 1.05, 8, 1.5)}
                fill="none"
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 3. Oversized Pastel Mint Hoodie (19-23.9°C) — cozy drop-shoulder hoodie with drawstrings & kangaroo pocket */}
          {wardrobe.baseOutfit === 'light_shirt' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="long" fill="#BBD8CA" cuffFill="#9EC0B0" />
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.72, hw * 1.0, hw * 1.11, hw * 1.06, 7, 1.5)}
                fill={`url(#${gHoodie})`}
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Soft draped hood collar fold around neck */}
              <path
                d={`M${cx - hw * 0.62} ${y0 + 1} C${cx - hw * 0.55} ${y0 + 11}, ${cx - 8} ${y0 + 13}, ${cx} ${y0 + 11} C${cx + 8} ${y0 + 13}, ${cx + hw * 0.55} ${y0 + 11}, ${cx + hw * 0.62} ${y0 + 1} Q${cx} ${y0 + 7}, ${cx - hw * 0.62} ${y0 + 1} Z`}
                fill="#A7C9B9"
                stroke={INK}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Twin cream hoodie drawstrings with knotted tips */}
              <path
                d={`M${cx - 6} ${y0 + 10} C${cx - 7.5} ${y0 + 16}, ${cx - 5.5} ${y0 + 20}, ${cx - 6.8} ${y0 + 23.5} M${cx + 6} ${y0 + 10} C${cx + 7.5} ${y0 + 16}, ${cx + 5.5} ${y0 + 20}, ${cx + 6.8} ${y0 + 23.5}`}
                stroke="#FAF7F0"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx={cx - 6.8} cy={y0 + 24.2} r="1.4" fill="#E8DEC8" stroke={INK} strokeWidth="0.85" />
              <circle cx={cx + 6.8} cy={y0 + 24.2} r="1.4" fill="#E8DEC8" stroke={INK} strokeWidth="0.85" />
              {/* Cozy kangaroo front pocket with soft top rim highlight */}
              <path
                d={`M${cx - hw * 0.54} ${yMid + 4} H${cx + hw * 0.54} L${cx + hw * 0.66} ${yTopHem - 5} H${cx - hw * 0.66} Z`}
                fill="rgba(255, 253, 248, 0.34)"
                stroke="#769A8A"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <line x1={cx - hw * 0.48} y1={yMid + 6} x2={cx + hw * 0.48} y2={yMid + 6} stroke="rgba(255,253,248,0.65)" strokeWidth="1.2" strokeLinecap="round" />
              {/* Chunky ribbed hoodie waistband */}
              <path
                d={`M${cx - hw * 1.04} ${yTopHem - 5.5} Q${cx} ${yTopHem - 3}, ${cx + hw * 1.04} ${yTopHem - 5.5} L${cx + hw * 1.06} ${yTopHem} Q${cx} ${yTopHem + 2}, ${cx - hw * 1.06} ${yTopHem} Z`}
                fill="#A2C4B4"
                stroke={INK}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 4. Korean Preppy College Cardigan (15-18.9°C) — Peter Pan collar + bow tie + cream-piped knit */}
          {wardrobe.baseOutfit === 'knit_cardigan' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="long" fill="#DFBE97" cuffFill="#FBF6ED" />
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.73, hw * 1.01, hw * 1.12, hw * 1.07, 7, 1.5)}
                fill={`url(#${gCardigan})`}
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Crisp cream inner shirt V-neck */}
              <path
                d={`M${cx - hw * 0.4} ${y0 + 1} L${cx} ${y0 + 21} L${cx + hw * 0.4} ${y0 + 1} Q${cx} ${y0 + 6}, ${cx - hw * 0.4} ${y0 + 1} Z`}
                fill="#FFFDF9"
                stroke={INK}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              {/* Cute rounded Peter Pan shirt collar petals */}
              <path
                d={`M${cx - hw * 0.44} ${y0 + 2} C${cx - hw * 0.42} ${y0 + 10}, ${cx - 5} ${y0 + 11}, ${cx} ${y0 + 7} C${cx + 5} ${y0 + 11}, ${cx + hw * 0.42} ${y0 + 10}, ${cx + hw * 0.44} ${y0 + 2}`}
                fill="#FFFDF9"
                stroke={INK}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              {/* Tiny preppy berry-rose collar ribbon */}
              <path d={`M${cx - 4.5} ${y0 + 8.5} L${cx} ${y0 + 11} L${cx - 4.5} ${y0 + 13.5} Z M${cx + 4.5} ${y0 + 8.5} L${cx} ${y0 + 11} L${cx + 4.5} ${y0 + 13.5} Z`} fill="#C9736B" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
              {/* Contrast cream preppy piping along V-neck & placket */}
              <path
                d={`M${cx - hw * 0.44} ${y0 + 2} L${cx - 2.6} ${y0 + 21} V${yTopHem + 0.5} H${cx + 2.6} V${y0 + 21} L${cx + hw * 0.44} ${y0 + 2}`}
                fill="none"
                stroke="#FAF5EC"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <line x1={cx} y1={y0 + 21} x2={cx} y2={yTopHem + 1} stroke={INK} strokeWidth="1.35" />
              {/* Pearl-cream buttons */}
              <circle cx={cx - 4.5} cy={y0 + 24.5} r="1.8" fill="#FFFDF9" stroke="#9B7550" strokeWidth="1" />
              <circle cx={cx - 4.5} cy={y0 + 33} r="1.8" fill="#FFFDF9" stroke="#9B7550" strokeWidth="1" />
              {/* Tiny stitched heart-crest badge on chest */}
              <path
                d={`M${cx + hw * 0.46} ${y0 + 18.5} C${cx + hw * 0.46} ${y0 + 16.5}, ${cx + hw * 0.36} ${y0 + 16.5}, ${cx + hw * 0.36} ${y0 + 18.5} C${cx + hw * 0.36} ${y0 + 20.5}, ${cx + hw * 0.46} ${y0 + 22}, ${cx + hw * 0.46} ${y0 + 22.8} C${cx + hw * 0.46} ${y0 + 22}, ${cx + hw * 0.56} ${y0 + 20.5}, ${cx + hw * 0.56} ${y0 + 18.5} C${cx + hw * 0.56} ${y0 + 16.5}, ${cx + hw * 0.46} ${y0 + 16.5}, ${cx + hw * 0.46} ${y0 + 18.5} Z`}
                fill="#C9736B"
              />
              {/* Soft curved pockets with cream top trim */}
              <path
                d={`M${cx - hw * 0.8} ${yMid + 4} H${cx - hw * 0.32} V${yMid + 11.5} Q${cx - hw * 0.56} ${yMid + 14.5}, ${cx - hw * 0.8} ${yMid + 11.5} Z`}
                fill="#D7B48C"
                stroke="#A5805A"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d={`M${cx + hw * 0.32} ${yMid + 4} H${cx + hw * 0.8} V${yMid + 11.5} Q${cx + hw * 0.56} ${yMid + 14.5}, ${cx + hw * 0.32} ${yMid + 11.5} Z`}
                fill="#D7B48C"
                stroke="#A5805A"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <line x1={cx - hw * 0.78} y1={yMid + 4.5} x2={cx - hw * 0.34} y2={yMid + 4.5} stroke="#FAF5EC" strokeWidth="1.4" strokeLinecap="round" />
              <line x1={cx + hw * 0.34} y1={yMid + 4.5} x2={cx + hw * 0.78} y2={yMid + 4.5} stroke="#FAF5EC" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}

          {/* 5. Mountain Colorblock Outdoor Parka (10-14.9°C or windy) — Japanese gorpcore two-tone windbreaker */}
          {wardrobe.baseOutfit === 'windbreaker' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="long" fill="#7798AB" cuffFill="#E4D6BE" />
              <path
                d={buildSoftGarmentPath(cx, y0, yCoatHem, hw * 0.74, hw * 1.03, hw * 1.14, hw * 1.1, 6, 1.5)}
                fill={`url(#${gParka})`}
                stroke={INK}
                strokeWidth="1.95"
                strokeLinejoin="round"
              />
              {/* Modern warm-sand upper shoulder yoke (classic mountain parka colorblocking) */}
              <path
                d={`M${cx - hw * 0.74} ${y0} Q${cx} ${y0 + 6}, ${cx + hw * 0.74} ${y0} C${cx + hw * 0.94} ${y0 + 6}, ${cx + hw * 1.03} ${y0 + 13}, ${cx + hw * 1.04} ${y0 + 17} Q${cx} ${y0 + 22}, ${cx - hw * 1.04} ${y0 + 17} C${cx - hw * 1.03} ${y0 + 13}, ${cx - hw * 0.94} ${y0 + 6}, ${cx - hw * 0.74} ${y0} Z`}
                fill="#E8DAC2"
                stroke={INK}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* High stand collar with crisp inner cream lining */}
              <path
                d={`M${cx - hw * 0.56} ${y0 - 0.5} Q${cx} ${y0 + 6.5}, ${cx + hw * 0.56} ${y0 - 0.5} L${cx + hw * 0.5} ${y0 + 6.5} Q${cx} ${y0 + 12}, ${cx - hw * 0.5} ${y0 + 6.5} Z`}
                fill="#5A7A8C"
                stroke={INK}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Taped center waterproof zipper + coral outdoor pull tab */}
              <line x1={cx} y1={y0 + 9} x2={cx} y2={yCoatHem + 1} stroke="#445E6D" strokeWidth="2.1" />
              <rect x={cx - 1.7} y={y0 + 11} width="3.4" height="5.5" rx="1.4" fill="#E07D6B" stroke={INK} strokeWidth="0.95" />
              {/* Taped chest pocket & angled side pockets */}
              <line x1={cx + hw * 0.24} y1={y0 + 23.5} x2={cx + hw * 0.64} y2={y0 + 23.5} stroke="#445E6D" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx={cx + hw * 0.24} cy={y0 + 23.5} r="1.4" fill="#E07D6B" />
              <line x1={cx - hw * 0.8} y1={yMid + 7} x2={cx - hw * 0.44} y2={yMid + 14} stroke="#445E6D" strokeWidth="1.7" strokeLinecap="round" />
              <line x1={cx + hw * 0.8} y1={yMid + 7} x2={cx + hw * 0.44} y2={yMid + 14} stroke="#445E6D" strokeWidth="1.7" strokeLinecap="round" />
              {/* Re-stroke clean outer edge */}
              <path
                d={buildSoftGarmentPath(cx, y0, yCoatHem, hw * 0.74, hw * 1.03, hw * 1.14, hw * 1.1, 6, 1.5)}
                fill="none"
                stroke={INK}
                strokeWidth="1.95"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 6. Soft Blush-Latte Cable & Snowflake Knit Sweater (5-9.9°C) — cozy plush modern knit */}
          {wardrobe.baseOutfit === 'warm_sweater' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="long" fill="#DDA996" cuffFill="#C98F7C" />
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.73, hw * 1.02, hw * 1.13, hw * 1.07, 7, 1.5)}
                fill={`url(#${gSweater})`}
                stroke={INK}
                strokeWidth="1.95"
                strokeLinejoin="round"
              />
              {/* Soft curved cream Scandinavian yoke band */}
              <path
                d={`M${cx - hw * 0.86} ${y0 + 13} Q${cx} ${y0 + 21}, ${cx + hw * 0.86} ${y0 + 13} L${cx + hw * 0.96} ${y0 + 24} Q${cx} ${y0 + 32}, ${cx - hw * 0.96} ${y0 + 24} Z`}
                fill="#FCF6EC"
                opacity="0.92"
              />
              {/* Chic minimal Nordic dots & dusty-blue diamonds */}
              {[-15, 0, 15].map((dx) => {
                const dy = Math.abs(dx) * 0.14;
                const y = y0 + 21.5 - dy;
                return (
                  <path
                    key={dx}
                    d={`M${cx + dx} ${y - 3} L${cx + dx + 2.8} ${y} L${cx + dx} ${y + 3} L${cx + dx - 2.8} ${y} Z`}
                    fill="#7C9CB0"
                  />
                );
              })}
              {[-7.5, 7.5].map((dx) => (
                <circle key={dx} cx={cx + dx} cy={y0 + 21} r="1.7" fill="#C9736B" />
              ))}
              {/* Soft embossed cream cable-knit relief highlights */}
              <path
                d={`M${cx - hw * 0.45} ${y0 + 31}V${yTopHem - 5}M${cx} ${y0 + 33}V${yTopHem - 4}M${cx + hw * 0.45} ${y0 + 31}V${yTopHem - 5}`}
                stroke="rgba(255, 250, 242, 0.45)"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Plush rolled mock-neck collar */}
              <path
                d={`M${cx - hw * 0.54} ${y0} Q${cx} ${y0 + 10}, ${cx + hw * 0.54} ${y0} Q${cx + hw * 0.5} ${y0 + 7.5}, ${cx} ${y0 + 13.5} Q${cx - hw * 0.5} ${y0 + 7.5}, ${cx - hw * 0.54} ${y0} Z`}
                fill="#CF9884"
                stroke={INK}
                strokeWidth="1.55"
                strokeLinejoin="round"
              />
              {/* Ribbed bottom band */}
              <path
                d={`M${cx - hw * 1.05} ${yTopHem - 5.5} Q${cx} ${yTopHem - 2.8}, ${cx + hw * 1.05} ${yTopHem - 5.5} L${cx + hw * 1.07} ${yTopHem} Q${cx} ${yTopHem + 2}, ${cx - hw * 1.07} ${yTopHem} Z`}
                fill="#CF9884"
                stroke={INK}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d={buildSoftGarmentPath(cx, y0, yTopHem, hw * 0.73, hw * 1.02, hw * 1.13, hw * 1.07, 7, 1.5)}
                fill="none"
                stroke={INK}
                strokeWidth="1.95"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 7. Trendy Bread-Puffer Down Jacket + Fluffy Sherpa Collar (<5°C or snowy) */}
          {wardrobe.baseOutfit === 'puffer_jacket' && (
            <g>
              <SoftSideSleeves cx={cx} yTop={y0} hw={hw} length="long" fill="#829DB2" cuffFill="#FBF6ED" />
              {/* Pillowy scalloped 3-baffle bread-puffer silhouette */}
              <path
                d={[
                  `M${cx - hw * 0.76} ${y0}`,
                  `Q${cx} ${y0 + 6}, ${cx + hw * 0.76} ${y0}`,
                  `C${cx + hw * 1.1} ${y0 + 3}, ${cx + hw * 1.18} ${y0 + 11}, ${cx + hw * 1.09} ${y0 + 15}`,
                  `C${cx + hw * 1.22} ${y0 + 19}, ${cx + hw * 1.24} ${y0 + 28}, ${cx + hw * 1.14} ${y0 + 31}`,
                  `C${cx + hw * 1.22} ${y0 + 35}, ${cx + hw * 1.2} ${yCoatHem - 3}, ${cx + hw * 1.11} ${yCoatHem}`,
                  `Q${cx} ${yCoatHem + 2}, ${cx - hw * 1.11} ${yCoatHem}`,
                  `C${cx - hw * 1.2} ${yCoatHem - 3}, ${cx - hw * 1.22} ${y0 + 35}, ${cx - hw * 1.14} ${y0 + 31}`,
                  `C${cx - hw * 1.24} ${y0 + 28}, ${cx - hw * 1.22} ${y0 + 19}, ${cx - hw * 1.09} ${y0 + 15}`,
                  `C${cx - hw * 1.18} ${y0 + 11}, ${cx - hw * 1.1} ${y0 + 3}, ${cx - hw * 0.76} ${y0}`,
                  'Z',
                ].join(' ')}
                fill={`url(#${gPuffer})`}
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Glossy silk-matte pillowy sheen along each baffle */}
              <path
                d={`M${cx - hw * 0.94} ${y0 + 10.5} Q${cx} ${y0 + 14.5}, ${cx + hw * 0.94} ${y0 + 10.5} M${cx - hw * 1.02} ${y0 + 26.5} Q${cx} ${y0 + 30.5}, ${cx + hw * 1.02} ${y0 + 26.5}`}
                stroke="rgba(255, 253, 248, 0.48)"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              {/* Soft quilted down baffle seams */}
              <path
                d={`M${cx - hw * 1.06} ${y0 + 15} Q${cx} ${y0 + 19}, ${cx + hw * 1.06} ${y0 + 15} M${cx - hw * 1.11} ${y0 + 31} Q${cx} ${y0 + 35}, ${cx + hw * 1.11} ${y0 + 31}`}
                stroke="#587084"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Fluffy wavy cream sherpa fleece collar */}
              <path
                d={`M${cx - hw * 0.68} ${y0} Q${cx - hw * 0.4} ${y0 + 5}, ${cx} ${y0 + 5} Q${cx + hw * 0.4} ${y0 + 5}, ${cx + hw * 0.68} ${y0} C${cx + hw * 0.74} ${y0 + 6}, ${cx + hw * 0.56} ${y0 + 11}, ${cx + hw * 0.34} ${y0 + 10.5} Q${cx} ${y0 + 14}, ${cx - hw * 0.34} ${y0 + 10.5} C${cx - hw * 0.56} ${y0 + 11}, ${cx - hw * 0.74} ${y0 + 6}, ${cx - hw * 0.68} ${y0} Z`}
                fill="#FAF5EC"
                stroke={INK}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Center zipper + warm gold pull */}
              <line x1={cx} y1={y0 + 11} x2={cx} y2={yCoatHem + 1.5} stroke="#4C6375" strokeWidth="1.8" />
              <rect x={cx - 1.8} y={y0 + 13.5} width="3.6" height="5" rx="1.4" fill="#E8C77B" stroke="#4C6375" strokeWidth="1" />
              {/* Cozy fleece-trimmed diagonal pockets */}
              <line x1={cx - hw * 0.78} y1={y0 + 34} x2={cx - hw * 0.46} y2={y0 + 40.5} stroke="#FAF5EC" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={cx + hw * 0.78} y1={y0 + 34} x2={cx + hw * 0.46} y2={y0 + 40.5} stroke="#FAF5EC" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}
        </>
      )}

      {/* Chic Woven Plaid Cashmere Scarf (berry-terracotta with soft cream & rose check stripes) */}
      {wardrobe.scarf && !wardrobe.rainPoncho && (
        <g>
          <path
            d={`M${cx - hw * 0.68} ${y0} C${cx - 10} ${y0 + 8.5}, ${cx + 10} ${y0 + 8.5}, ${cx + hw * 0.68} ${y0} C${cx + hw * 0.74} ${y0 + 7.5}, ${cx + hw * 0.56} ${y0 + 14}, ${cx + hw * 0.36} ${y0 + 15} C${cx + 8} ${y0 + 17.5}, ${cx - 8} ${y0 + 17.5}, ${cx - hw * 0.36} ${y0 + 15} C${cx - hw * 0.56} ${y0 + 14}, ${cx - hw * 0.74} ${y0 + 7.5}, ${cx - hw * 0.68} ${y0} Z`}
            fill="#C96F5B"
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Subtle plaid weave accents */}
          <path
            d={`M${cx - hw * 0.54} ${y0 + 7.5} Q${cx} ${y0 + 13.5}, ${cx + hw * 0.54} ${y0 + 7.5}`}
            stroke="rgba(255, 245, 230, 0.7)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${cx - 12} ${y0 + 7} V${y0 + 15} M${cx} ${y0 + 8} V${y0 + 16} M${cx + 12} ${y0 + 7} V${y0 + 15}`}
            stroke="rgba(255, 245, 230, 0.38)"
            strokeWidth="1.2"
          />
          {isWindy ? (
            <g className="cat-wind-sway" style={{ transformOrigin: `${cx + hw * 0.38}px ${y0 + 10}px` }}>
              <path
                d={`M${cx + hw * 0.38} ${y0 + 6} C${cx + hw * 0.92} ${y0 + 5}, ${cx + hw * 1.28} ${y0}, ${cx + hw * 1.48} ${y0 - 6} L${cx + hw * 1.52} ${y0 + 4} C${cx + hw * 1.22} ${y0 + 11}, ${cx + hw * 0.84} ${y0 + 15}, ${cx + hw * 0.36} ${y0 + 14} Z`}
                fill="#C96F5B"
                stroke={INK}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d={`M${cx + hw * 1.5} ${y0 - 4}L${cx + hw * 1.62} ${y0 - 5}M${cx + hw * 1.51} ${y0}L${cx + hw * 1.64} ${y0 - 0.5}M${cx + hw * 1.52} ${y0 + 3}L${cx + hw * 1.64} ${y0 + 3.5}`}
                stroke="#F5E6D3"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              <path
                d={`M${cx + 10} ${y0 + 12} L${cx + 19} ${y0 + 28} Q${cx + 13} ${y0 + 31}, ${cx + 7.5} ${y0 + 29.5} L${cx + 3} ${y0 + 13.5} Z`}
                fill="#C96F5B"
                stroke={INK}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <line x1={cx + 7.5} y1={y0 + 24.5} x2={cx + 16.5} y2={y0 + 23.5} stroke="#FAF0E2" strokeWidth="1.8" strokeLinecap="round" />
              <line x1={cx + 5.8} y1={y0 + 19.5} x2={cx + 14.5} y2={y0 + 18.5} stroke="rgba(250, 240, 226, 0.55)" strokeWidth="1.3" strokeLinecap="round" />
              <path
                d={`M${cx + 9} ${y0 + 30}V${y0 + 33}M${cx + 13} ${y0 + 30.5}V${y0 + 33.5}M${cx + 17} ${y0 + 29}V${y0 + 32}`}
                stroke="#EFE1CC"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      )}
    </g>
  );
}

/**
 * Layer 3B: Chic headwear, tortoiseshell sunglasses, air-quality mask & clear Japanese umbrella / fan.
 */
export function PetAccessoryLayer({ rig, wardrobe }: Omit<OutfitLayerProps, 'mood'>) {
  const { cx, neckY, eyeY, eyeOffsetX, muzzleY, maskWidth, hatY, hatScale, handX, handY } = rig;

  return (
    <g aria-hidden="true">
      {/* 1. Chic Rounded Tortoiseshell Sunglasses (high UV / hot sunny days) */}
      {wardrobe.eyewear === 'sunglasses' && (
        <g>
          <rect
            x={cx - eyeOffsetX - 7.5}
            y={eyeY - 4.9}
            width="13.4"
            height="9.8"
            rx="4.9"
            fill="#4A3E36"
            stroke="#8B5A3C"
            strokeWidth="1.75"
          />
          <rect
            x={cx + eyeOffsetX - 5.9}
            y={eyeY - 4.9}
            width="13.4"
            height="9.8"
            rx="4.9"
            fill="#4A3E36"
            stroke="#8B5A3C"
            strokeWidth="1.75"
          />
          <path
            d={`M${cx - eyeOffsetX + 5.7} ${eyeY - 0.8} Q${cx} ${eyeY - 2.6}, ${cx + eyeOffsetX - 5.7} ${eyeY - 0.8}`}
            stroke="#8B5A3C"
            strokeWidth="1.7"
            fill="none"
          />
          <line x1={cx - eyeOffsetX - 4.2} y1={eyeY - 2.2} x2={cx - eyeOffsetX - 1.2} y2={eyeY + 1.4} stroke="rgba(255,250,240,0.52)" strokeWidth="1.45" strokeLinecap="round" />
          <line x1={cx + eyeOffsetX - 2.6} y1={eyeY - 2.2} x2={cx + eyeOffsetX + 0.4} y2={eyeY + 1.4} stroke="rgba(255,250,240,0.52)" strokeWidth="1.45" strokeLinecap="round" />
        </g>
      )}

      {/* 2. Air Quality Mask (tucked cleanly inside even slender Siamese cheeks) */}
      {wardrobe.mask !== 'none' && (
        <g>
          <path
            d={`M${cx - maskWidth * 0.45} ${muzzleY - 1.2} Q${cx - maskWidth * 0.64} ${muzzleY - 2}, ${cx - maskWidth * 0.72} ${muzzleY + 1.4}M${cx + maskWidth * 0.45} ${muzzleY - 1.2} Q${cx + maskWidth * 0.64} ${muzzleY - 2}, ${cx + maskWidth * 0.72} ${muzzleY + 1.4}`}
            stroke="#D6E9F6"
            strokeWidth="1.25"
            strokeLinecap="round"
            fill="none"
          />
          {wardrobe.mask === 'surgical' ? (
            <>
              <rect
                x={cx - maskWidth * 0.5}
                y={muzzleY - 4.5}
                width={maskWidth}
                height="12.5"
                rx="3.8"
                fill="#7CC4EA"
                stroke="#F0FAFF"
                strokeWidth="1.55"
              />
              <line x1={cx - 4} y1={muzzleY - 2.2} x2={cx + 4} y2={muzzleY - 2.2} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
              <line x1={cx - maskWidth * 0.34} y1={muzzleY + 0.8} x2={cx + maskWidth * 0.34} y2={muzzleY + 0.8} stroke="#BCE8FC" strokeWidth="1.15" strokeLinecap="round" />
              <line x1={cx - maskWidth * 0.34} y1={muzzleY + 4.2} x2={cx + maskWidth * 0.34} y2={muzzleY + 4.2} stroke="#BCE8FC" strokeWidth="1.15" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path
                d={`M${cx - maskWidth * 0.52} ${muzzleY} L${cx} ${muzzleY - 6.8} L${cx + maskWidth * 0.52} ${muzzleY} L${cx + maskWidth * 0.42} ${muzzleY + 8.5} Q${cx} ${muzzleY + 11}, ${cx - maskWidth * 0.42} ${muzzleY + 8.5} Z`}
                fill="#5E9EC7"
                stroke="#F0FAFF"
                strokeWidth="1.65"
                strokeLinejoin="round"
              />
              <line x1={cx} y1={muzzleY - 5.8} x2={cx} y2={muzzleY + 8.4} stroke="#ACD5EE" strokeWidth="1.35" strokeLinecap="round" />
              <line x1={cx - 4.2} y1={muzzleY - 3.6} x2={cx + 4.2} y2={muzzleY - 3.6} stroke="#E0F0FC" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* 3. Chic Knit Colorblock Beanie (cream-oat dome + terracotta stripe + fluffy pom-pom) */}
      {wardrobe.headwear === 'beanie' && (
        <g transform={`translate(${cx} ${hatY}) scale(${hatScale})`}>
          <ellipse cx="0" cy="4.2" rx="16.5" ry="2.6" fill="rgba(47, 42, 38, 0.14)" />
          <circle cx="0" cy="-15.5" r="5.2" fill="#FFFDF9" stroke={INK} strokeWidth="1.65" />
          <path d="M-16.5 1.5 C-15.5 -11.5, -8.5 -15, 0 -15 C8.5 -15, 15.5 -11.5, 16.5 1.5 Z" fill="#F4EAD9" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Warm berry-terracotta knit stripe */}
          <path d="M-14.6 -5 Q0 -2.5, 14.6 -5" stroke="#C96F5B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M-8 -11.5C-8.5 -6, -8.5 -2, -8.5 0M0 -14V0M8 -11.5C8.5 -6, 8.5 -2, 8.5 0" stroke="rgba(47,42,38,0.18)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <rect x="-18.5" y="-1.5" width="37" height="7" rx="3.5" fill="#C96F5B" stroke={INK} strokeWidth="1.7" />
          <path d="M-11 -0.5V4.5M-4 -0.5V4.5M4 -0.5V4.5M11 -0.5V4.5" stroke="rgba(255,250,242,0.34)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {/* 4. French Woven Straw Bucket Hat with Coral Ribbon Bow */}
      {wardrobe.headwear === 'sun_hat' && (
        <g transform={`translate(${cx} ${hatY + 1}) scale(${hatScale})`}>
          <ellipse cx="0" cy="3.8" rx="19" ry="2.8" fill="rgba(47, 42, 38, 0.14)" />
          <ellipse cx="0" cy="1.8" rx="26.5" ry="5.8" fill="#EBD7AE" stroke={INK} strokeWidth="1.8" />
          <path d="M-15.5 0.5 C-14.5 -9.5, -8.5 -12.8, 0 -12.8 C8.5 -12.8, 14.5 -9.5, 15.5 0.5 Z" fill="#F5E6C4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-15.2 -2.2 Q0 0.8, 15.2 -2.2" stroke="#E07D6B" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="13.5" cy="-1.6" r="2" fill="#D26957" stroke={INK} strokeWidth="0.85" />
          <path d="M14.5 -0.8 L19 2.6M13.2 0 L15.8 3.6" stroke="#E07D6B" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {/* 5. Matching Sunny Butter-Yellow Rain Hood with Cream Inner Rim & Knotted Drawstrings */}
      {wardrobe.headwear === 'rain_hood' && (
        <g>
          <g transform={`translate(${cx} ${hatY + 1}) scale(${hatScale})`}>
            <path
              d="M-22 6.5 C-21 -10.5, -11.5 -16.5, 0 -16.5 C11.5 -16.5, 21 -10.5, 22 6.5 C14 1.2, -14 1.2, -22 6.5 Z"
              fill="#F3CD62"
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M-15 -3 Q0 -8, 15 -3" stroke="#FFFDF5" strokeWidth="1.7" strokeLinecap="round" opacity="0.78" fill="none" />
            <path d="M-20 4.5 Q0 -1, 20 4.5" stroke="#FFFDF5" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </g>
          <path
            d={`M${cx - 8} ${neckY + 1} C${cx - 9} ${neckY + 7}, ${cx - 7} ${neckY + 11}, ${cx - 8.5} ${neckY + 14}M${cx + 8} ${neckY + 1} C${cx + 9} ${neckY + 7}, ${cx + 7} ${neckY + 11}, ${cx + 8.5} ${neckY + 14}`}
            stroke="#FFFDF5"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={cx - 8.5} cy={neckY + 14.5} r="1.5" fill="#8C593A" stroke={INK} strokeWidth="0.85" />
          <circle cx={cx + 8.5} cy={neckY + 14.5} r="1.5" fill="#8C593A" stroke={INK} strokeWidth="0.85" />
        </g>
      )}

      {/* 6. Japanese Clear Vinyl Umbrella with Soft Glare & Warm Wooden Handle */}
      {wardrobe.handheld === 'umbrella' && (
        <g>
          <path
            d="M84 62 C91 30, 118 20, 146 20 C174 20, 200 31, 206 62 C194 56, 181 56, 170 62 C158 56, 136 56, 124 62 C112 56, 96 56, 84 62 Z"
            fill="rgba(225, 240, 248, 0.34)"
            stroke="#6C8798"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Crystal-clear umbrella glare arc & delicate ribs */}
          <path d="M104 42 Q120 27, 138 26" stroke="rgba(255, 255, 255, 0.78)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M146 20 Q134 39, 124 61M146 20 Q158 39, 170 61" stroke="rgba(108, 135, 152, 0.35)" strokeWidth="1.2" fill="none" />
          <path d="M146 15.5V20" stroke="#A67452" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d={`M${Math.max(174, handX + 1)} 59 L${handX} ${handY} C${handX + 0.5} ${handY + 6}, ${handX + 6.5} ${handY + 6}, ${handX + 6.5} ${handY + 1.5}`}
            stroke="#A67452"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx={handX - 0.5} cy={handY - 1} rx="4.2" ry="3.3" fill="#FAF6F0" stroke={INK} strokeWidth="1.6" />
        </g>
      )}

      {/* 7. Japanese Summer Folding Paper Fan */}
      {wardrobe.handheld === 'paper_fan' && (
        <g>
          <g transform={`translate(${handX + 1} ${handY - 4}) rotate(18)`}>
            <path d="M0 9 L-14 -9 A 19 19 0 0 1 14 -9 Z" fill="#FCF3DE" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M0 9 L-7 -11 M0 9 L0 -13 M0 9 L7 -11" stroke="#E07D6B" strokeWidth="1.15" strokeLinecap="round" />
            <path d="M-11.5 -5.5 A 15 15 0 0 1 11.5 -5.5" stroke="#88B6D4" strokeWidth="1.6" fill="none" />
          </g>
          <ellipse cx={handX - 0.5} cy={handY + 2} rx="4" ry="3.2" fill="#FAF6F0" stroke={INK} strokeWidth="1.6" />
        </g>
      )}
    </g>
  );
}
