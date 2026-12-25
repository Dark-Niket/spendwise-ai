import { Check, Download, Eye, Save } from 'lucide-react';
import type { ApprovalStatus, PlanResponse } from '../../types/api';
import { sanitizeCsvCell } from '../../lib/formatters';

interface PlanActionsBarProps {
  plan: PlanResponse;
  approvalStatus: ApprovalStatus;
  onApprove: () => void;
  onSaveSession: () => void;
  onOpenEvidence: () => void;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function PlanActionsBar({
  plan,
  approvalStatus,
  onApprove,
  onSaveSession,
  onOpenEvidence,
}: PlanActionsBarProps) {
  const handleExportCsv = () => {
    const headers = [
      'masked_creator_id',
      'category',
      'allocation_inr',
      'assumed_fee_per_post_inr_simulated',
      'deliverables',
      'predicted_views_low',
      'predicted_views_point',
      'predicted_views_high',
      'target_label',
      'confidence',
      'audit_risk_level',
    ];
    const rows = plan.recommendations.map((rec) =>
      [
        rec.masked_creator_id,
        rec.category,
        rec.allocation_inr,
        rec.assumed_fee_per_post_inr,
        rec.deliverables,
        rec.predicted_views.low,
        rec.predicted_views.point,
        rec.predicted_views.high,
        rec.predicted_views.target_label,
        rec.confidence,
        rec.audit.risk_level,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    triggerDownload(`spendwise-plan-${plan.campaign_id}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    triggerDownload(
      `spendwise-plan-${plan.campaign_id}.json`,
      JSON.stringify(plan, null, 2),
      'application/json'
    );
  };

  return (
    <section
      aria-label="Plan actions"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        paddingBottom: '12px',
        borderBottom: '1px solid var(--border-hairline)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <span className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {plan.campaign_id}
        </span>
        <span
          className={`meta-tag ${
            approvalStatus === 'approved'
              ? 'meta-tag-success'
              : approvalStatus === 'saved'
                ? 'meta-tag-accent'
                : ''
          }`}
        >
          Status: {approvalStatus.toUpperCase()}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm" onClick={onOpenEvidence}>
          <Eye size={14} strokeWidth={1.5} aria-hidden="true" />
          Inspect 3-Agent Evidence
        </button>
        <button type="button" className="btn btn-sm" onClick={onSaveSession}>
          <Save size={14} strokeWidth={1.5} aria-hidden="true" />
          Save Session
        </button>
        <button type="button" className="btn btn-sm" onClick={handleExportCsv}>
          <Download size={14} strokeWidth={1.5} aria-hidden="true" />
          Export CSV
        </button>
        <button type="button" className="btn btn-sm" onClick={handleExportJson}>
          <Download size={14} strokeWidth={1.5} aria-hidden="true" />
          Export JSON
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={onApprove}
          disabled={approvalStatus === 'approved'}
        >
          <Check size={14} strokeWidth={1.5} aria-hidden="true" />
          {approvalStatus === 'approved' ? 'Approved' : 'Approve Plan'}
        </button>
      </div>
    </section>
  );
}
