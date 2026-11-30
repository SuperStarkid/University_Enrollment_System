export function courseStatus(course) {
  if (course.my_enrollment_status) return 'enrolled';
  if (course.prerequisites.some(({ satisfied }) => satisfied === false)) return 'locked';
  if (course.prerequisites.every(({ satisfied }) => satisfied === true)) return 'eligible';
  return 'unknown';
}

// Each tier contains the courses whose highest visible dependency is in the tier before it.
export function prerequisiteTiers(courses) {
  const remaining = new Map(courses.map((course) => [course.course_id, course]));
  const resolved = new Set();
  const tiers = [];

  while (remaining.size) {
    const ready = [...remaining.values()].filter((course) =>
      course.prerequisites.every(({ prerequisiteCourseId }) =>
        resolved.has(prerequisiteCourseId) || !remaining.has(prerequisiteCourseId)
      )
    );
    if (!ready.length) break;
    tiers.push(ready);
    for (const course of ready) {
      resolved.add(course.course_id);
      remaining.delete(course.course_id);
    }
  }

  return { tiers, unresolved: [...remaining.values()] };
}

export function subjectTerm(subject) {
  return `Semester ${subject.semester} · ${subject.academic_year}`;
}
