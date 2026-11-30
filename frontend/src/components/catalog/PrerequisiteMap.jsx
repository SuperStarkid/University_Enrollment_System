import { ArrowDown, ArrowRight } from 'lucide-react';
import { prerequisiteTiers } from './catalogData';

export default function PrerequisiteMap({ courses, visibleCourses, onCourseSelected }) {
  const { tiers, unresolved } = prerequisiteTiers(courses);
  const visibleIds = new Set(visibleCourses.map(({ course_id }) => course_id));

  const renderCourse = (course) => (
    <li key={course.course_id} className="portal-map-node" data-match={visibleIds.has(course.course_id)}>
      <button type="button" className="portal-map-course" onClick={() => onCourseSelected(course.course_code)}>
        <span className="portal-course-code">{course.course_code}</span>
        <strong>{course.title}</strong>
      </button>
      {course.prerequisites.length > 0 && (
        <div className="portal-course-status">
          <ArrowRight size={14} aria-hidden="true" />
          <span>Requires</span>
          {course.prerequisites.map((prerequisite) => (
            <button key={prerequisite.prerequisiteCourseId} type="button" className="portal-prerequisite-badge"
              onClick={() => onCourseSelected(prerequisite.courseCode)}>
              {prerequisite.courseCode}
            </button>
          ))}
        </div>
      )}
    </li>
  );

  return (
    <div className="portal-map">
      <p>Courses are grouped by prerequisite depth. Filters highlight matches. Select a course or prerequisite to open it in the catalog.</p>
      {tiers.map((tier, index) => (
        <section key={tier[0].course_id} aria-label={index === 0 ? 'Starting courses' : `Prerequisite tier ${index}`}>
          {index > 0 && <ArrowDown className="portal-map-arrow" size={17} aria-hidden="true" />}
          <h2>{index === 0 ? 'Starting courses' : `Prerequisite tier ${index}`}</h2>
          <ul className="portal-catalog-grid">{tier.map(renderCourse)}</ul>
        </section>
      ))}
      {unresolved.length > 0 && (
        <section aria-label="Circular prerequisite chains">
          <h2>Circular prerequisite chains</h2>
          <ul className="portal-catalog-grid">{unresolved.map(renderCourse)}</ul>
        </section>
      )}
    </div>
  );
}
