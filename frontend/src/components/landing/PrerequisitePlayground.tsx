import { useId, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Check, GitBranch, Lock, Plus } from 'lucide-react';

const spring = { type: 'spring', stiffness: 260, damping: 20 } as const;
const pairs = [
  [{ code: 'CS101', title: 'Programming Fundamentals' }, { code: 'CS201', title: 'Data Structures' }],
  [{ code: 'WEB101', title: 'Web Development' }, { code: 'AI301', title: 'Applied AI' }],
];
const creditsPerCourse = 3;
const creditLimit = pairs.length * 2 * creditsPerCourse;

type Course = (typeof pairs)[number][number];

function Connector({ unlocked }: { unlocked: boolean }) {
  const gradient = useId();
  const path = 'M1 16 H13 Q17 16 19 20 Q21 24 25 24 H39';

  return (
    <svg className="playground-connector" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={gradient}>
          <stop stopColor="#6366f1" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <path d={path} pathLength="100" className="playground-track" data-unlocked={unlocked} />
      {unlocked && <path d={path} pathLength="100" className="playground-beam" stroke={`url(#${gradient})`} />}
    </svg>
  );
}

export default function PrerequisitePlayground({ reduced }: { reduced: boolean }) {
  const [completed, setCompleted] = useState(() => new Set(['CS101']));
  const [hint, setHint] = useState('Select an eligible course to mark it complete.');
  const credits = completed.size * creditsPerCourse;

  const toggleCourse = (course: Course, prerequisite?: Course, dependent?: Course) => {
    if (prerequisite && !completed.has(prerequisite.code)) {
      setHint(`Complete ${prerequisite.code} to unlock ${course.code}.`);
      return;
    }
    const next = new Set(completed);
    if (next.delete(course.code)) {
      if (dependent) next.delete(dependent.code);
      setHint(dependent
        ? `${course.code} is eligible again. ${dependent.code} is now locked.`
        : `${course.code} is eligible again.`);
    } else {
      next.add(course.code);
      setHint(dependent
        ? `${course.code} completed. ${dependent.code} is now eligible.`
        : `${course.code} completed.`);
    }
    setCompleted(next);
  };

  const renderCourse = (course: Course, prerequisite?: Course, dependent?: Course) => {
    const isComplete = completed.has(course.code);
    const isLocked = Boolean(prerequisite && !completed.has(prerequisite.code));
    const status = isComplete ? 'Completed' : isLocked ? 'Locked' : 'Eligible';
    const Icon = isComplete ? Check : isLocked ? Lock : Plus;

    return (
      <motion.button type="button" className="playground-node" aria-pressed={isComplete}
        aria-label={`${course.code}, ${course.title}: ${status}`}
        data-status={status.toLowerCase()}
        whileHover={reduced ? undefined : { y: -2 }}
        whileTap={reduced ? undefined : { scale: .97 }}
        onClick={() => toggleCourse(course, prerequisite, dependent)}>
        <span className="portal-course-code">{course.code}</span>
        <strong>{course.title}</strong>
        <motion.span layout={!reduced} className="playground-status">
          <Icon size={12} aria-hidden="true" /> {status}
        </motion.span>
      </motion.button>
    );
  };

  return (
    <MotionConfig transition={spring}>
      <section className="campus-playground" aria-labelledby="campus-playground-title">
        <header>
          <GitBranch size={17} aria-hidden="true" />
          <h2 id="campus-playground-title">Prerequisite playground</h2>
          <span>Demo</span>
        </header>
        <div className="playground-pairs">
          {pairs.map(([source, target]) => (
            <div className="playground-pair" key={source.code}>
              {renderCourse(source, undefined, target)}
              <Connector unlocked={completed.has(source.code)} />
              {renderCourse(target, source)}
            </div>
          ))}
        </div>
        <footer>
          <div className="playground-credit">
            <span>Completed credits</span>
            <strong className="campus-number" aria-live="polite">{credits} / {creditLimit}</strong>
          </div>
          <div className="playground-progress" role="progressbar" aria-label="Completed demo credits"
            aria-valuenow={credits} aria-valuemin={0} aria-valuemax={creditLimit}>
            <span style={{ width: `${credits / creditLimit * 100}%` }} />
          </div>
          <p role="status">{hint}</p>
        </footer>
      </section>
    </MotionConfig>
  );
}
