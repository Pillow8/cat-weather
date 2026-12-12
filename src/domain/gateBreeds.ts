import { isValidPetBreed, PET_BREEDS, type PetBreedId } from './petCatalog';

export type GateBreed = PetBreedId;
export const gateBreeds: readonly GateBreed[] = PET_BREEDS.map(breed => breed.id);

export const isGateBreed = isValidPetBreed;
