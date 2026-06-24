import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './TestAnalytics.css';
import { TimePeriodSelect } from './SelectVariants';

interface TestAnalyticsProps {
  data: { name: string; value: number; label: string; color: string }[];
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

export function TestAnalytics({ data, period, onPeriodChange }: TestAnalyticsProps) {
  const totalTests = data.reduce((sum, entry) => sum + Number(entry.label || 0), 0);

  return (
    <section className="dashboard-test-analytics-card">
      <div className="dashboard-test-analytics-card__header">
        <div>
          <h2 className="dashboard-test-analytics-card__title">Test Analytics</h2>
          <p className="dashboard-test-analytics-card__subtitle">Test categories and total volume.</p>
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

      <div className="dashboard-test-analytics-card__grid">
        <div className="dashboard-test-analytics-card__pie-container">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" innerRadius={62} outerRadius={96} paddingAngle={4}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="dashboard-test-analytics-card__center-label">
            <span className="dashboard-test-analytics-card__center-label-text">Total</span>
            <span className="dashboard-test-analytics-card__center-label-value">{totalTests.toLocaleString()}</span>
          </div>
        </div>

        <div className="dashboard-test-analytics-card__legend">
          {data.map((item) => (
            <div key={item.name} className="dashboard-test-analytics-card__legend-item">
              <div className="dashboard-test-analytics-card__legend-item-row">
                <div className="dashboard-test-analytics-card__legend-item-left">
                  <span className="dashboard-test-analytics-card__color-dot" style={{ backgroundColor: item.color }} />
                  <div>
                    <h3 className="dashboard-test-analytics-card__legend-item-label">{item.name}</h3>
                    <p className="dashboard-test-analytics-card__legend-item-description">{item.label} tests</p>
                  </div>
                </div>
                <span className="dashboard-test-analytics-card__legend-item-value">{item.value}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
