import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PetSceneState } from '../../domain/petSceneState';
import { SceneBackdrop } from '../pet/SceneBackdrop';
import { createDiorama } from './diorama';

interface Props {
  scene: PetSceneState;
  paused: boolean;
  className: string;
  placeholder: ReactNode;
  fallback: ReactNode;
}

export default function PetStage3D({ scene, paused, className, placeholder, fallback }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<ReturnType<typeof createDiorama> | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const current = useRef({ scene, paused });

  useEffect(() => {
    current.current = { scene, paused };
    live.current?.update(scene, paused);
  }, [scene, paused]);

  useEffect(() => {
    if (failed) return;
    let cancelled = false;
    // Skip StrictMode's probe mount before acquiring the WebGL context.
    queueMicrotask(() => {
      if (cancelled || !canvas.current) return;
      const fail = () => { if (!cancelled) setFailed(true); };
      try {
        live.current = createDiorama(canvas.current, fail, () => { if (!cancelled) setReady(true); });
        live.current.update(current.current.scene, current.current.paused);
      } catch {
        fail();
      }
    });
    return () => {
      cancelled = true;
      live.current?.dispose();
      live.current = null;
    };
  }, [failed]);

  if (failed) return fallback;
  return (
    <>
      {ready ? (
        <svg className={className} viewBox="0 0 280 200" fill="none" role="img" aria-label={scene.ariaLabel}>
          <SceneBackdrop skyOnly backdrop={scene.wardrobe.backdrop} isNight={scene.isNight}
            landmark={scene.landmark} hasRainPoncho={scene.wardrobe.rainPoncho} />
        </svg>
      ) : placeholder}
      <canvas ref={canvas} className="pet-canvas" aria-hidden="true" data-ready={ready} />
    </>
  );
}
