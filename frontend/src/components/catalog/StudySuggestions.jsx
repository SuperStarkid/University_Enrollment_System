import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import StudyTimer from './StudyTimer';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StudySuggestions({ courses, draftCourses = [], onSchedule, studentId }) {
  const [weeks, setWeeks] = useState(12);
  const activeCourses = courses.filter(({ status, duration_hours }) =>
    ['ENROLLED', 'IN_PROGRESS'].includes(status) && Number(duration_hours) > 0);
  const suggestions = activeCourses.length > 0 ? activeCourses : draftCourses;
  const draft = activeCourses.length === 0 && draftCourses.length > 0;
  const timetable = days.map(() => []);
  const plans = suggestions.map((course, index) => {
    const weeklyMinutes = Math.ceil(Number(course.duration_hours) * 60 / weeks);
    const blocks = Math.ceil(weeklyMinutes / 60);
    const minutes = Math.ceil(weeklyMinutes / blocks);
    for (let day = 0; day < days.length; day++) {
      const offset = (day - index % days.length + days.length) % days.length;
      const count = Math.floor(blocks / days.length) + Number(offset < blocks % days.length);
      if (count) timetable[day].push({ course, count, minutes });
    }
    return { course, weeklyMinutes, blocks, minutes };
  });

  return (
    <div className="study-planner-tiles">
      <section className="campus-panel portal-study-suggestions" aria-labelledby="study-suggestions">
        <div className="portal-section-heading">
          <div><h3 id="study-suggestions">{draft ? 'Recommended draft schedule' : 'Weekly study blocks'}</h3>
            <p>{draft ? 'A draft based on the courses you can enroll in.' : 'Estimated from your enrolled courses and the plan length.'}</p></div>
          <label>Plan length
            <select className="portal-filter-control" value={weeks} onChange={(event) => setWeeks(Number(event.target.value))}>
              {[4, 6, 8, 10, 12, 16].map((value) => <option key={value} value={value}>{value} weeks</option>)}
            </select>
          </label>
        </div>
        {suggestions.length === 0 ? <p>Enroll in a course to get study block suggestions.</p> : <>
          <div className="study-week-scroll" role="region" aria-label="Weekly study timetable" tabIndex={0}>
            <div className="study-week">
              {days.map((day, index) => <section key={day}>
                <h4>{day}</h4>
                {timetable[index].map(({ course, count, minutes }) => <button key={course.course_id} type="button"
                  onClick={() => onSchedule(course, minutes, index)}>
                  <span className="portal-course-code">{course.course_code}</span>
                  <span className="campus-number">{count > 1 ? `${count} × ` : ''}{minutes} min</span>
                </button>)}
              </section>)}
            </div>
          </div>
          <ul className="portal-plan-subjects">
            {plans.map(({ course, weeklyMinutes, blocks, minutes }) => <li key={course.course_id}>
              <div><span className="portal-course-code">{course.course_code}</span> <strong>{course.title}</strong></div>
              <span className="campus-number">{course.duration_hours} hrs total · {(weeklyMinutes / 60).toFixed(1)} hrs/week · {blocks} × {minutes} min</span>
              <button type="button" className="campus-secondary-button" onClick={() => onSchedule(course, minutes)}>
                <CalendarPlus size={15} aria-hidden="true" /> Schedule a block
              </button>
            </li>)}
          </ul>
        </>}
      </section>
      <StudyTimer studentId={studentId} />
    </div>
  );
}
