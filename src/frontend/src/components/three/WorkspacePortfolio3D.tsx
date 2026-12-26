import { useEffect, useRef, useState } from 'react';
import type { ThemeId } from '../AppShell';
import { useThreeCanvas } from '../../hooks/useThreeCanvas';
import { PortfolioBarsScene } from '../../three/PortfolioBarsScene';
import { getThreePalette } from '../../three/theme';
import type { CreatorRecommendation } from '../../types/api';
import { formatInr } from '../../lib/formatters';

interface WorkspacePortfolio3DProps {
  theme: ThemeId;
  recommendations: CreatorRecommendation[];
  scrollProgress: number;
}

export function WorkspacePortfolio3D({
  theme,
  recommendations,
  scrollProgress,
}: WorkspacePortfolio3DProps) {
  const sceneRef = useRef<PortfolioBarsScene | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const initialPalette = getThreePalette(theme);

  const canvasRef = useThreeCanvas((canvas) => {
    const controller = new PortfolioBarsScene(canvas, initialPalette, recommendations);
    sceneRef.current = controller;
    return controller;
  });

  useEffect(() => {
    sceneRef.current?.setTheme(getThreePalette(theme));
  }, [theme]);

  useEffect(() => {
    sceneRef.current?.setRecommendations(recommendations);
  }, [recommendations]);

  useEffect(() => {
    sceneRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  useEffect(() => {
    sceneRef.current?.setHoveredIndex(hoveredIdx);
  }, [hoveredIdx]);

  const activeCreator =
    hoveredIdx >= 0 && hoveredIdx < recommendations.length ? recommendations[hoveredIdx] : null;

  return (
    <section className="surface workspace-3d-panel" aria-label="Interactive 3D Portfolio Allocation">
      <div className="section-header" style={{ marginBottom: '8px' }}>
        <div>
          <h3 className="section-title">3D Portfolio Allocation &amp; Confidence Sleeves</h3>
          <p className="section-subtitle">
            Inner glowing cores show allocated INR share; translucent sleeves represent calibrated
            view intervals
          </p>
        </div>
        <span className="meta-tag mono">
          {activeCreator
            ? `${activeCreator.masked_creator_id} · ${formatInr(activeCreator.allocation_inr)}`
            : `${recommendations.length} Creators · Hover chips or tilt stage`}
        </span>
      </div>

      <div className="workspace-3d-viewport">
        <canvas ref={canvasRef} className="three-canvas-fill" />
      </div>

      <div className="workspace-3d-chips" role="list" aria-label="Highlight creator in 3D">
        {recommendations.slice(0, 8).map((rec, idx) => (
          <button
            key={rec.masked_creator_id}
            type="button"
            className={`btn btn-sm mono ${hoveredIdx === idx ? 'btn-primary' : ''}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(-1)}
            onFocus={() => setHoveredIdx(idx)}
            onBlur={() => setHoveredIdx(-1)}
          >
            {rec.masked_creator_id} · {formatInr(rec.allocation_inr)}
          </button>
        ))}
      </div>
    </section>
  );
}
