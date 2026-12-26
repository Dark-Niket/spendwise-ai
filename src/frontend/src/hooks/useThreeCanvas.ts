import { useEffect, useRef } from 'react';

export interface FrameController {
  resize: (w: number, h: number) => void;
  render: () => void;
  dispose: () => void;
  onPointer?: (nx: number, ny: number) => void;
}

/**
 * Mounts a canvas-sized Three.js controller with a visibility-gated RAF loop,
 * ResizeObserver cleanup, and pointer normalisation. Returns the canvas ref.
 */
export function useThreeCanvas(factory: (canvas: HTMLCanvasElement) => FrameController) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const factoryRef = useRef(factory);
  factoryRef.current = factory;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let controller: FrameController;
    try {
      controller = factoryRef.current(canvas);
    } catch {
      // WebGL unavailable (e.g. jsdom or software-disabled browser) — fallback remains visible
      return;
    }

    const parent = canvas.parentElement ?? canvas;
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      controller.resize(rect.width, rect.height);
      controller.render();
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(parent);

    let visible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              if (visible) controller.render();
            },
            { rootMargin: '120px' }
          )
        : null;
    io?.observe(parent);

    let raf = 0;
    const tick = () => {
      if (visible) controller.render();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      if (!controller.onPointer) return;
      const rect = parent.getBoundingClientRect();
      controller.onPointer(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
      );
    };
    parent.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      parent.removeEventListener('pointermove', onMove);
      controller.dispose();
    };
  }, []);

  return canvasRef;
}
