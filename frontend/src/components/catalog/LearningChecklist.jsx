import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import api from '../../api/client';

export default function LearningChecklist({ courseId, progress, onComplete }) {
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(null);
  const [celebrate, setCelebrate] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  const load = async (force = false) => {
    if (!force && result?.progress === progress && result.modules) return;
    setResult({ loading: true });
    try {
      const { data } = await api.get(`/courses/${courseId}`);
      if (!data.success) throw new Error('Course unavailable');
      setResult({ modules: data.modules, progress });
    } catch {
      setResult({ error: true });
    }
  };

  const completeModule = async (module) => {
    setPending(module.module_id);
    setUpdateError(null);
    setCelebrate(null);
    try {
      for (const lesson of module.lessons.filter(({ is_completed }) => Number(is_completed) !== 1)) {
        const { data } = await api.post(`/enrollments/lessons/${lesson.lesson_id}/complete`);
        if (!data.success) throw new Error('Lesson completion failed.');
      }
      setCelebrate(module.module_id);
    } catch (error) {
      setUpdateError(error.response?.data?.message || 'Some lessons could not be marked complete.');
    } finally {
      await Promise.all([load(true), onComplete?.()]);
      setPending(null);
    }
  };

  return (
    <details className="portal-module-list" onToggle={(event) => {
      if (event.currentTarget.open && !result?.loading && pending == null) load();
    }}>
      <summary>Module checklist</summary>
      {result?.loading && <p role="status">Loading modules…</p>}
      {result?.error && <p role="alert">Modules could not load. <button type="button" onClick={() => load(true)}>Retry</button></p>}
      {updateError && <p role="alert">{updateError}</p>}
      {result?.modules?.length === 0 && <p>No modules published yet.</p>}
      {result?.modules?.length > 0 && <ul>
        {result.modules.map((module) => {
          const completed = module.lessons.filter((lesson) => Number(lesson.is_completed) === 1).length;
          const done = completed > 0 && completed === module.lessons.length;
          return <li key={module.module_id} className="module-checklist-row">
            <label><input type="checkbox" checked={done} disabled={!module.lessons.length || pending != null || done}
              onChange={() => completeModule(module)} /> {module.title}</label>
            <span className="campus-number">{completed}/{module.lessons.length} lessons</span>
            {celebrate === module.module_id && <span className="module-celebration" role="status">
              <CheckCircle size={14} aria-hidden="true" /> Module complete
              {[0, 1, 2, 3].map((index) => <i key={index} aria-hidden="true" style={{ '--spark-index': index }} />)}
            </span>}
          </li>;
        })}
      </ul>}
    </details>
  );
}
