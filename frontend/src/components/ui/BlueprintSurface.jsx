export default function BlueprintSurface({ as: Tag = 'section', className = '', children, ...props }) {
  return (
    <Tag className={`blueprint-surface ${className}`} {...props}>
      <svg className="blueprint-pathways" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <path d="M-32 532H268C365 532 371 409 467 409H647C742 409 748 284 844 284H1472" />
        <path d="M-32 570H310C411 570 418 473 514 473H717C803 473 807 382 897 382H1153C1262 382 1257 273 1362 273H1472" />
        <path className="blueprint-path-accent" d="M667 620V560C667 493 744 497 744 431V352C744 289 818 281 818 218V181C818 106 897 106 897 37V-22" />
        <path d="M980 620V529C980 450 1055 453 1055 376V273C1055 194 1147 192 1147 112V-22" />
        <circle cx="467" cy="409" r="4" />
        <circle cx="897" cy="382" r="4" />
        <circle cx="1055" cy="273" r="4" />
        <circle cx="818" cy="181" r="4" />
      </svg>
      {children}
    </Tag>
  );
}
