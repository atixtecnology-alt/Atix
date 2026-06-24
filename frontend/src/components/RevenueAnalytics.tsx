import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import './RevenueAnalytics.css';
import { TimePeriodSelect } from './SelectVariants';

interface RevenueAnalyticsProps {
  data: { day: string; value: number }[];
  period: 'This Week' | 'This Month' | 'This Quarter';
  onPeriodChange: (period: 'This Week' | 'This Month' | 'This Quarter') => void;
}

const periodMapping: Record<string, 'This Week' | 'This Month' | 'This Quarter'> = {
  'week': 'This Week',
  'month': 'This Month',
  'quarter': 'This Quarter',
};

const reversePeriodMapping: Record<'This Week' | 'This Month' | 'This Quarter', string> = {
  'This Week': 'week',
  'This Month': 'month',
  'This Quarter': 'quarter',
};

export function RevenueAnalytics({ data, period, onPeriodChange }: RevenueAnalyticsProps) {

  return (
    <section className="dashboard-revenue-chart-card">
      <div className="dashboard-revenue-chart-card__header">
        <div>
          <h2 className="dashboard-revenue-chart-card__title">Revenue Analytics</h2>
          <p className="dashboard-revenue-chart-card__subtitle">Revenue performance across lab services.</p>
        </div>
        <TimePeriodSelect
          options={[
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
            { value: 'quarter', label: 'This Quarter' },
          ]}
          value={reversePeriodMapping[period]}
          onChange={(value) => {
            const mappedPeriod = periodMapping[String(value)] || 'This Week';
            onPeriodChange(mappedPeriod);
          }}
          size="md"
          isClearable={false}
        />
      </div>
      <div className="dashboard-revenue-chart-card__chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 18, left: -8, bottom: 6 }}>
            <CartesianGrid strokeDasharray="6 12" stroke="#cbd5e145" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 18,
                border: '1px solid rgba(148,163,184,0.16)',
                background: 'rgba(255,255,255,0.96)',
                color: '#0f172a',
                boxShadow: '0 20px 60px rgba(15,23,42,0.1)',
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3B82F6"
              strokeWidth={4}
              dot={{ fill: '#ffffff', stroke: '#3B82F6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              fillOpacity={1}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
