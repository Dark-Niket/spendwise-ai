import { useEffect, useRef } from 'react';
import type { ThemeId } from '../AppShell';
import { useThreeCanvas } from '../../hooks/useThreeCanvas';
import { BudgetEngineScene } from '../../three/BudgetEngineScene';
import { getThreePalette } from '../../three/theme';

interface HeroStageCanvasProps {
  theme: ThemeId;
  scrollProgress: number;
}

export function HeroStageCanvas({ theme, scrollProgress }: HeroStageCanvasProps) {
  const sceneRef = useRef<BudgetEngineScene | null>(null);
  const initialPalette = getThreePalette(theme);

  const canvasRef = useThreeCanvas((canvas) => {
    const controller = new BudgetEngineScene(canvas, initialPalette);
    sceneRef.current = controller;
    return controller;
  });

  useEffect(() => {
    sceneRef.current?.setTheme(getThreePalette(theme));
  }, [theme]);

  useEffect(() => {
    sceneRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  return (
    <div className="hero-3d-stage" aria-label="Interactive 3D SpendWise Campaign Allocation Engine">
      <canvas ref={canvasRef} className="three-canvas-fill" />
      <div className="hero-3d-hud">
        <span className="status-inline">
          <span className="status-dot status-dot-accent" aria-hidden="true" />
          <span className="mono">INTERACTIVE 3D ENGINE · MOVE CURSOR TO INSPECT</span>
        </span>
        <span className="meta-tag mono">PMREM Studio</span>
      </div>
    </div>
  );
}
