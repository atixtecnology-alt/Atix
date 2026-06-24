import { StatCard } from '../components/StatCard';
import './SystemLogsPage.css';

const logs = [
  { time: '06:41 PM', event: 'User login', user: 'admin@lab.com', details: 'Successful authentication from 192.168.1.21' },
  { time: '06:37 PM', event: 'Report update', user: 'dr.neha@lab.com', details: 'Updated report RPT-2024-12568 status to Completed' },
  { time: '06:20 PM', event: 'Inventory sync', user: 'system', details: 'Reagent stock levels updated for 14 items' },
  { time: '05:58 PM', event: 'Patient created', user: 'reception@lab.com', details: 'New patient PT-2025-0006 registered' },
  { time: '05:40 PM', event: 'Failed login', user: 'guest@lab.com', details: 'Invalid password attempt from 192.168.1.37' },
];

export function SystemLogsPage() {
  const statCards = [
    {
      title: 'Total Events',
      value: String(logs.length),
      change: '+12',
      compare: 'today',
      icon: 'file-text',
      accent: 'from-blue-500 to-indigo-500',
    },
    {
      title: 'User Actions',
      value: String(logs.filter(l => l.event !== 'system').length),
      change: '+5',
      compare: 'this session',
      icon: 'users',
      accent: 'from-emerald-500 to-cyan-500',
    },
    {
      title: 'System Updates',
      value: '3',
      change: '+1',
      compare: 'automatic',
      icon: 'users',
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      title: 'Errors',
      value: '1',
      change: '-2',
      compare: 'resolved',
      icon: 'alert-triangle',
      accent: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <div className="system-logs-shell">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">System Logs</p>
            <h1 className="dashboard-header__title page-title">
              View audit records and events
            </h1>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {statCards.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      <section className="card-panel rounded-[28px] border border-white/20 bg-white/80 p-6 shadow-glass">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Recent Events</h2>
            <p className="text-sm text-slate-600">Audit trail for security and operational monitoring.</p>
          </div>
          <div className="flex gap-3">
            <button className="patients-page-button" type="button">Export CSV</button>
            <button className="patients-page-button" type="button">Clear Filters</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-3 pr-6">Time</th>
                <th className="py-3 pr-6">Event</th>
                <th className="py-3 pr-6">User</th>
                <th className="py-3 pr-6">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {logs.map((log) => (
                <tr key={`${log.time}-${log.event}`}>
                  <td className="py-4 pr-6 font-medium text-slate-900">{log.time}</td>
                  <td className="py-4 pr-6 text-slate-900">{log.event}</td>
                  <td className="py-4 pr-6 text-slate-600">{log.user}</td>
                  <td className="py-4 pr-6 text-slate-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

