import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BudgetSummary, CreatorRecommendation } from '../../types/api';
import { formatInr } from '../../lib/formatters';

interface BudgetAllocationChartProps {
  recommendations: CreatorRecommendation[];
  budget: BudgetSummary;
}

const CHART_COLORS = ['#6366f1', '#3b82f6', '#22d3ee', '#38bdf8', '#818cf8', '#0ea5e9', '#60a5fa'];

export function BudgetAllocationChart({
  recommendations,
  budget,
}: BudgetAllocationChartProps) {
  const data = [
    ...recommendations.map((rec, index) => ({
      name: rec.masked_creator_id,
      amount: rec.allocation_inr,
      share:
        budget.requested_inr > 0
          ? Math.round((rec.allocation_inr / budget.requested_inr) * 100)
          : 0,
      color: CHART_COLORS[index % CHART_COLORS.length],
    })),
    ...(budget.remaining_inr > 0
      ? [
          {
            name: 'Unallocated Buffer',
            amount: budget.remaining_inr,
            share:
              budget.requested_inr > 0
                ? Math.round((budget.remaining_inr / budget.requested_inr) * 100)
                : 0,
            color: '#475569',
          },
        ]
      : []),
  ];

  return (
    <section className="card" aria-labelledby="budget-chart-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div>
          <h3 id="budget-chart-heading" className="section-title" style={{ marginBottom: '2px' }}>
            Budget Allocation Breakdown
          </h3>
          <p className="section-subtitle">
            Simulated creator fee allocation across shortlisted masked creators
          </p>
        </div>
        <span className="badge badge-cyan mono">
          {formatInr(budget.allocated_inr)} / {formatInr(budget.requested_inr)}
        </span>
      </div>

      <div style={{ width: '100%', height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 10, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(148, 163, 184, 0.24)' }}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(148, 163, 184, 0.24)' }}
              tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
              contentStyle={{
                background: '#0d1426',
                border: '1px solid rgba(148, 163, 184, 0.28)',
                borderRadius: '10px',
                color: '#f1f5f9',
                fontSize: '13px',
              }}
              formatter={(value: number) => [formatInr(value), 'Simulated Allocation']}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
