import { useListFocus } from '@astryxdesign/core/hooks';
import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import CampusDialog from '../ui/CampusDialog';

export function useCourseCommand() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const handleShortcut = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open], [role="dialog"], .student-shell .fixed.inset-0')) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);
  return [open, setOpen];
}

export default function CourseCommand({ courses, onClose, onCourse, title = 'Search courses & prerequisites' }) {
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);
  const { listRef, handleKeyDown, focusFirst, focusLast, getItems } = useListFocus({
    itemSelector: 'button',
    wrap: false,
  });
  const term = query.trim().toLowerCase();
  const matches = courses.filter((course) =>
    [course.course_code, course.title, ...(course.prerequisites ?? []).map(({ courseCode }) => courseCode)]
      .some((value) => value?.toLowerCase().includes(term))
  ).slice(0, 10);

  return (
    <CampusDialog title={title} id="campus-course-command" onClose={onClose}>
      <form className="portal-command-form" role="search" onSubmit={(event) => {
        event.preventDefault();
        if (matches.length) onCourse(matches[0].course_code);
      }}>
        <Search size={16} aria-hidden="true" />
        <input ref={searchRef} type="search" value={query} aria-label="Search courses or prerequisite codes"
          placeholder="Try CS101 or data structures" onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            const moveFocus = event.key === 'ArrowDown' ? focusFirst : event.key === 'ArrowUp' ? focusLast : null;
            if (moveFocus?.()) event.preventDefault();
          }} />
      </form>
      <ul ref={listRef} className="portal-command-results" onKeyDown={(event) => {
        if (event.key === 'ArrowUp' && event.target === getItems()[0]) {
          event.preventDefault();
          searchRef.current?.focus();
          return;
        }
        handleKeyDown(event);
      }}>
        {matches.map((course) => <li key={course.course_id}>
          <button type="button" onClick={() => onCourse(course.course_code)}>
            <span className="portal-course-code">{course.course_code}</span>{course.title}
          </button>
        </li>)}
      </ul>
      {matches.length === 0 && <p role="status">No matching courses.</p>}
    </CampusDialog>
  );
}
