import { describe, expect, it } from 'vitest';
import { PET_BREEDS } from '../petCatalog';
import { resolvePetSceneState } from '../petSceneState';
import { normalizeOpenMeteoResponse } from '../weatherNormalize';
import { shanghai, shanghaiForecast } from './testData';

const local = (time: string) => Date.parse(`2026-11-27T${time}:00+08:00`);
const day = normalizeOpenMeteoResponse(shanghaiForecast, 'shanghai', local('13:00'));
const snapshot = { ...day, current: { ...day.current, apparentTemperature: 32 } };
const input = { breedId: 'cat-orange', mood: 'sunny_day', snapshot, location: shanghai, nowMs: local('13:00') } as const;

describe('shared pet scene', () => {
  it.each([['22:59', false], ['23:00', true], ['05:59', true], ['06:00', false]] as const)(
    'resolves %s in city time with a stale daytime reading', (time, asleep) => {
      const state = resolvePetSceneState({ ...input, nowMs: local(time) });
      expect(state).toMatchObject({ isSleeping: asleep, isNight: asleep, landmark: 'shanghai', hideEyes: !asleep });
      expect(state.wardrobe).toMatchObject({ eyewear: 'sunglasses', handheld: 'paper_fan' });
      expect(state.effectiveWardrobe.handheld).toBe(asleep ? 'none' : 'paper_fan');
      expect(state.ariaLabel).toBe(state.profile.name + (asleep
        ? '（正在睡觉），当前穿着水手背心、遮阳帽' : '，当前穿着水手背心、遮阳帽·墨镜'));
    });
  it('retains protective accessories and honors explicit landmark removal', () => {
    const state = resolvePetSceneState({ ...input, nowMs: local('23:30'), mood: 'rainy', landmarkOverride: null,
      snapshot: { ...snapshot, airQuality: { ...snapshot.airQuality!, usAqi: 166 } } });
    expect(state).toMatchObject({ landmark: null, isNight: true, hideEyes: false, hideMouth: true,
      effectiveWardrobe: { handheld: 'umbrella', mask: 'n95', backdrop: 'rainy' } });
    expect(state.ariaLabel).toContain('带小伞、N95 口罩');
  });
  it('distinguishes an awake night from sleep and supports a forced landmark', () => {
    expect(resolvePetSceneState({ ...input, mood: 'sunny_night', landmarkOverride: 'tokyo' }))
      .toMatchObject({ landmark: 'tokyo', isNight: true, isSleeping: false });
    expect(resolvePetSceneState({ ...input, snapshot: null, nowMs: local('23:30') }))
      .toMatchObject({ isNight: false, isSleeping: false, hideMouth: false });
  });
  it.each(PET_BREEDS)('keeps $name eyes clear and removes apparel without losing weather or sleep', ({ id: breedId }) => {
    const medical = resolvePetSceneState({ ...input, breedId,
      snapshot: { ...snapshot, airQuality: { ...snapshot.airQuality!, usAqi: 120, pm25: 22 } } });
    expect(medical).toMatchObject({ profile: { id: breedId }, hideEyes: false, hideMouth: true,
      effectiveWardrobe: { mask: 'surgical', eyewear: 'none' } });
    const polluted = { ...snapshot, airQuality: { ...snapshot.airQuality!, usAqi: 167 } };
    const state = resolvePetSceneState({ ...input, breedId, snapshot: polluted });
    expect(state).toMatchObject({ hideEyes: false, hideMouth: true,
      effectiveWardrobe: { mask: 'n95', eyewear: 'none', headwear: 'sun_hat', handheld: 'paper_fan' } });
    expect(state.ariaLabel).not.toContain('墨镜');
    const bare = resolvePetSceneState({ ...input, breedId, snapshot: polluted, unclothed: true, mood: 'snowy', nowMs: local('23:30') });
    expect(bare).toMatchObject({ isNight: true, isSleeping: true, hideEyes: false, hideMouth: false,
      wardrobe: { scarf: true, headwear: 'beanie' },
      effectiveWardrobe: { backdrop: 'snowy', mask: 'none', scarf: false, headwear: 'none', outfitTags: [] } });
    expect(bare.ariaLabel).toContain('正在睡觉），无衣裸宠');
  });
});
