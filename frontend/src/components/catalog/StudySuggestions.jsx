import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';

export default function StudySuggestions({ courses, onSchedule }) {
  const [weeks, setWeeks] = useState(12);
  const activeCourses = courses.filter(({ status, duration_hours }) =>
    ['ENROLLED', 'IN_PROGRESS'].includes(status) && Number(duration_hours) > 0
  );

  return (
    <section className="campus-panel portal-study-suggestions" aria-labelledby="study-suggestions">
      <div className="portal-section-heading">
        <div>
          <h3 id="study-suggestions">Weekly study blocks</h3>
          <p>Estimates use each enrolled course’s published hours. Adjust the number of weeks to fit your schedule.</p>
        </div>
        <label>Plan length
          <select className="portal-filter-control" value={weeks} onChange={(event) => setWeeks(Number(event.target.value))}>
            {[4, 6, 8, 10, 12, 16].map((duration) => <option key={duration} value={duration}>{duration} weeks</option>)}
          </select>
        </label>
      </div>
      {activeCourses.length === 0 ? <p>Enroll in a course to get study block suggestions.</p> : (
        <ul className="portal-plan-subjects">
          {activeCourses.map((course) => {
            const weeklyMinutes = Math.ceil(Number(course.duration_hours) * 60 / weeks);
            const blocks = Math.ceil(weeklyMinutes / 60);
            const minutes = Math.ceil(weeklyMinutes / blocks);
            return (
              <li key={course.course_id}>
                <div><span className="portal-course-code">{course.course_code}</span> <strong>{course.title}</strong></div>
                <span className="campus-number">{blocks} × {minutes} min/week</span>
                <button type="button" className="campus-secondary-button" onClick={() => onSchedule(course, minutes)}>
                  <CalendarPlus size={15} aria-hidden="true" /> Schedule a block
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
