import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { campusSpring, CreditBar } from '../ui/motion';
import { courseStatus } from './catalogData';

export function AnimatedCount({ value }) {
  const reduced = useReducedMotion();
  const current = useRef(reduced ? value : (value == null ? null : 0));
  const [display, setDisplay] = useState(current.current);
  useEffect(() => {
    if (reduced || value == null) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const animation = animate(current.current ?? 0, value, { ...campusSpring, onUpdate: (latest) => {
      current.current = Math.max(0, Math.round(latest));
      setDisplay(current.current);
    } });
    return () => animation.stop();
  }, [value, reduced]);
  return <span className="campus-number" aria-label={value == null ? 'Unavailable' : String(value)}>
    <span aria-hidden="true">{display ?? '—'}</span>
  </span>;
}

export function SemesterLoad({ credits, limit, weeklyHours, trackedCredits, onPlan, compact = false }) {
  return (
    <section className={`campus-panel semester-load${compact ? ' is-compact' : ''}`}>
      <h3><Layers size={15} aria-hidden="true" /> Enrolled Credits <span>Estimate</span></h3>
      <strong><AnimatedCount value={credits} />{limit > 0 && <span className="campus-number"> / {limit}</span>} Cr</strong>
      {credits != null && limit > 0 && <CreditBar value={credits} max={limit} label="Estimated enrolled credits against planned limit" />}
      <p><b className="campus-number">{weeklyHours ?? '—'}</b> hrs/week · 12-week estimate</p>
      {!compact && trackedCredits != null && <p className="campus-number">{trackedCredits}{limit > 0 ? ` / ${limit}` : ''} credits tracked in College Tracker</p>}
      <button type="button" onClick={onPlan}>Plan credits <ArrowUpRight size={13} aria-hidden="true" /></button>
    </section>
  );
}

export default function SemesterMetrics({ unlockedCount, courses, onCourse, ...load }) {
  const unlockCounts = new Map();
  for (const course of courses) {
    if (courseStatus(course) !== 'locked') continue;
    const unmet = course.prerequisites.filter((requirement) => requirement.satisfied !== true);
    if (unmet.length === 1 && unmet[0].satisfied === false) {
      const id = unmet[0].prerequisiteCourseId;
      unlockCounts.set(id, (unlockCounts.get(id) ?? 0) + 1);
    }
  }
  const next = courses.filter((course) => ['eligible', 'enrolled'].includes(courseStatus(course)) && unlockCounts.has(course.course_id))
    .sort((left, right) => unlockCounts.get(right.course_id) - unlockCounts.get(left.course_id))[0];
  const reach = next ? unlockCounts.get(next.course_id) : 0;

  return (
    <div className="semester-metrics">
      <section className="campus-panel">
        <h3><span className="semester-status-dot" aria-hidden="true" /> Eligible to Enroll</h3>
        <strong><AnimatedCount value={unlockedCount} /></strong><p>Courses open to you</p>
      </section>
      <SemesterLoad {...load} />
      <section className="campus-panel">
        <h3><Sparkles size={15} aria-hidden="true" /> Next Recommended Unlock</h3>
        {next ? <button type="button" className="semester-next" onClick={() => onCourse(next.course_id)}>
          Complete <span className="portal-course-code">{next.course_code}</span> <ArrowUpRight size={14} aria-hidden="true" />
        </button> : <strong>No single-course unlock</strong>}
        <p>{next ? `${reach} ${reach === 1 ? 'course' : 'courses'} with one prerequisite remaining` : 'Open the prerequisite graph to explore course paths.'}</p>
      </section>
    </div>
  );
}
