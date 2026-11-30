import { CalendarDays, GitBranch, GraduationCap, Search } from 'lucide-react';
import { previewPaths, type PublishedCourse } from './publicCatalog';

export function CatalogGraphic({ courses }: { courses: PublishedCourse[] }) {
  return (
    <div className="feature-graphic feature-catalog" aria-hidden="true">
      <div className="mini-search"><Search size={15} /><span>Search by course code or title</span></div>
      <div className="feature-catalog-list">
        {courses.slice(0, 3).map((course) => <div key={course.course_id} className="feature-catalog-row">
          <span className="portal-course-code">{course.course_code}</span><span>{course.title}</span>
        </div>)}
      </div>
    </div>
  );
}

export function MapGraphic({ courses }: { courses: PublishedCourse[] }) {
  const path = previewPaths(courses)[0]?.slice(0, 3) ?? [];
  return (
    <div className="feature-graphic feature-map" aria-hidden="true">
      <div className="feature-preview-label"><GitBranch size={15} /> Course dependencies</div>
      {path.length > 1 && <div className="feature-path">
        {path.map((course, index) => <span key={course.course_id}>
          {index > 0 && <svg viewBox="0 0 32 12"><path d="M0 6H32" pathLength="1" /></svg>}
          <span className="portal-course-code">{course.course_code}</span>
        </span>)}
      </div>}
    </div>
  );
}

export function ActivityGraphic() {
  return (
    <div className="feature-graphic feature-activity" aria-hidden="true">
      <div className="feature-preview-label"><CalendarDays size={15} /> Weekly timetable</div>
      <div className="feature-week">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => <span key={day}>{day}</span>)}
        <span className="feature-study-session">Study session</span>
      </div>
    </div>
  );
}

export function CreditGraphic() {
  return (
    <div className="feature-graphic feature-credits" aria-hidden="true">
      <div className="feature-preview-label"><GraduationCap size={15} /> Credit requirements</div>
      <ul>{['Core courses', 'Electives', 'Credits remaining'].map((label) => (
        <li key={label}><span>{label}</span><span className="feature-credit-track" /></li>
      ))}</ul>
    </div>
  );
}
