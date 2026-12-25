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

export function BudgetAllocationChart({
  recommendations,
  budget,
}: BudgetAllocationChartProps) {
  const data = [
    ...recommendations.map((rec, index) => ({
      name: rec.masked_creator_id,
      amount: rec.allocation_inr,
      color: index === 0 ? '#3b82f6' : '#475569',
    })),
    ...(budget.remaining_inr > 0
      ? [
          {
            name: 'Buffer',
            amount: budget.remaining_inr,
            color: '#272c35',
          },
        ]
      : []),
  ];

  return (
    <section className="surface" aria-labelledby="budget-chart-heading">
      <div className="section-header">
        <div>
          <h3 id="budget-chart-heading" className="section-title">
            Budget allocation breakdown
          </h3>
          <p className="section-subtitle">
            Simulated creator fee allocation across shortlisted masked creators
          </p>
        </div>
        <span className="meta-tag mono">
          {formatInr(budget.allocated_inr)} / {formatInr(budget.requested_inr)}
        </span>
      </div>

      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(241, 243, 245, 0.06)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#788292', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={{ stroke: 'rgba(241, 243, 245, 0.1)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#788292', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(241, 243, 245, 0.04)' }}
              contentStyle={{
                background: '#11141a',
                border: '1px solid rgba(241, 243, 245, 0.14)',
                borderRadius: '8px',
                color: '#f1f3f5',
                fontSize: '12px',
              }}
              formatter={(value: number) => [formatInr(value), 'Simulated allocation']}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={44}>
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
