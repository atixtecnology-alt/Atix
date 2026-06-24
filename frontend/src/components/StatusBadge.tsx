import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Package,
  Search,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import './StatusBadge.css';

const statusMap: Record<string, { label: string; icon: JSX.Element; className: string }> = {
  pending: { label: 'Pending', icon: <AlertTriangle />, className: 'status-badge--pending' },
  'in-progress': { label: 'In progress', icon: <Loader2 />, className: 'status-badge--in-progress' },
  submitted: { label: 'Submitted', icon: <Send />, className: 'status-badge--submitted' },
  'in-review': { label: 'In review', icon: <Search />, className: 'status-badge--in-review' },
  success: { label: 'Success', icon: <CheckCircle2 />, className: 'status-badge--success' },
  paid: { label: 'Paid', icon: <CheckCircle2 />, className: 'status-badge--success' },
  unpaid: { label: 'Unpaid', icon: <CreditCard />, className: 'status-badge--unpaid' },
  partial: { label: 'Partial', icon: <CreditCard />, className: 'status-badge--partial' },
  overdue: { label: 'Overdue', icon: <AlertCircle />, className: 'status-badge--overdue' },
  failed: { label: 'Failed', icon: <XCircle />, className: 'status-badge--failed' },
  expired: { label: 'Expired', icon: <Clock />, className: 'status-badge--expired' },
  'report-ready': { label: 'Report Ready', icon: <CheckCircle2 />, className: 'status-badge--success' },
  'sample-collected': { label: 'Sample Collected', icon: <Package />, className: 'status-badge--collected' },
  critical: { label: 'Critical', icon: <AlertTriangle />, className: 'status-badge--critical' },
  'in-stock': { label: 'In stock', icon: <ShieldCheck />, className: 'status-badge--success' },
  'low-stock': { label: 'Low stock', icon: <AlertTriangle />, className: 'status-badge--pending' },
  completed: { label: 'Completed', icon: <CheckCircle2 />, className: 'status-badge--success' },
  cancelled: { label: 'Cancelled', icon: <XCircle />, className: 'status-badge--cancelled' },
  active: { label: 'Active', icon: <CheckCircle2 />, className: 'status-badge--success' },
  'on-duty': { label: 'On Duty', icon: <Activity />, className: 'status-badge--in-progress' },
  'in-surgery': { label: 'In Surgery', icon: <AlertTriangle />, className: 'status-badge--overdue' },
  offline: { label: 'Offline', icon: <Clock />, className: 'status-badge--expired' },
};

function normalizeStatus(value: string) {
  return value.toLowerCase().replace(/[_\s]+/g, '-');
}

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = normalizeStatus(status);
  const badge = statusMap[normalized] ?? {
    label: status,
    icon: <Activity />,
    className: 'status-badge--default',
  };

  return (
    <span className={`status-badge ${badge.className}`}>
      <span className="status-badge__icon">{badge.icon}</span>
      <span>{badge.label}</span>
    </span>
  );
}
