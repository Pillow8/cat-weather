import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { gateBreeds, isGateBreed } from '../../domain/gateBreeds';
import { PET_BREEDS } from '../../domain/petCatalog';
import { PetStage } from '../pet/PetStage';
import { makeMockSnapshot } from '../previewWeather';
import { SceneBackdrop } from '../pet/SceneBackdrop';
import { ShowcaseGallery } from '../ShowcaseGallery';
import { Pet3DGatePreview } from '../Pet3DGatePreview';

it('keeps every gallery thumbnail in the SVG shell', () => {
  const html = renderToStaticMarkup(<ShowcaseGallery />);
  expect(html.match(/class="pet-stage-svg"/g)).toHaveLength(103);
  expect(html).not.toContain('<canvas');
});

it('offers the complete catalog and a single usable stage before WebGL starts', () => {
  expect(gateBreeds).toHaveLength(12);
  expect(PET_BREEDS.map(p => p.id).filter(isGateBreed)).toEqual(gateBreeds);
  const html = renderToStaticMarkup(<Pet3DGatePreview />);
  expect(html.match(/class="pet-stage-frame"/g)).toHaveLength(1);
  expect(html.match(/aria-pressed=/g)).toHaveLength(12 + 6 + 9 + 1);
  for (const label of ['无衣裸宠','下雪·羽绒背心','下雨·奶油雨披','刮风·鼠尾草防风衣','晴晒·草帽墨镜',
    '猫咪 6 类','狗狗 6 类','污染·医用蓝 / N95','23:30 夜间趴睡','北京','上海','巴黎','东京','成都']) expect(html).toContain(label);
  for (const { name } of PET_BREEDS) expect(html).toContain(name);
  expect(html).toContain('摸摸大橘猫，当前穿着面包羽绒服、毛线帽');
});

it.each(['snowy', 'rainy', 'stormy', 'windy', 'sunny_night'] as const)('keeps only sky behind WebGL for %s', backdrop => {
  const layer = (skyOnly: boolean) => renderToStaticMarkup(
    <svg><SceneBackdrop backdrop={backdrop} landmark="beijing" skyOnly={skyOnly} /></svg>,
  );
  expect(layer(true)).toContain('linearGradient');
  expect(layer(true)).not.toMatch(/<(path|circle|ellipse|line |polygon)/);
  expect(layer(false)).toContain('<path');
});

it.each(gateBreeds)('keeps the %s SVG fallback available with both mask colors', breedId => {
  for (const [aqi, color] of [[120, '#7CC4EA'], [185, '#5E9EC7']] as const) {
    const html = renderToStaticMarkup(<PetStage enable3D breedId={breedId} mood="foggy"
      snapshot={makeMockSnapshot({ temp: 12, aqi })} />);
    expect(html).toContain(color);
    expect(html).not.toContain('<canvas');
  }
});
