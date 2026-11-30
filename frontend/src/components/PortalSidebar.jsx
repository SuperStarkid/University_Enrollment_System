export default function PortalSidebar({ label, navigation, activeTab, onSelect, countTab, count }) {
  return (
    <aside className="portal-sidebar">
      <div className="portal-sidebar-brand">
        <img src="/campus-mark.svg" width="36" height="36" alt="" />
        <span>Campus.</span>
      </div>
      <nav aria-label={label} className="portal-navigation">
        <p className="portal-navigation-label">{label}</p>
        {navigation.map(({ id, label: title, icon: Icon }) => (
          <button key={id} type="button" className="portal-nav-link"
            aria-current={activeTab === id ? 'page' : undefined} onClick={() => onSelect(id)}>
            <Icon size={16} aria-hidden="true" />
            <span>{title}</span>
            {id === countTab && <span className="portal-nav-count">{count}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}
