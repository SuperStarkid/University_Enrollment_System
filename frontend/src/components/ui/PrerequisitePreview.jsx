import { BookOpen, CalendarDays, GitBranch } from 'lucide-react';

export default function PrerequisitePreview({ compact = false }) {
  return (
    <div className={`campus-preview-demo${compact ? ' is-compact' : ''}`}>
      <strong><GitBranch size={17} aria-hidden="true" /> From prerequisites to a study plan</strong>
      <ol className="campus-preview-path product-preview-steps">
        {[{ name: 'Find a course', icon: BookOpen }, { name: 'Check prerequisites', icon: GitBranch },
          { name: 'Plan study time', icon: CalendarDays }].map(({ name, icon: Icon }) => (
          <li key={name}><Icon size={16} aria-hidden="true" /><span>{name}</span></li>
        ))}
      </ol>
    </div>
  );
}
