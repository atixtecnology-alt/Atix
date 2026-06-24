import { ArrowRight, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import './AIAssistant.css';

interface AIAssistantProps {
  alerts: { title: string; subtitle: string; severity: string }[];
  onViewAllAlerts?: () => void;
}

const severityIcons: Record<string, JSX.Element> = {
  warning: <AlertTriangle className="h-4 w-4" />,
  info: <ShieldAlert className="h-4 w-4" />,
  success: <CheckCircle2 className="h-4 w-4" />,
  danger: <AlertTriangle className="h-4 w-4" />,
};

export function AIAssistant({ alerts, onViewAllAlerts }: AIAssistantProps) {
  return (
    <section className="dashboard-ai-assistant-card">
      <div className="dashboard-ai-assistant-card__header">
        <div className="dashboard-ai-assistant-card__info">
          <h2 className="dashboard-ai-assistant-card__title">AI Assistant</h2>
          <p className="dashboard-ai-assistant-card__subtitle">Smart lab alerts and workflow intelligence.</p>
        </div>
        <span className="dashboard-ai-assistant-card__badge">AI</span>
      </div>
      <div className="dashboard-ai-alert-list">
        {alerts.map((alert) => (
          <button
            key={alert.title}
            type="button"
            className={`dashboard-ai-alert-item ${alert.severity}`}
            onClick={onViewAllAlerts}
          >
            <div className="dashboard-ai-alert-item__row">
              <div className="dashboard-ai-alert-item__content">
                <span className="dashboard-ai-alert-item__icon">{severityIcons[alert.severity]}</span>
                <span className="dashboard-ai-alert-item__title">{alert.title}</span>
              </div>
              <span className="dashboard-ai-alert-item__time">Now</span>
            </div>
            <p className="dashboard-ai-alert-item__message">{alert.subtitle}</p>
          </button>
        ))}
      </div>
      <button className="dashboard-ai-assistant-card__cta-button" type="button" onClick={onViewAllAlerts}>
        View All Alerts <ArrowRight className="dashboard-ai-assistant-card__cta-icon" />
      </button>
    </section>
  );
}
