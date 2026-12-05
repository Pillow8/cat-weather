import { useState } from 'react';
import {
  CAT_BREEDS,
  DOG_BREEDS,
  getPetBreed,
  type PetBreedId,
  type PetSpecies,
} from '../domain/petCatalog';
import { PetAvatar } from './pet/PetStage';

interface PetPickerProps {
  activeBreed: PetBreedId;
  onSelectBreed: (breed: PetBreedId) => void;
  onClose: () => void;
}

export function PetPicker({ activeBreed, onSelectBreed, onClose }: PetPickerProps) {
  const current = getPetBreed(activeBreed);
  const [tab, setTab] = useState<PetSpecies>(current.species);
  const list = tab === 'cat' ? CAT_BREEDS : DOG_BREEDS;

  return (
    <section className="pet-picker" aria-label="选择天气小伙伴">
      <div className="pet-picker__header">
        <div className="pet-picker__tabs" role="tablist" aria-label="宠物品类">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'cat'}
            className={`pet-picker__tab${tab === 'cat' ? ' is-active' : ''}`}
            onClick={() => setTab('cat')}
          >
            猫咪 6 类
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'dog'}
            className={`pet-picker__tab${tab === 'dog' ? ' is-active' : ''}`}
            onClick={() => setTab('dog')}
          >
            狗狗 6 类
          </button>
        </div>
        <button type="button" className="search-clear" onClick={onClose}>
          收起
        </button>
      </div>

      <div className="pet-picker__grid" role="tabpanel">
        {list.map((breed) => {
          const selected = breed.id === activeBreed;
          return (
            <button
              key={breed.id}
              type="button"
              className={`pet-card${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => {
                onSelectBreed(breed.id);
                onClose();
              }}
            >
              <span className="pet-card__avatar">
                <PetAvatar breedId={breed.id} size={46} />
              </span>
              <span className="pet-card__name">{breed.name}</span>
            </button>
          );
        })}
      </div>

      <p className="pet-picker__trait">
        当前：{current.name} · {current.traitSummary}
      </p>
    </section>
  );
}
