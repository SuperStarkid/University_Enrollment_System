import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle, Lock } from 'lucide-react';
import api from '../../api/client';
import { courseStatus } from './catalogData';
import CampusDialog from '../ui/CampusDialog';

export default function CourseDrawer({ course, onClose, onEnroll, enrolling, enrolled, onResume, onPrerequisite, error }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const status = enrolled ? 'enrolled' : courseStatus(course);

  useEffect(() => {
    const controller = new AbortController();
    api.get(`/courses/${course.course_id}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setResult(data.success ? data : { failed: true }); })
      .catch(() => { if (!controller.signal.aborted) setResult({ failed: true }); });
    return () => controller.abort();
  }, [course.course_id, attempt]);

  return (
    <CampusDialog title="Course syllabus" id="portal-course-drawer" drawer onClose={onClose}>
      <div className="portal-drawer-content">
        <div><span className="portal-course-code">{course.course_code}</span>
          <span className="portal-eligibility" data-status={status}>{status === 'eligible' ? 'Eligible' : status === 'enrolled' ? 'Enrolled' : status === 'locked' ? 'Locked' : 'Checking eligibility'}</span>
        </div>
        <h3>{course.title}</h3>
        <p className="campus-number">{course.duration_hours} hrs · {course.difficulty_level}</p>
        <p>{result?.course?.syllabus_text || course.description}</p>
        {course.prerequisites.length > 0 && <section>
          <h4>Prerequisites</h4>
          <ul>{course.prerequisites.map((item) => (
            <li key={item.prerequisiteCourseId}><button type="button" className="portal-prerequisite-badge campus-number"
              data-satisfied={item.satisfied} onClick={() => onPrerequisite(item.courseCode)}>
              {item.satisfied ? <CheckCircle size={13} aria-hidden="true" /> : <Lock size={13} aria-hidden="true" />}
              {item.courseCode} · {item.minScorePercentage}%
            </button></li>
          ))}</ul>
        </section>}
        {!result && <p role="status">Loading syllabus…</p>}
        {result?.failed && <p role="alert">Syllabus unavailable. <button type="button" onClick={() => { setResult(null); setAttempt((value) => value + 1); }}>Retry</button></p>}
        {result?.modules?.length > 0 && <section>
          <h4>Modules</h4>
          <ol>{result.modules.map((module) => <li key={module.module_id}>{module.title}</li>)}</ol>
        </section>}
      </div>
      <footer className="portal-drawer-actions">
        {error && <p role="alert">{error}</p>}
        {status === 'eligible' && <button type="button" className="campus-primary-button" disabled={enrolling !== null}
          onClick={onEnroll}>Enroll Course <ArrowRight size={15} className="campus-cta-arrow" /></button>}
        {status === 'enrolled' && <button type="button" className="campus-primary-button" onClick={onResume}>Resume Module <ArrowRight size={15} className="campus-cta-arrow" /></button>}
        {status === 'locked' && <p><Lock size={15} /> Complete the prerequisites to enroll.</p>}
      </footer>
    </CampusDialog>
  );
}
