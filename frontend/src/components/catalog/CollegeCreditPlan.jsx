import { CreditBar } from '../ui/motion';
import { subjectTerm } from './catalogData';

const categories = [
  ['core', 'Core CS credits'],
  ['web', 'Web/Cloud electives'],
  ['ai', 'AI/Data science track'],
  ['elective', 'General electives'],
  ['unassigned', 'Unclassified'],
];

export default function CollegeCreditPlan({ subjects, plan, onChange }) {
  const terms = [...new Set(subjects.map(subjectTerm))];
  const selectedSubjects = subjects.filter((subject) => !plan.term || subjectTerm(subject) === plan.term);
  const subjectsWithPlan = selectedSubjects.map((subject) => ({
    ...subject,
    category: 'unassigned',
    completed: false,
    ...plan.subjects[subject.college_course_id],
  }));

  const completedAcrossTerms = subjects.reduce((sum, subject) =>
    sum + (plan.subjects[subject.college_course_id]?.completed ? Number(subject.credits) : 0), 0);
  const target = Number(plan.graduationTarget);

  const updateSubject = (id, changes) => onChange({
    subjects: { ...plan.subjects, [id]: { ...plan.subjects[id], ...changes } },
  });

  return (
    <section className="campus-panel portal-credit-plan" aria-labelledby="college-credit-heading">
      <div className="portal-section-heading">
        <div>
          <h3 id="college-credit-heading">Degree credit audit</h3>
          <p>Classify tracked subjects and mark credits complete. Your plan is saved in this browser.</p>
        </div>
        <div className="plan-controls">
          <label>Planning term
            <select className="portal-filter-control" value={plan.term} onChange={(event) => onChange({ term: event.target.value })}>
              <option value="">All tracked terms</option>
              {plan.term && !terms.includes(plan.term) && <option>{plan.term}</option>}
              {terms.map((term) => <option key={term}>{term}</option>)}
            </select>
          </label>
          <label>Credit limit
            <input className="portal-filter-control campus-number" type="number" min="1" max="999"
              placeholder="Set limit" value={plan.creditLimit} onChange={(event) => onChange({ creditLimit: event.target.value })} />
          </label>
          <label>Hours per estimated credit
            <input className="portal-filter-control campus-number" type="number" min="1" max="999"
              value={plan.hoursPerCredit} onChange={(event) => onChange({ hoursPerCredit: event.target.value })} />
          </label>
          <label>Graduation credit target
            <input className="portal-filter-control campus-number" type="number" min="1" max="999"
              placeholder="Set target" value={plan.graduationTarget} onChange={(event) => onChange({ graduationTarget: event.target.value })} />
          </label>
        </div>
      </div>
      <div className="portal-credit-breakdown">
        <div>
          <h4>Total graduation progress</h4>
          {target > 0 && <CreditBar value={completedAcrossTerms} max={target} label="Graduation credit progress" />}
          <p className="campus-number">{completedAcrossTerms}{target > 0 ? ` / ${target}` : ''} credits complete across all terms</p>
        </div>
        {categories.map(([category, label]) => {
          const rows = subjectsWithPlan.filter((subject) => subject.category === category);
          const total = rows.reduce((sum, subject) => sum + Number(subject.credits), 0);
          const completed = rows.reduce((sum, subject) => sum + (subject.completed ? Number(subject.credits) : 0), 0);
          return (
            <div key={category}>
              <h4>{label}</h4>
              <CreditBar value={completed} max={total || 1} label={`${label} completed credits`} />
              <p className="campus-number">{completed} completed · {total - completed} remaining</p>
            </div>
          );
        })}
      </div>
      {subjectsWithPlan.length > 0 && (
        <ul className="portal-plan-subjects">
          {subjectsWithPlan.map((subject) => (
            <li key={subject.college_course_id}>
              <div>
                <span className="portal-course-code">{subject.subject_code}</span>
                <strong>{subject.subject_name}</strong>
                <span className="campus-number">{subject.credits} credits</span>
              </div>
              <select aria-label={`Requirement type for ${subject.subject_code}`} className="portal-filter-control"
                value={subject.category} onChange={(event) => updateSubject(subject.college_course_id, { category: event.target.value })}>
                {categories.map(([category, label]) => <option value={category} key={category}>{label}</option>)}
              </select>
              <label>
                <input type="checkbox" checked={subject.completed}
                  onChange={(event) => updateSubject(subject.college_course_id, { completed: event.target.checked })} />
                Completed<span className="sr-only"> {subject.subject_code}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
