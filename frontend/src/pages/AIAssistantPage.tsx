import { useEffect, useState } from 'react';
import { Sparkles, Zap, ClipboardList } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import './AIAssistantPage.css';
import { getPatients } from '../api/patients';
import { getAIAssistantAlerts, getAIAssistantRecommendations } from '../lib/patientUtils';

const defaultRecommendedActions = [
  'Review critical reports from last hour',
  'Approve pending AI-assisted interpretations',
  'Validate patient identifiers for sample batch #42',
];

const alertTypeClass = {
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700',
  critical: 'bg-fuchsia-100 text-fuchsia-700',
  info: 'bg-sky-100 text-sky-700',
};

export function AIAssistantPage() {
  const [alerts, setAlerts] = useState<{ title: string; detail: string; type: string }[]>([]);
  const [recommendedActions, setRecommendedActions] = useState<string[]>(defaultRecommendedActions);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAssistantData = async () => {
    setLoading(true);
    setError(null);
    try {
      const patients = await getPatients();
      setAlerts(getAIAssistantAlerts(patients));
      setRecommendedActions(getAIAssistantRecommendations(patients));
    } catch (err: any) {
      setError(err?.message || 'Unable to load AI alerts.');
      setAlerts([
        { title: 'Unable to refresh AI data', detail: 'Using the latest cached diagnostics instead.', type: 'warning' },
      ]);
      setRecommendedActions(defaultRecommendedActions);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssistantData();
  }, []);

  return (
    <div className="ai-assistant-shell">
      {(() => {
        const alertCount = alerts.length;
        const criticalCount = alerts.filter(a => a.type === 'critical').length;
        
        const statCards = [
          {
            title: 'Total Alerts',
            value: String(alertCount),
            change: '+2',
            compare: 'today',
            icon: 'alert-triangle',
            accent: 'from-blue-500 to-indigo-500',
          },
          {
            title: 'Critical',
            value: String(criticalCount),
            change: criticalCount > 0 ? '+' + criticalCount : '+0',
            compare: 'requires attention',
            icon: 'alert-triangle',
            accent: 'from-red-500 to-pink-500',
          },
          {
            title: 'Recommendations',
            value: String(recommendedActions.length),
            change: '+1',
            compare: 'new actions',
            icon: 'file-text',
            accent: 'from-emerald-500 to-cyan-500',
          },
          {
            title: 'Accuracy',
            value: '96.4%',
            change: '+2.3%',
            compare: 'this week',
            icon: 'users',
            accent: 'from-violet-500 to-fuchsia-500',
          },
        ];

        return (
          <section className="card-panel dashboard-header-card">
            <div className="dashboard-header__top">
              <div>
                <p className="dashboard-header__label">AI Assistant</p>
                <h1 className="dashboard-header__title page-title">
                  AI insights and recommendations
                </h1>
              </div>
            </div>

            <div className="dashboard-stats-grid">
              {statCards.map((card, index) => (
                <StatCard key={card.title} index={index} card={card} />
              ))}
            </div>
          </section>
        );
      })()}


      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="card-panel rounded-[28px] border border-white/20 bg-white/80 p-6 shadow-glass">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Latest Alerts</h2>
              <p className="text-sm text-slate-600">AI recommendations requiring your review.</p>
            </div>
            <Sparkles className="text-slate-500" />
          </div>
          <div className="mt-6 space-y-4">
            {error ? (
              <article className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">AI data is unavailable</h3>
                    <p className="text-sm text-slate-600">{error}</p>
                  </div>
                  <div className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">WARNING</div>
                </div>
              </article>
            ) : alerts.length === 0 ? (
              <article className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">Scanning for AI alerts</h3>
                    <p className="text-sm text-slate-600">Please wait while the AI assistant generates insights.</p>
                  </div>
                  <div className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">INFO</div>
                </div>
              </article>
            ) : (
              alerts.map((alert) => (
                <article key={alert.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-950">{alert.title}</h3>
                      <p className="text-sm text-slate-600">{alert.detail}</p>
                    </div>
                    <div className={`rounded-full px-3 py-1 text-xs font-semibold ${alertTypeClass[alert.type as keyof typeof alertTypeClass]}`}>
                      {alert.type.toUpperCase()}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <aside className="card-panel rounded-[28px] border border-white/20 bg-white/80 p-6 shadow-glass">
          <h2 className="text-xl font-semibold text-slate-950">Recommended Actions</h2>
          <p className="text-sm text-slate-600 mt-1">Suggested tasks to keep lab operations smooth.</p>
          <ul className="mt-5 space-y-3">
            {recommendedActions.map((action) => (
              <li key={action} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <ClipboardList className="inline-block mr-3 align-text-bottom" />
                {action}
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-3xl bg-slate-950 p-4 text-white">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em]"><Zap className="h-4 w-4" /> AI Status</div>
            <p className="mt-2 text-sm leading-6">AI assistant is monitoring the lab pipeline and will surface urgent findings automatically.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

