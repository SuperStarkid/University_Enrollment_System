import { useListFocus } from '@astryxdesign/core/hooks';
import { motion, useReducedMotion } from 'framer-motion';

export const campusSpring = { type: 'spring', stiffness: 260, damping: 20 };
/** @type {import('framer-motion').Transition} */
export const campusTransition = { duration: .32, ease: [.22, .68, .26, 1] };
export const entrance = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: campusTransition },
};
export const sequence = { visible: { transition: { staggerChildren: .075 } } };

export function MotionSegments({ label, layoutId, value, options, onChange, disabled }) {
  const reduced = useReducedMotion();
  const { listRef, handleKeyDown } = useListFocus({ itemSelector: 'button', orientation: 'horizontal' });
  return (
    <div ref={listRef} onKeyDown={handleKeyDown} className="portal-view-switch campus-motion-segments"
      role="group" aria-label={label}>
      {options.map(({ id, label: title, icon: Icon }) => (
        <button type="button" key={id} aria-pressed={value === id} disabled={disabled} onClick={() => onChange(id)}>
          {value === id && <motion.span className="campus-segment-indicator" layoutId={reduced ? undefined : layoutId} transition={campusSpring} />}
          <span>{Icon && <Icon size={15} aria-hidden="true" />}{title}</span>
        </button>
      ))}
    </div>
  );
}

export function CreditBar({ value, max, label }) {
  const reduced = useReducedMotion();
  const width = Math.min(100, Math.max(0, value / Math.max(1, max) * 100));
  return (
    <div className="campus-credit-bar" role="progressbar" aria-label={label} aria-valuemin={0}
      aria-valuemax={Math.max(1, max)} aria-valuenow={Math.min(value, Math.max(1, max))}>
      <motion.span initial={false} animate={{ width: `${width}%` }} transition={reduced ? { duration: 0 } : campusSpring} />
    </div>
  );
}

export function ProgressRing({ value, label }) {
  const reduced = useReducedMotion();
  return (
    <div className="campus-progress-ring" role="img" aria-label={`${label}: ${value}%`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" />
        <motion.circle cx="24" cy="24" r="20" initial={false} animate={{ pathLength: Math.min(1, Math.max(0, value / 100)) }}
          transition={reduced ? { duration: 0 } : campusSpring} />
      </svg>
      <span className="campus-number">{value}%</span>
    </div>
  );
}
