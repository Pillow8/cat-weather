import { useState } from 'react';
import { gateBreeds, type GateBreed } from '../domain/gateBreeds';
import { CAT_BREEDS, DOG_BREEDS } from '../domain/petCatalog';
import { PetStage } from './pet/PetStage';
import { useAtmosphereTheme } from './useAtmosphereTheme';
import { DAY_MS, SLEEP_MS, gateCities as cities, gateLooks as looks, makeMockSnapshot } from './previewWeather';

const groups = [['猫咪', CAT_BREEDS], ['狗狗', DOG_BREEDS]] as const;

export function Pet3DGatePreview() {
  const [breed, setBreed] = useState<GateBreed>(gateBreeds[0]);
  const [unclothed, setUnclothed] = useState(false);
  const [look, setLook] = useState(0);
  const [n95, setN95] = useState(false);
  const [city, setCity] = useState<typeof cities[number][0]>('beijing');
  const [, mood, weather] = looks[look];
  const snapshot = makeMockSnapshot(mood === 'foggy' && n95 ? { ...weather, aqi: 185 } : weather);
  const nowMs = snapshot.current.isDay ? DAY_MS : SLEEP_MS;
  useAtmosphereTheme(snapshot, mood, nowMs);
  return (
    <main className="pet-gate">
      <div className="atmosphere-bg" aria-hidden="true" />
      <header>
        <h1>天气小伙伴</h1>
        <button aria-pressed={unclothed} onClick={() => setUnclothed(value => !value)}>无衣裸宠</button>
      </header>
      <PetStage enable3D unclothed={unclothed} breedId={breed} mood={mood} snapshot={snapshot} landmarkOverride={city}
        nowMs={nowMs} showOutfitSummary={false} />
      <p className="pet-gate__live">3D · 左右拖动看细节，轻点摸摸它</p>
      <p className="pet-gate__fallback">SVG · 轻点摸摸它</p>
      {groups.map(([label, breeds]) => (
        <fieldset className="pet-gate__breeds" key={label}>
          <legend>{label} {breeds.length} 类</legend>
          {breeds.map(({ id, name }) => <button key={id} aria-pressed={breed === id}
            onClick={() => setBreed(id)}>{name}</button>)}
        </fieldset>
      ))}
      <fieldset className="pet-gate__looks"><legend>穿搭与状态</legend>
        {looks.map(([label], i) => <button key={label} aria-pressed={look === i}
          onClick={() => setLook(i)}>{label}</button>)}
      </fieldset>
      {mood === 'foggy' && <fieldset className="pet-gate__looks"><legend>口罩类型</legend>
        <button aria-pressed={!n95} onClick={() => setN95(false)}>医用蓝口罩</button>
        <button aria-pressed={n95} onClick={() => setN95(true)}>N95口罩</button>
      </fieldset>}
      <fieldset><legend>城市地标</legend>
        {cities.map(([id, label]) => <button key={id} aria-pressed={city === id}
          onClick={() => setCity(id)}>{label}</button>)}
      </fieldset>
    </main>
  );
}
