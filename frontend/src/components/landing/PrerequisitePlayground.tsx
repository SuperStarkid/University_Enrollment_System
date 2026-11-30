import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, GitBranch, Lock, Plus, RotateCcw } from 'lucide-react';
import { campusTransition, CreditBar } from '../ui/motion';
import { previewPaths, type PublishedCourse } from './publicCatalog';

type Props = { reduced: boolean; courses: PublishedCourse[]; status: 'loading' | 'ready' | 'error'; retry: () => void };

function Connector({ unlocked }: { unlocked: boolean }) {
  const path = 'M20 0V8Q20 14 26 14H36';

  return (
    <svg className="playground-connector" viewBox="0 0 40 20" aria-hidden="true">
      <path d={path} pathLength="1" className="playground-track" data-unlocked={unlocked} />
      {unlocked && <path d={path} pathLength="1" className="playground-beam" />}
    </svg>
  );
}

function PlaygroundPath({ path, reduced }: { path: PublishedCourse[]; reduced: boolean }) {
  const [completed, setCompleted] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const total = completed.length;

  function toggleCourse(course: PublishedCourse, index: number) {
    if (index > total) {
      setHint(`Complete ${path[total].course_code} to continue along this path.`);
      return;
    }
    const wasComplete = completed.includes(course.course_id);
    setCompleted(wasComplete ? completed.slice(0, index) : [...completed, course.course_id]);
    const next = path[index + 1];
    setHint(wasComplete ? `${course.course_code} and any later courses were reset.`
      : next ? `${course.course_code} completed. ${next.course_code} is now available in the preview.`
        : `${course.course_code} completed. You reached the end of this path.`);
  }

  return (
    <>
      <ol className="playground-pairs">
        {path.map((course, index) => {
          const isComplete = completed.includes(course.course_id);
          const isLocked = index > total;
          const status = isComplete ? 'Completed' : isLocked ? 'Locked' : 'Available';
          const Icon = isComplete ? Check : isLocked ? Lock : Plus;
          return <li key={course.course_id}>
            {index > 0 && <Connector unlocked={!isLocked} />}
            <motion.button type="button" className="playground-node" aria-pressed={isComplete}
              aria-label={`${course.course_code}, ${course.title}: ${status}`}
              data-status={isComplete ? 'completed' : isLocked ? 'locked' : 'eligible'}
              transition={campusTransition}
              whileHover={reduced ? undefined : { y: -2 }}
              whileTap={reduced ? undefined : { scale: .985 }}
              onClick={() => toggleCourse(course, index)}>
              <span className="portal-course-code">{course.course_code}</span>
              <strong>{course.title}</strong>
              <span className="playground-status"><Icon size={13} aria-hidden="true" /> {status}</span>
            </motion.button>
          </li>;
        })}
      </ol>
      <footer>
        <div className="playground-credit">
          <span>Courses completed in this preview</span>
          <strong className="campus-number">{total} / {path.length}</strong>
        </div>
        <CreditBar value={total} max={path.length} label="Completed preview courses" />
        <p role="status">{hint || 'Select an available course to see what it unlocks.'}</p>
        <button type="button" className="playground-reset" onClick={() => {
          setCompleted([]);
          setHint('Preview reset.');
        }}><RotateCcw size={13} aria-hidden="true" /> Reset preview</button>
      </footer>
    </>
  );
}

export default function PrerequisitePlayground({ reduced, courses, status, retry }: Props) {
  const paths = previewPaths(courses);
  const [index, setIndex] = useState(0);
  const path = paths[index] ?? paths[0];

  return (
    <section className="campus-playground" aria-labelledby="campus-playground-title">
      <header>
        <GitBranch size={18} aria-hidden="true" />
        <div><h2 id="campus-playground-title">Prerequisite playground</h2><p>Try a path from the course catalog.</p></div>
        {status === 'ready' && path && <span>Live catalog</span>}
      </header>
      {status === 'loading' ? <p className="playground-message" role="status">Loading published courses…</p>
        : status === 'error' ? <div className="playground-message" role="alert">The catalog preview is unavailable. <button type="button" onClick={retry}>Retry</button></div>
        : !path ? <p className="playground-message">No published linear course paths to preview.</p>
        : <>
          {paths.length > 1 && <label className="playground-path-picker">Path to
            <select value={paths.indexOf(path)} onChange={(event) => setIndex(Number(event.target.value))}>
              {paths.map((option, optionIndex) => <option key={option.at(-1)?.course_id} value={optionIndex}>{option.at(-1)?.course_code}</option>)}
            </select>
          </label>}
          <PlaygroundPath key={path.at(-1)?.course_id} path={path} reduced={reduced} />
        </>}
    </section>
  );
}
