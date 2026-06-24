import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <section className="card-panel not-found-page-card rounded-[28px] border border-white/20 bg-white/70 p-6 shadow-glass backdrop-blur-xl">
      <h1 className="page-title text-2xl font-semibold text-slate-950">Page Not Found</h1>
      <p className="page-description mt-3 text-sm text-slate-600">The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="mt-4 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
        Back to Dashboard
      </Link>
    </section>
  );
}

