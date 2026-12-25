import type { PetSceneState } from '../domain/petSceneState';

export const PET_3D_POSTER_KEY = 'cat-weather:v1:pet3d-poster';
const MAX_POSTER_LENGTH = 48_000;
const POSTER_WIDTH = 280;
const POSTER_HEIGHT = 200;

interface StoredPoster {
  key: string;
  url: string;
}

let memoryPoster: StoredPoster | null | undefined;

export function buildPet3DPosterKey(scene: PetSceneState): string {
  const { profile, effectiveWardrobe: w, isNight, isSleeping, landmark, unclothed } = scene;
  return [
    profile.id,
    w.backdrop,
    isNight ? 'n' : 'd',
    isSleeping ? 's' : 'a',
    landmark ?? '',
    unclothed ? '1' : '0',
    w.baseOutfit,
    w.rainPoncho ? '1' : '0',
    w.scarf ? '1' : '0',
    w.headwear,
    w.eyewear,
    w.mask,
    w.handheld,
  ].join('|');
}

function readStoredPoster(): StoredPoster | null {
  if (memoryPoster !== undefined) return memoryPoster;
  try {
    const raw = globalThis.localStorage?.getItem(PET_3D_POSTER_KEY);
    if (!raw) {
      memoryPoster = null;
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as StoredPoster).key === 'string' &&
      typeof (parsed as StoredPoster).url === 'string' &&
      (parsed as StoredPoster).url.startsWith('data:image/')
    ) {
      memoryPoster = {
        key: (parsed as StoredPoster).key,
        url: (parsed as StoredPoster).url,
      };
      return memoryPoster;
    }
  } catch {
    // Storage disabled or corrupted JSON
  }
  memoryPoster = null;
  return null;
}

export function loadPet3DPoster(key: string): string | null {
  const stored = readStoredPoster();
  if (!stored || stored.key !== key) return null;
  return stored.url;
}

export function savePet3DPoster(key: string, webglCanvas: HTMLCanvasElement): boolean {
  if (!key || !webglCanvas || webglCanvas.width === 0 || webglCanvas.height === 0) return false;
  if (typeof document === 'undefined') return false;
  try {
    const offscreen = document.createElement('canvas');
    offscreen.width = POSTER_WIDTH;
    offscreen.height = POSTER_HEIGHT;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return false;
    ctx.clearRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
    ctx.drawImage(webglCanvas, 0, 0, POSTER_WIDTH, POSTER_HEIGHT);

    // Reject completely empty/transparent frames so we never persist a blank poster.
    if (typeof ctx.getImageData === 'function') {
      const sample = ctx.getImageData(70, 50, 140, 100).data;
      let hasVisiblePixel = false;
      for (let i = 3; i < sample.length; i += 16) {
        if (sample[i] > 16) {
          hasVisiblePixel = true;
          break;
        }
      }
      if (!hasVisiblePixel) return false;
    }

    let url = '';
    try {
      const webp = offscreen.toDataURL('image/webp', 0.78);
      if (webp.startsWith('data:image/webp')) url = webp;
    } catch {
      // Fall back to PNG below
    }
    if (!url) {
      url = offscreen.toDataURL('image/png');
    }
    if (!url.startsWith('data:image/') || url.length > MAX_POSTER_LENGTH) return false;

    const record: StoredPoster = { key, url };
    memoryPoster = record;
    try {
      globalThis.localStorage?.setItem(PET_3D_POSTER_KEY, JSON.stringify(record));
    } catch {
      // Keep in-memory poster when storage quota is exceeded
    }
    return true;
  } catch {
    return false;
  }
}

export function clearPet3DPosterMemoryForTests(): void {
  memoryPoster = undefined;
}
