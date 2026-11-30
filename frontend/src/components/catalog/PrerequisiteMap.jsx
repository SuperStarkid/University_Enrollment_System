import { useId, useLayoutEffect, useRef, useState } from 'react';
import { courseStatus, prerequisiteTiers } from './catalogData';

const tierLabel = (index) => ['Foundation', 'Core', 'Advanced'][index] ?? `Advanced · Tier ${index + 1}`;

export default function PrerequisiteMap({ courses, visibleCourses, onCourseSelected }) {
  const { tiers, unresolved } = prerequisiteTiers(courses);
  const visibleIds = new Set(visibleCourses.map(({ course_id }) => course_id));
  const canvas = useRef(null);
  const [edges, setEdges] = useState([]);
  const gradientId = useId();

  useLayoutEffect(() => {
    const surface = canvas.current;
    const measure = () => {
      const bounds = surface.getBoundingClientRect();
      const nodes = new Map([...surface.querySelectorAll('[data-course-node]')].map((node) =>
        [node.dataset.courseNode, node.getBoundingClientRect()]));
      setEdges(courses.flatMap((course) => course.prerequisites.flatMap((requirement) => {
        const source = nodes.get(String(requirement.prerequisiteCourseId));
        const target = nodes.get(String(course.course_id));
        if (!source || !target || source.right >= target.left) return [];
        const x1 = source.right - bounds.left;
        const y1 = (source.top + source.bottom) / 2 - bounds.top;
        const x2 = target.left - bounds.left;
        const y2 = (target.top + target.bottom) / 2 - bounds.top;
        const mx = (x1 + x2) / 2;
        return [{ id: `${requirement.prerequisiteCourseId}-${course.course_id}`, open: requirement.satisfied === true,
          path: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}` }];
      })));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    surface.querySelectorAll('[data-course-node]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [courses]);

  const renderCourse = (course) => (
    <li key={course.course_id}>
      <button type="button" data-course-node={course.course_id} data-match={visibleIds.has(course.course_id)}
        className="portal-graph-node" onClick={() => onCourseSelected(course.course_id)}>
        <span className="portal-course-code">{course.course_code}</span>
        <span className="portal-eligibility" data-status={courseStatus(course)}>{courseStatus(course)}</span>
        <strong>{course.title}</strong>
        {course.prerequisites.length > 0 && <small>Requires {course.prerequisites.map(({ courseCode }) => courseCode).join(', ')}</small>}
      </button>
    </li>
  );

  return (
    <div className="portal-map">
      <p>Select a course to view its syllabus and enrollment options. Filters highlight matches.</p>
      <div className="portal-graph-scroll" tabIndex={0} role="region" aria-label="Scrollable prerequisite graph">
        <div ref={canvas} className="portal-graph-canvas">
          <svg aria-hidden="true" className="portal-graph-edges">
            <defs><linearGradient id={gradientId}><stop stopColor="#6366f1" /><stop offset="100%" stopColor="#10b981" /></linearGradient></defs>
            {edges.map(({ id, path, open }) => <g key={id}>
              <path d={path} className="campus-beam-track" data-locked={!open} />
              {open && <path d={path} pathLength="100" className="campus-beam" stroke={`url(#${gradientId})`} />}
            </g>)}
          </svg>
          {tiers.map((tier, index) => <section className="portal-graph-tier" key={tier[0].course_id} aria-label={tierLabel(index)}>
            <h2>{tierLabel(index)}</h2><ul>{tier.map(renderCourse)}</ul>
          </section>)}
          {unresolved.length > 0 && <section className="portal-graph-tier" aria-label="Circular prerequisites">
            <h2>Circular prerequisites</h2><ul>{unresolved.map(renderCourse)}</ul>
          </section>}
        </div>
      </div>
    </div>
  );
}
