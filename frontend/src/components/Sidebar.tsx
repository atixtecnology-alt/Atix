import { Activity, AlertTriangle, Archive, BarChart3, Brain, CreditCard, FileText, Monitor, Package, Settings2, User, User2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import logo from '../assets/logo/atix-logo.svg';
import { NavLink } from 'react-router-dom';
import { getRoutePath } from '../pages/routes';

const iconMap: Record<string, JSX.Element> = {
  Dashboard: <Activity className="sidebar-item-icon" />, 
  Patients: <User className="sidebar-item-icon" />, 
  'Test Entry': <FileText className="sidebar-item-icon" />, 
  Reports: <FileText className="sidebar-item-icon" />, 
  Billing: <CreditCard className="sidebar-item-icon" />, 
  Doctors: <User2 className="sidebar-item-icon" />, 
  'Sample Tracking': <Package className="sidebar-item-icon" />, 
  Analytics: <BarChart3 className="sidebar-item-icon" />, 
  'AI Assistant': <Brain className="sidebar-item-icon" />, 
  Inventory: <Archive className="sidebar-item-icon" />, 
  Settings: <Settings2 className="sidebar-item-icon" />, 
  'Users & Roles': <Monitor className="sidebar-item-icon" />, 
  'System Logs': <AlertTriangle className="sidebar-item-icon" />, 
};

interface SidebarProps {
  links: string[];
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ links, isOpen, onClose }: SidebarProps) {
  const [imgError, setImgError] = useState(false);
  const filteredLinks = links.filter(
    (l) => !['Users & Roles', 'System Logs'].includes(l)
  );
  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div 
          className="sidebar-mobile-backdrop xl:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : 'hidden xl:flex'}`}>
        <div className="sidebar-logo">
          {!imgError ? (
            <img src={logo} alt="Atix" className="sidebar-logo__img" onError={() => setImgError(true)} />
          ) : (
            <>
              <div className="sidebar-logo__mark">
                <span>A</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-950">Axis</p>
                <p className="text-[0.7rem] text-slate-500">Pathology LIS</p>
              </div>
            </>
          )}
          {/* Close button for mobile */}
          <button 
            type="button" 
            className="sidebar-close-btn xl:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="sidebar-menu">
          {filteredLinks.map((link) => (
            <motion.div key={link} whileHover={{ x: 4 }}>
              <NavLink
                to={getRoutePath(link)}
                className={({ isActive }) =>
                  `sidebar-item group ${isActive ? 'bg-slate-950 text-white shadow-soft hover:bg-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`inline-flex sidebar-item-icon-wrapper items-center justify-center rounded-2xl ${isActive ? 'bg-slate-800/90 text-sky-300' : 'bg-slate-100 text-slate-500'}`}>
                      {iconMap[link] ?? <Activity className="sidebar-item-icon" />}
                    </span>
                    <span>{link}</span>
                  </>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-footer__status">
            <div>
              <p className="text-[0.65rem] font-medium text-slate-700">License</p>
              <p className="mt-1 text-[9px] text-slate-500">Pro edition</p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-semibold text-emerald-700">Active</span>
          </div>
          <div className="mt-2 space-y-1 text-[0.75rem] text-slate-600">
            <p>Expires: 24 Dec 2026</p>
            <p>Devices: 2 / 5</p>
          </div>
          <div className="sidebar-footer__progress">
            <div className="sidebar-footer__progress-fill" />
          </div>
        </div>
      </aside>
    </>
  );
}
