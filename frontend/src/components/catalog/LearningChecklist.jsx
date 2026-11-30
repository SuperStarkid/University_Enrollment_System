import { useState } from 'react';
import { CheckCircle, Circle } from 'lucide-react';
import api from '../../api/client';

export default function LearningChecklist({ courseId, progress }) {
  const [result, setResult] = useState(null);

  const load = async () => {
    if (result?.progress === progress && result.modules) return;
    setResult({ loading: true });
    try {
      const { data } = await api.get(`/courses/${courseId}`);
      if (!data.success) throw new Error('Course unavailable');
      setResult({ modules: data.modules, progress });
    } catch {
      setResult({ error: true });
    }
  };

  return (
    <details className="portal-module-list" onToggle={(event) => {
      if (event.currentTarget.open && !result?.loading) load();
    }}>
      <summary>Module checklist</summary>
      {result?.loading && <p role="status">Loading modules…</p>}
      {result?.error && <p role="alert">Modules could not load. <button type="button" onClick={load}>Retry</button></p>}
      {result?.modules?.length === 0 && <p>No modules published yet.</p>}
      {result?.modules?.length > 0 && (
        <ul>
          {result.modules.map((module) => {
            const completed = module.lessons.filter((lesson) => Number(lesson.is_completed) === 1).length;
            const Icon = completed > 0 && completed === module.lessons.length ? CheckCircle : Circle;
            return <li key={module.module_id}><Icon size={14} aria-hidden="true" /> {module.title}
              <span className="campus-number">{completed}/{module.lessons.length} lessons</span>
            </li>;
          })}
        </ul>
      )}
    </details>
  );
}
