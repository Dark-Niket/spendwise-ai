import { useEffect, useRef } from 'react';
import type { ThemeId } from '../AppShell';
import { useThreeCanvas } from '../../hooks/useThreeCanvas';
import { AgentModuleScene, type AgentModuleId } from '../../three/AgentModuleScene';
import { getThreePalette } from '../../three/theme';

interface AgentInspectorCanvasProps {
  agentId: AgentModuleId;
  theme: ThemeId;
}

function AgentCanvasInner({ agentId, theme }: AgentInspectorCanvasProps) {
  const sceneRef = useRef<AgentModuleScene | null>(null);
  const initialPalette = getThreePalette(theme);

  const canvasRef = useThreeCanvas((canvas) => {
    const controller = new AgentModuleScene(canvas, agentId, initialPalette);
    sceneRef.current = controller;
    return controller;
  });

  useEffect(() => {
    sceneRef.current?.setTheme(getThreePalette(theme));
  }, [theme]);

  return <canvas ref={canvasRef} className="three-canvas-fill" />;
}

export function AgentInspector3D({ agentId, theme }: AgentInspectorCanvasProps) {
  return (
    <div className="agent-3d-viewport" aria-label={`3D hardware module for ${agentId}`}>
      {/* Single keyed canvas so previous WebGL context disposes cleanly on agent switch */}
      <AgentCanvasInner key={agentId} agentId={agentId} theme={theme} />
      <div className="agent-3d-caption mono">
        {agentId === 'trend-scout' && 'MODULE 01 // SIGNAL SWEEP ARRAY'}
        {agentId === 'influencer-intel' && 'MODULE 02 // QUANTILE INFERENCE BLADE'}
        {agentId === 'campaign-auditor' && 'MODULE 03 // CALIBRATED AUDIT PRISM'}
      </div>
    </div>
  );
}
