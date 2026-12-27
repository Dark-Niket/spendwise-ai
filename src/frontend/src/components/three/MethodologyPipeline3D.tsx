import { useEffect, useRef } from 'react';
import type { ThemeId } from '../AppShell';
import { useThreeCanvas } from '../../hooks/useThreeCanvas';
import {
  MethodologyPipelineScene,
  type MethodologyStageIndex,
} from '../../three/MethodologyPipelineScene';
import { getThreePalette } from '../../three/theme';

interface MethodologyPipeline3DProps {
  activeStage: MethodologyStageIndex;
  theme: ThemeId;
}

export function MethodologyPipeline3D({ activeStage, theme }: MethodologyPipeline3DProps) {
  const controllerRef = useRef<MethodologyPipelineScene | null>(null);

  const canvasRef = useThreeCanvas((canvas) => {
    const scene = new MethodologyPipelineScene(canvas, getThreePalette(theme));
    scene.setStage(activeStage);
    controllerRef.current = scene;
    return scene;
  });

  useEffect(() => {
    controllerRef.current?.setStage(activeStage);
  }, [activeStage]);

  useEffect(() => {
    controllerRef.current?.updateTheme(getThreePalette(theme));
  }, [theme]);

  return (
    <div className="methodology-3d-shell liquid-glass-panel">
      <div className="methodology-3d-topbar">
        <span
          className="status-inline mono"
          style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}
        >
          <span className="status-dot status-dot-accent" aria-hidden="true" />
          Interactive 3D Methodology Schematic
        </span>
        <span className="mono" style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
          Move pointer to inspect · Select stage to focus
        </span>
      </div>
      <div className="methodology-3d-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="three-canvas"
          aria-label="Interactive 3D schematic of the 4-stage SpendWise campaign planning methodology"
        />
      </div>
    </div>
  );
}
