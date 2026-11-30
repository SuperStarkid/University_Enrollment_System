import { useEffect, useRef } from 'react';
import { CheckCircle, Lock, X } from 'lucide-react';

export default function PrerequisiteModal({ isOpen, onClose, data, onEnroll }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (isOpen && data && !dialog.current?.open) dialog.current?.showModal();
    if ((!isOpen || !data) && dialog.current?.open) dialog.current.close();
  }, [isOpen, data]);

  if (!data) return null;

  const { eligible, reasons = [], course, prerequisites = [] } = data;

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="prerequisite-dialog-heading" className="campus-prerequisite-dialog">
      <header>
        <div>
          <h2 id="prerequisite-dialog-heading">Prerequisite check</h2>
          {course && <p><span className="portal-course-code">{course.course_code}</span> {course.title}</p>}
        </div>
        <button type="button" aria-label="Close prerequisite check" onClick={onClose}><X size={18} /></button>
      </header>
      <div className="campus-prerequisite-content">
        <span className="portal-eligibility" data-status={eligible ? 'eligible' : 'locked'}>
          {eligible ? <CheckCircle size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
          {eligible ? 'Eligible to enroll' : 'Enrollment unavailable'}
        </span>
        {reasons.length > 0 && <ul className="campus-prerequisite-reasons">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>}
        {prerequisites.length === 0 && <p>No course prerequisites.</p>}
        {prerequisites.map((prerequisite) => (
          <article key={prerequisite.courseId}>
            <div><span className="portal-course-code">{prerequisite.courseCode}</span> <strong>{prerequisite.title}</strong></div>
            <p>Required score <span className="campus-number">{prerequisite.minScorePercentage}%</span> · Your score{' '}
              <span className="campus-number">{prerequisite.studentScore == null ? '—' : `${prerequisite.studentScore}%`}</span>
            </p>
            <p>{prerequisite.statusMessage}</p>
          </article>
        ))}
      </div>
      <footer>
        <button type="button" className="campus-secondary-button" onClick={onClose}>Close</button>
        {eligible && course && onEnroll && (
          <button type="button" className="campus-primary-button" onClick={() => {
            onClose();
            onEnroll(course.course_id);
          }}>Enroll Course</button>
        )}
      </footer>
    </dialog>
  );
}
