import { useEffect, useState } from 'react';
import api from '../../api/client';

export type PublishedCourse = {
  course_id: number;
  course_code: string;
  title: string;
  prerequisites: { prerequisiteCourseId: number; minScorePercentage: number }[];
};

type CatalogState = {
  courses: PublishedCourse[];
  status: 'loading' | 'ready' | 'error';
};

export function usePublicCatalog() {
  const [state, setState] = useState<CatalogState>({ courses: [], status: 'loading' });
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setState({ courses: [], status: 'loading' });
    api.get('/courses', { signal: request.signal }).then(({ data }) => {
      if (request.signal.aborted) return;
      if (!data.success || !Array.isArray(data.courses)) throw new Error('Catalog unavailable');
      setState({ courses: data.courses, status: 'ready' });
    }).catch(() => {
      if (!request.signal.aborted) setState({ courses: [], status: 'error' });
    });
    return () => request.abort();
  }, [attempt]);

  return { ...state, retry: () => retry((count) => count + 1) };
}

// The preview uses complete, linear paths. The signed-in graph shows every dependency.
export function previewPaths(courses: PublishedCourse[]): PublishedCourse[][] {
  const byId = new Map(courses.map((course) => [course.course_id, course]));
  const paths = courses.flatMap((course) => {
    const seen = new Set<number>();
    const path = [];
    let next: PublishedCourse | undefined = course;
    while (next) {
      const { course_id, prerequisites } = next;
      if (seen.has(course_id) || prerequisites.length > 1 || path.length === 5) return [];
      seen.add(course_id);
      path.unshift(next);
      if (prerequisites.length === 0) return [path];
      next = byId.get(prerequisites[0].prerequisiteCourseId);
    }
    return [];
  });
  return paths.sort((a, b) => {
    const distance = (length: number) => length >= 2 ? Math.abs(length - 3) : 6;
    return distance(a.length) - distance(b.length);
  }).slice(0, 6);
}
