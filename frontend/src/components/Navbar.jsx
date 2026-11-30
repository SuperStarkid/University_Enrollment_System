import { LogOut, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ contextLabel, term, onSearch, shortcutLabel, portalLabel = 'Student Portal' }) {
  const { user, logout } = useAuth();

  return (
    <header className="portal-header bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
      <div className="portal-header-inner">
        <div className="flex items-center gap-2">
          <div className="portal-header-brand flex items-center gap-2">
            <img src="/campus-mark.svg" width="34" height="34" alt="" /><strong>Campus.</strong>
          </div>
          {contextLabel && <div className="portal-breadcrumb" aria-label="Current view">
            <span>{portalLabel}</span><span aria-hidden="true">/</span><strong>{contextLabel}</strong>
            {term && <span className="portal-term-pill" title={term}>{term}</span>}
          </div>}
          <div className="portal-header-actions flex items-center gap-2">
            {onSearch && <button type="button" className="portal-command-trigger" aria-label="Search courses & prerequisites"
              aria-keyshortcuts="Meta+K Control+K" onClick={onSearch}>
              <Search size={16} aria-hidden="true" /><span>Search courses &amp; prereqs…</span><kbd>{shortcutLabel}</kbd>
            </button>}
            <span className="portal-id-pill campus-number" title={user.fullName}>
              {user.profile?.rollNumber || user.profile?.employeeId || user.role}
            </span>
            <ThemeToggle className="campus-auth-theme" />
            <button type="button" onClick={logout} className="portal-logout" aria-label="Logout" title="Log out">
              <LogOut size={15} aria-hidden="true" /><span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
