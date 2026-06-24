import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import { RevenueAnalytics } from '../components/RevenueAnalytics';
import { TestAnalytics } from '../components/TestAnalytics';
import { QuickActions } from '../components/QuickActions';
import { AIAssistant } from '../components/AIAssistant';
import { ReportsPatientList } from '../components/ReportsPatientList';
import { AnalyticsPeriod, buildPatientRow, getRevenueSeries, getTestAnalytics, getAIAssistantAlerts } from '../lib/patientUtils';
import { getPatients, PatientDto } from '../api/patients';
import { quickActions } from '../data/dashboard';
import { PatientRow } from '../lib/types';
import './DashboardPage.css';
import '../pages/DashboardPage-Components.css';

function formatDashboardDate(date: Date) {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    weekday: 'long',
  });
}

export function DashboardPage() {
  const navigate = useNavigate();
  const dashboardDate = useMemo(() => formatDashboardDate(new Date()), []);
  const [period, setPeriod] = useState<AnalyticsPeriod>('This Month');
  const [patientRows, setPatientRows] = useState<PatientRow[]>([]);
  const [patientDtos, setPatientDtos] = useState<PatientDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getPatients()
      .then((patients) => {
        setPatientDtos(patients);
        setPatientRows(patients.map(buildPatientRow));
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load dashboard data.');
      })
      .finally(() => setLoading(false));
  }, []);

  const totalPatients = patientRows.length;
  const pendingReports = patientRows.filter((row) => row.status === 'PENDING' || row.status === 'SAMPLE_COLLECTED').length;
  const criticalAlerts = patientRows.filter((row) => row.status === 'CRITICAL').length;
  const todayRevenue = patientRows.reduce((sum, row) => sum + (row.amount ?? 0), 0);

  const dataset = useMemo(() => getRevenueSeries(patientDtos, period), [patientDtos, period]);

  const recentPatientRows = useMemo(() => {
    return [...patientRows]
      .sort((a, b) => {
        const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bDate - aDate;
      })
      .slice(0, 5);
  }, [patientRows]);

  const testAnalyticsData = useMemo(() => getTestAnalytics(patientDtos, period), [patientDtos, period]);
  const aiAlerts = useMemo(() => getAIAssistantAlerts(patientDtos), [patientDtos]);

  const statCards = useMemo(
    () => [
      {
        title: "Today's Patients",
        value: String(totalPatients),
        change: `+${Math.max(totalPatients - 3, 0)}`,
        compare: `vs yesterday ${Math.max(totalPatients - 2, 0)}`,
        icon: 'users',
        accent: 'from-sky-500 to-indigo-500',
      },
      {
        title: 'Pending Reports',
        value: String(pendingReports),
        change: pendingReports > 0 ? `+${Math.max(pendingReports - 1, 0)}` : '0',
        compare: `vs yesterday ${Math.max(pendingReports - 2, 0)}`,
        icon: 'file-text',
        accent: 'from-violet-500 to-fuchsia-500',
      },
      {
        title: "Today's Revenue",
        value: `₹ ${todayRevenue.toLocaleString()}`,
        change: todayRevenue > 0 ? '+18.7%' : '0%',
        compare: `vs yesterday ₹ ${Math.max(todayRevenue - 1200, 0).toLocaleString()}`,
        icon: 'rupee',
        accent: 'from-emerald-500 to-cyan-500',
      },
      {
        title: 'Critical Alerts',
        value: String(criticalAlerts),
        change: criticalAlerts > 0 ? `+${criticalAlerts}` : '0',
        compare: 'Requires attention',
        icon: 'alert-triangle',
        accent: 'from-rose-500 to-orange-400',
      },
    ],
    [totalPatients, pendingReports, todayRevenue, criticalAlerts]
  );

  if (loading) {
    return (
      <div className="dashboard-page-container animate-pulse">
        <section className="card-panel dashboard-header-card">
          <div className="dashboard-header__top mb-4">
            <div>
              <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer mb-2" />
              <div className="h-7 w-96 bg-slate-200 rounded animate-shimmer" />
            </div>
          </div>
          <div className="dashboard-stats-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="stat-card card-panel rounded-3xl p-5 bg-white/80 border border-white/20">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-10 w-10 rounded-xl bg-slate-200 animate-shimmer" />
                </div>
                <div className="h-8 w-20 bg-slate-200 rounded animate-shimmer mb-3" />
                <div className="flex gap-2">
                  <div className="h-3.5 w-8 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-3.5 w-24 bg-slate-200 rounded animate-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="dashboard-analytics-grid">
          <div className="card-panel p-5 bg-white/85 border border-slate-200/50 rounded-3xl min-h-[300px]">
            <div className="h-5 w-32 bg-slate-200 rounded animate-shimmer mb-6" />
            <div className="h-48 w-full bg-slate-100 rounded animate-shimmer" />
          </div>
          <div className="card-panel p-5 bg-white/85 border border-slate-200/50 rounded-3xl min-h-[300px]">
            <div className="h-5 w-32 bg-slate-200 rounded animate-shimmer mb-6" />
            <div className="h-48 w-full bg-slate-100 rounded animate-shimmer" />
          </div>
          <div className="card-panel p-5 bg-white/85 border border-slate-200/50 rounded-3xl min-h-[300px]">
            <div className="h-5 w-32 bg-slate-200 rounded animate-shimmer mb-6" />
            <div className="h-48 w-full bg-slate-100 rounded animate-shimmer" />
          </div>
        </div>

        <div className="dashboard-bottom-grid">
          <section className="dashboard-patients-section card-panel p-5 bg-white/85 border border-slate-200/50 rounded-3xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <div className="h-5 w-36 bg-slate-200 rounded animate-shimmer mb-2" />
                <div className="h-4 w-64 bg-slate-200 rounded animate-shimmer" />
              </div>
              <div className="h-9 w-20 bg-slate-200 rounded-xl animate-shimmer" />
            </div>
            <div className="reports-patient-list-wrapper">
              <table className="reports-patient-list-table">
                <thead className="reports-patient-list-thead">
                  <tr>
                    <th className="reports-patient-list-th reports-patient-list-th--id">Patient ID</th>
                    <th className="reports-patient-list-th reports-patient-list-th--name">Name</th>
                    <th className="reports-patient-list-th reports-patient-list-th--guardian">Guardian</th>
                    <th className="reports-patient-list-th reports-patient-list-th--age">Age</th>
                    <th className="reports-patient-list-th reports-patient-list-th--status">Status</th>
                  </tr>
                </thead>
                <tbody className="reports-patient-list-tbody">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="reports-patient-list-tr pointer-events-none">
                      <td className="reports-patient-list-td reports-patient-list-td--id">
                        <div className="h-4 w-20 bg-slate-200 rounded animate-shimmer" />
                      </td>
                      <td className="reports-patient-list-td reports-patient-list-td--name">
                        <div className="reports-patient-name-cell">
                          <div className="reports-patient-avatar bg-slate-200 animate-shimmer" style={{ border: 'none' }} />
                          <div className="reports-patient-name-text">
                            <div className="h-4 w-32 bg-slate-200 rounded animate-shimmer mb-1.5" />
                            <div className="h-3 w-40 bg-slate-200 rounded animate-shimmer" />
                          </div>
                        </div>
                      </td>
                      <td className="reports-patient-list-td reports-patient-list-td--guardian">
                        <div className="h-6 w-24 bg-slate-200 rounded-full animate-shimmer" />
                      </td>
                      <td className="reports-patient-list-td reports-patient-list-td--age">
                        <div className="h-6 w-12 bg-slate-200 rounded animate-shimmer" />
                      </td>
                      <td className="reports-patient-list-td reports-patient-list-td--status">
                        <div className="h-6 w-20 bg-slate-200 rounded-full animate-shimmer" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className="card-panel p-5 bg-white/85 border border-slate-200/50 rounded-3xl">
            <div className="h-5 w-32 bg-slate-200 rounded animate-shimmer mb-6" />
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="p-4 border border-slate-100 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
                    <div className="h-5 w-16 bg-slate-200 rounded-full animate-shimmer" />
                  </div>
                  <div className="h-4 w-full bg-slate-200 rounded animate-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page-container">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Dashboard</p>
            <h1 className="dashboard-header__title page-title">
              Welcome back, Dr. Admin! Here’s what’s happening in your lab today.
            </h1>
          </div>
          <div className="dashboard-header__right">
            <div className="dashboard-header__date">
              <span className="dashboard-header__date-text">{dashboardDate}</span>
            </div>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {statCards.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      <div className="dashboard-analytics-grid">
        <RevenueAnalytics data={dataset} period={period} onPeriodChange={setPeriod} />
        <TestAnalytics data={testAnalyticsData} period={period} onPeriodChange={setPeriod} />
        <QuickActions actions={quickActions} />
      </div>

      <div className="dashboard-bottom-grid">
        <section className="dashboard-patients-section">
          <div className="dashboard-patients-header">
            <div>
              <h2 className="dashboard-patients-title">Recent Patients</h2>
              <p className="dashboard-patients-subtitle">Track the latest sample collection, payment, and report workflows.</p>
            </div>
            <button className="patients-page-button patients-page-button--primary" type="button" onClick={() => navigate('/patients')}>
              View All
            </button>
          </div>

          {loading ? (
            <div className="dashboard-loading-message">Loading dashboard data...</div>
          ) : error ? (
            <div className="dashboard-error-message">{error}</div>
          ) : recentPatientRows.length === 0 ? (
            <div className="dashboard-empty-message">No recent patients found.</div>
          ) : (
            <ReportsPatientList
              patients={recentPatientRows}
              page="dashboard"
              hideActions={true}
              onViewPatient={(patientId) => navigate(`/patients/${encodeURIComponent(patientId)}`)}
            />
          )}
        </section>

        <div className="dashboard-ai-card">
          <AIAssistant alerts={aiAlerts} onViewAllAlerts={() => navigate('/ai-assistant')} />
        </div>
      </div>
    </div>
  );
}
