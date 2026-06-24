import { PlusCircle, ClipboardList, IndianRupee, FileText, Package, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './QuickActions.css';

const iconMap: Record<string, { element: JSX.Element; color: string }> = {
  'New Patient': { element: <PlusCircle className="h-5 w-5" />, color: 'icon-blue' },
  'Test Entry': { element: <ClipboardList className="h-5 w-5" />, color: 'icon-purple' },
  Billing: { element: <IndianRupee className="h-5 w-5" />, color: 'icon-green' },
  Reports: { element: <FileText className="h-5 w-5" />, color: 'icon-orange' },
  'Sample Tracking': { element: <Package className="h-5 w-5" />, color: 'icon-pink' },
  'Add Doctor': { element: <UserPlus className="h-5 w-5" />, color: 'icon-cyan' },
};

export interface QuickAction {
  title: string;
  icon: string;
  width?: string;
  height?: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export function QuickActions({ actions }: QuickActionsProps) {
  const navigate = useNavigate();
  const actionRoutes: Record<string, string> = {
    'New Patient': '/patients/new',
    'Test Entry': '/test-entry',
    Billing: '/generate-bill',
    Reports: '/reports',
    'Sample Tracking': '/sample-tracking',
    'Add Doctor': '/doctors',
  };

  return (
    <section className="dashboard-quick-actions-card">
      <h2 className="dashboard-quick-actions-card__title">Quick Actions</h2>
      <p className="dashboard-quick-actions-card__subtitle">Access the most frequent lab workflows instantly.</p>
      <div className="dashboard-quick-actions-card__grid">
        {actions.map((action) => (
          <button
            key={action.title}
            type="button"
            style={{ width: action.width ?? '100%', height: action.height ?? '72px' }}
            className="dashboard-quick-actions-card__button"
            onClick={() => navigate(actionRoutes[action.title] ?? '/')}
          >
            <span className={`dashboard-quick-actions-card__button-icon-container ${iconMap[action.icon].color}`}>
              {iconMap[action.icon].element}
            </span>
            <span className="dashboard-quick-actions-card__button-text">{action.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
