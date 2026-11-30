import { Check, GitBranch, Flame } from 'lucide-react';

export default function PrerequisitePreview({ compact = false }) {
  return (
    <div className={`campus-preview-demo${compact ? ' is-compact' : ''}`} aria-label="Sample prerequisite path">
      <strong><GitBranch size={17} aria-hidden="true" /> Prerequisite engine</strong>
      <div className="campus-preview-path">
        {['CS101', 'CS201', 'AI301'].map((code, index) => (
          <div key={code}>
            {index > 0 && <svg viewBox="0 0 50 18" preserveAspectRatio="none" aria-hidden="true">
              <path className="campus-beam-track" d="M0 9H50" />
              <path className="campus-beam" pathLength="100" d="M0 9H50" />
            </svg>}
            <span className="portal-course-code">{code}</span>
          </div>
        ))}
      </div>
      {!compact && <div className="campus-preview-metrics">
        <span><Check size={16} aria-hidden="true" /> Semester load <b className="campus-number">16 / 24 Cr</b> · Optimal</span>
        <span><Flame size={16} aria-hidden="true" /> <b className="campus-number">14</b> day streak</span>
      </div>}
    </div>
  );
}
