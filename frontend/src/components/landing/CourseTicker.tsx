import { CircleCheck, Lock, Pause, Play } from 'lucide-react';

const sampleCourses = [
  { code: 'CS101', name: 'Programming Fundamentals' },
  { code: 'MATH201', name: 'Linear Algebra' },
  { code: 'CS302', name: 'Distributed Systems', requires: 'CS201' },
  { code: 'AI401', name: 'Deep Learning', requires: 'MATH201' },
];

export default function CourseTicker({ paused, reduced, onToggle }: {
  paused: boolean; reduced: boolean; onToggle: () => void;
}) {
  return (
    <section className="course-ticker" aria-label="Sample courses">
      <div className="ticker-window" tabIndex={paused || reduced ? 0 : undefined}
        role="region" aria-label="Scrollable sample course list">
        <div className="ticker-track">
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} aria-hidden={duplicate || undefined} className="ticker-list">
              {sampleCourses.map(({ code, name, requires }) => (
                <li key={code}>
                  <span className="portal-course-code">{code}</span>
                  <span>{name}</span>
                  <span className="ticker-status" data-locked={Boolean(requires)}>
                    {requires ? <Lock size={12} aria-hidden="true" /> : <CircleCheck size={13} aria-hidden="true" />}
                    {requires ? `Requires ${requires}` : 'Eligible'}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {!reduced && <button type="button" className="ticker-toggle" onClick={onToggle}
        aria-label={paused ? 'Resume decorative motion' : 'Pause decorative motion'}
        title={paused ? 'Resume decorative motion' : 'Pause decorative motion'}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>}
    </section>
  );
}
