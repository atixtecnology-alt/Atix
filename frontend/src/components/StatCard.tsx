import { motion } from 'framer-motion';
import { FileText, Users, AlertTriangle, IndianRupee, CheckCircle, Package, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import './StatCard.css';

const iconMap: Record<string, JSX.Element> = {
  users: <Users className="stat-card__icon-svg" />,
  'file-text': <FileText className="stat-card__icon-svg" />,
  'dollar-sign': <IndianRupee className="stat-card__icon-svg" />,
  'rupee': <IndianRupee className="stat-card__icon-svg" />,
  'check-circle': <CheckCircle className="stat-card__icon-svg" />,
  'alert-triangle': <AlertTriangle className="stat-card__icon-svg" />,
  package: <Package className="stat-card__icon-svg" />,
  clock: <Clock className="stat-card__icon-svg" />,
};

interface StatCardProps {
  index: number;
  card: {
    title: string;
    value: string;
    change: string;
    compare: string;
    icon: string;
    accent: string;
  };
}

const cardClassNameMap: Record<string, string> = {
  "Today's Patients": 'patients-card',
  'Pending Reports': 'reports-card',
  "Today's Revenue": 'revenue-card',
  'Critical Alerts': 'alerts-card',
  // Patients page specific cards
  'Total Patients': 'patients-page-total-patients-card',
  'New This Month': 'patients-page-new-month-card',
  'Pending Samples': 'patients-page-pending-samples-card',
  'Active Cases': 'patients-page-active-cases-card',
};

// Helper function to extract numeric value
function extractNumber(value: string): number {
  const cleaned = value.replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
}

// Counter component
function CounterValue({ value }: { value: string }) {
  const [displayValue, setDisplayValue] = useState('0');
  const targetNumber = extractNumber(value);
  const hasRupee = value.includes('₹');

  useEffect(() => {
    const duration = 2000; // 2 seconds
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(targetNumber * progress);
      setDisplayValue(current.toLocaleString());

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [targetNumber]);

  if (hasRupee) {
    return <>₹{displayValue}</>;
  }

  return <>{displayValue}</>;
}

export function StatCard({ index, card }: StatCardProps) {
  const cardRootClass = cardClassNameMap[card.title] ?? 'kpi-card';

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={cardRootClass}
    >
      <p className="kpi-card__title">{card.title}</p>
      <div className="kpi-card__meta-row">
        <div className="kpi-card__meta">
          <h3 className="kpi-card__value">
            <CounterValue value={card.value} />
          </h3>
          <span className={`kpi-card__change ${card.change.startsWith('+') ? 'positive' : 'negative'}`}>
            {card.change}
          </span>
        </div>
        <div className={`kpi-card__icon ${card.accent}`}>
          {iconMap[card.icon]}
        </div>
      </div>
      <p className="kpi-card__compare">{card.compare}</p>
    </motion.article>
  );
}
