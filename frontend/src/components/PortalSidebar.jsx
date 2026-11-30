import { motion, useReducedMotion } from 'framer-motion';
import { campusSpring } from './ui/motion';
import { useAuth } from '../context/AuthContext';

export default function PortalSidebar({ label, navigation, activeTab, onSelect, countTab, count, footer }) {
  const reduced = useReducedMotion();
  const { user } = useAuth();
  return (
    <aside className="portal-sidebar">
      <div className="portal-sidebar-brand">
        <img src="/campus-mark.svg" width="36" height="36" alt="" />
        <span>Campus.</span>
        <span className="portal-role-label campus-number" data-role={user.role}>{user.role}</span>
      </div>
      <nav aria-label={label} className="portal-navigation">
        <p className="portal-navigation-label">{label}</p>
        {navigation.map(({ id, label: title, icon: Icon }) => (
          <button key={id} type="button" className="portal-nav-link"
            aria-current={activeTab === id ? 'page' : undefined} onClick={() => onSelect(id)}>
            {activeTab === id && <motion.span aria-hidden="true" className="portal-nav-indicator"
              layoutId={reduced ? undefined : 'activeNavIndicator'} transition={campusSpring} />}
            <Icon size={16} aria-hidden="true" />
            <span>{title}</span>
            {id === countTab && <span className="portal-nav-count">{count}</span>}
          </button>
        ))}
      </nav>
      <div className="portal-sidebar-footer">
        {footer}
        <div className="portal-sidebar-profile">
          <span className="portal-profile-initial" aria-hidden="true">{user.fullName?.[0] || 'C'}</span>
          <div><strong>{user.fullName}</strong><span className="campus-number">{user.profile?.rollNumber || user.profile?.employeeId}</span></div>
        </div>
      </div>
    </aside>
  );
}
