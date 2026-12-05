import { DEFAULT_PET_BREED, isValidPetBreed, type PetBreedId } from '../domain/petCatalog';

const PET_STORAGE_KEY = 'cat-weather:v1:pet-breed';
let memoryBreed: PetBreedId = DEFAULT_PET_BREED;

export function loadSavedPetBreed(): PetBreedId {
  try {
    const raw = globalThis.localStorage?.getItem(PET_STORAGE_KEY);
    if (isValidPetBreed(raw)) {
      memoryBreed = raw;
      return raw;
    }
  } catch {
    // Fall back to in-memory session state under private browsing / storage limits.
  }
  return memoryBreed;
}

export function savePetBreed(breed: PetBreedId): void {
  memoryBreed = breed;
  try {
    globalThis.localStorage?.setItem(PET_STORAGE_KEY, breed);
  } catch {
    // Ignore storage write failures cleanly.
  }
}
