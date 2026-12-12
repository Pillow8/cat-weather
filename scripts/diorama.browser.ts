import { createDiorama } from '../src/components/pet3d/diorama';
import { gateBreeds } from '../src/domain/gateBreeds';
import { resolvePetSceneState } from '../src/domain/petSceneState';
import { DAY_MS, makeMockSnapshot, SLEEP_MS } from '../src/components/previewWeather';

if (document.hidden) document.addEventListener('visibilitychange', run, { once: true });
else run();

function run() {
  // Advance one request at a time to capture the actual WebGL submission before swap.
  const requestFrame = window.requestAnimationFrame;
  let frame: FrameRequestCallback;
  window.requestAnimationFrame = fn => { frame = fn; return 1; };
  const button = document.body.appendChild(document.createElement('button'));
  const canvas = button.appendChild(document.createElement('canvas'));
  const width = 490, height = 350;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  canvas.width = width;
  canvas.height = height;
  const live = createDiorama(canvas, () => { throw Error('WebGL failed'); }, () => {});
  const cases = [
    ['snowy', { temp: -3 }, 'beijing'],
    ['rainy', { temp: 16, wind: 36 }, 'shanghai'],
    ['windy', { temp: 13, wind: 37 }, 'paris'],
    ['sunny_day', { temp: 26, uv: 8 }, 'tokyo'],
    ['foggy', { temp: 12, aqi: 120 }, 'chengdu'],
    ['foggy', { temp: 12, aqi: 185 }, 'shanghai'],
    ['sunny_night', { temp: 17, isDay: false }, 'london'],
    ['stormy', { temp: 6, aqi: 180 }, 'guangzhou'],
    ['rainy', { temp: 1 }, 'shenzhen'],
    ['sunny_day', { temp: 33 }, 'new-york'],
    ['snowy', { temp: -3, isDay: false }, 'chengdu'],
    ['snowy', { temp: -3 }, 'chengdu'],
    ['rainy', { temp: 1, isDay: false }, 'chengdu', DAY_MS],
    ['cloudy', { temp: 21 }, 'beijing'],
    ['sunny_night', { temp: 17, isDay: false }, 'shanghai'],
    ['sunny_night', { temp: 17, isDay: false }, 'tokyo'],
    ['snowy', { temp: -3, aqi: 120, isDay: false }, 'chengdu', DAY_MS],
    ['rainy', { temp: 2, aqi: 120, isDay: false }, 'chengdu', DAY_MS],
  ] as const;
  const selected = new URLSearchParams(location.search).get('case');
  const counts = [];
  let time = 1;
  for (const [row, [mood, weather, landmarkOverride, timeOverride]] of cases.entries()) {
    if (selected !== null && row !== Number(selected)) continue;
    const sheet = document.createElement('canvas');
    sheet.width = 4 * width;
    sheet.height = height * Math.ceil(gateBreeds.length / 4);
    const ctx = sheet.getContext('2d')!;
    document.body.append(sheet);
    const snapshot = makeMockSnapshot(weather);
    const nowMs = timeOverride ?? (snapshot.current.isDay ? DAY_MS : SLEEP_MS);
    for (const [index,breedId] of gateBreeds.entries()) {
      const col = index % 4, line = Math.floor(index / 4);
      const scene = resolvePetSceneState({ breedId, snapshot, mood, nowMs, landmarkOverride, unclothed: mood === 'cloudy' });
      live.update(scene,false);
      button.click();
      frame!(time += 32);
      const calls = Number(canvas.dataset.drawCalls), triangles = Number(canvas.dataset.triangles);
      if (!(calls > 0 && calls <= 30 && triangles > 0 && triangles <= 40000)) {
        throw Error([breedId,mood,landmarkOverride,calls,triangles].join());
      }
      counts.push({ breedId, mood, landmarkOverride, calls, triangles });
      ctx.fillStyle = scene.isNight ? '#444962' : mood === 'snowy' ? '#CBDBEB' : '#F6EBDD';
      ctx.fillRect(col*width,line*height,width,height);
      ctx.drawImage(canvas,col*width,line*height,width,height);
      ctx.fillStyle = scene.isNight ? 'white' : '#473940';
      ctx.font = '16px system-ui';
      ctx.fillText(breedId + ' · ' + mood + ' · ' + landmarkOverride, col*width+8, line*height+19);
      ctx.fillText(calls + ' / ' + triangles, col*width+357, line*height+19);
    }
  }
  window.requestAnimationFrame = requestFrame;
  live.dispose();
  button.remove();
  document.getElementById('result')!.textContent = counts.length + ' passed · peak ' +
    Math.max(...counts.map(row => row.calls)) + ' calls · ' +
    Math.max(...counts.map(row => row.triangles)) + ' triangles';
}
