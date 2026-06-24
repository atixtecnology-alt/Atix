import { Bell, Moon, Sun, Search, ChevronDown, Menu } from 'lucide-react';
import { useState } from 'react';

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="topbar">
      {/* Mobile Menu Toggler */}
      <button 
        className="topbar-action-button topbar-menu-toggle xl:hidden" 
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        style={{ marginRight: '0.25rem' }}
      >
        <Menu className="topbar-icon" />
      </button>

      <div className="topbar-search">
        <Search className="topbar-search-icon" />
        <input
          type="search"
          placeholder="Search patients, tests, reports..."
          className="topbar-search-input"
        />
      </div>
      <div className="topbar-actions">
        <button 
          className="topbar-action-button topbar-theme-toggle" 
          type="button"
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => setIsDarkMode(!isDarkMode)}
          aria-label="Toggle theme"
        >
          {isDarkMode ? (
            <Sun className="topbar-icon" />
          ) : (
            <Moon className="topbar-icon" />
          )}
        </button>
        <button 
          className="topbar-action-button topbar-notifications-button" 
          type="button"
          title="Notifications"
          aria-label="View notifications"
        >
          <Bell className="topbar-icon" />
          <span className="topbar-notification-badge">5</span>
        </button>
        <div className="topbar-divider"></div>
        <button 
          className="topbar-profile-button" 
          type="button"
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          aria-label="Profile menu"
          title="Profile options"
        >
          <div className="topbar-profile-avatar">DA</div>
          <div className="topbar-profile-info">
            <p className="topbar-profile-name">Dr. Admin</p>
            <p className="topbar-profile-role">Administrator</p>
          </div>
          <ChevronDown className="topbar-profile-chevron" />
        </button>
      </div>
    </header>
  );
}
