import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Flame, Search } from 'lucide-react';

export function CatalogGraphic() {
  return (
    <div className="feature-graphic feature-catalog" aria-hidden="true">
      <div className="mini-search"><Search size={13} /><span className="mini-search-idle">Search courses</span><span className="mini-query campus-number">CS201</span></div>
      <div className="mini-course-stack">
        {['CS101', 'WEB101', 'CS201'].map((code, index) => (
          <div className="mini-card" data-match={code === 'CS201'} key={code} style={{ '--stack-index': index } as CSSProperties}>
            <span className="portal-course-code">{code}</span><span className="mini-card-line" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MapGraphic() {
  return (
    <div className="feature-graphic feature-map" aria-hidden="true">
      <svg viewBox="0 0 288 112">
        <path pathLength="1" d="M78 56 H114 M174 56 H189 Q202 56 202 43 V31 Q202 20 214 20 H222 M174 56 H189 Q202 56 202 69 V81 Q202 92 214 92 H222" />
        {[
          { x: 18, y: 44, code: 'CS101', delay: '0s' },
          { x: 114, y: 44, code: 'CS201', delay: '.55s' },
          { x: 222, y: 8, code: 'CS302', delay: '1.1s' },
          { x: 222, y: 80, code: 'AI301', delay: '1.35s' },
        ].map(({ x, y, code, delay }) => (
          <g className="mini-map-node" key={code} style={{ '--pulse-delay': delay } as CSSProperties}>
            <rect x={x} y={y} width="60" height="24" rx="6" />
            <text x={x + 30} y={y + 15} textAnchor="middle">{code}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ActivityGraphic() {
  return (
    <div className="feature-graphic feature-activity" aria-hidden="true">
      <div className="mini-heatmap">
        {Array.from({ length: 35 }, (_, index) => (
          <span key={index} data-tone={(index + Math.floor(index / 7)) % 4}
            style={{ '--wave-delay': `${(index % 7 + Math.floor(index / 7)) * .12}s` } as CSSProperties} />
        ))}
      </div>
      <span className="mini-streak"><Flame size={13} /> <span className="campus-number">14</span> Day Streak</span>
    </div>
  );
}

export function CreditGraphic({ reduced }: { reduced: boolean }) {
  return (
    <div className="feature-graphic feature-credits" aria-hidden="true">
      <div className="mini-credit-gauge">
        <svg viewBox="0 0 72 72">
          <circle cx="36" cy="36" r="30" className="mini-ring-track" />
          <motion.circle cx="36" cy="36" r="30" className="mini-ring-progress"
            initial={reduced ? false : { pathLength: 0 }}
            animate={reduced ? { pathLength: .75 } : undefined}
            whileInView={reduced ? undefined : { pathLength: .75 }}
            viewport={{ once: true, amount: .5 }}
            transition={reduced ? { duration: 0 } : { duration: .85, ease: 'easeOut' }} />
        </svg>
        <span className="campus-number">75%</span>
      </div>
      <div className="mini-credit-bars">
        <strong className="campus-number">18 / 24 Credits</strong>
        {[.75, .5].map((width) => (
          <motion.div className="mini-credit-bar" key={width}
            initial={reduced ? false : 'empty'}
            animate={reduced ? 'filled' : undefined}
            whileInView={reduced ? undefined : 'filled'}
            viewport={{ once: true, amount: .5 }}>
            <motion.span variants={{ empty: { scaleX: 0 }, filled: { scaleX: width } }}
              transition={reduced ? { duration: 0 } : { duration: .85, ease: 'easeOut' }} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
