import ThemeToggle from './ThemeToggle';
import IrisFolioTemplate, { type IrisProject } from './IrisFolioTemplate';

const features: IrisProject[] = [
  {
    title: 'Course catalog',
    discipline: 'Students',
    year: '',
    summary: 'Find courses and see which prerequisites you’ve already met.',
    body: 'Search by title, category, or difficulty. Check eligibility before enrolling and find courses that match your interests.',
    motif: 'iris',
    sky: 'dawn',
  },
  {
    title: 'Learning hub',
    discipline: 'Students',
    year: '',
    summary: 'Keep lessons, assessments, attendance, and course progress together.',
    body: 'Open your enrolled courses to revisit lessons and review assessment history. Use the study planner and college tracker to stay organized.',
    motif: 'leaves',
    sky: 'day',
  },
  {
    title: 'Course management',
    discipline: 'Educators',
    year: '',
    summary: 'Publish courses, set prerequisites, and review student progress.',
    body: 'Organize materials into lessons, build assessments, and track participation from the educator dashboard.',
    motif: 'vine',
    sky: 'dusk',
  },
];

export default function EnrollmentLanding() {
  return (
    <IrisFolioTemplate
      name="Campus."
      mark="Sign in"
      navAction={<ThemeToggle className="ifo-theme-toggle" />}
      theme="auto"
      nav={[
        { label: 'Portal features', href: '#works' },
        { label: 'About', href: '#about' },
        { label: 'How it works', href: '#practice' },
      ]}
      hero={{
        title: 'CAMPUS',
        discipline: 'University Course Enrollment',
        tags: ['Course catalog', 'Prerequisite checks', 'Learning hub'],
      }}
      worksCopy={{ title: 'Explore', kicker: 'Portal features', intro: 'See what you can do with a student or educator account.' }}
      projects={features}
      about={{
        title: 'About',
        statement: 'Plan your semester with a clear view of *what you can take next*.',
        body: 'Campus brings course enrollment, eligibility checks, and academic progress into one portal.',
        facts: [],
        stats: [],
        cv: { label: 'Sign in', href: '/login' },
      }}
      servicesCopy={{ title: 'How it works', kicker: 'Getting started', intro: 'Find a course, check its requirements, and follow your progress.' }}
      services={[
        { title: 'Find a course', line: 'Browse the catalog.', body: 'Use the course filters to narrow the catalog by category or difficulty.' },
        { title: 'Check prerequisites', line: 'See what you need before enrolling.', body: 'Campus checks your completed courses and applicable assessment scores against course requirements.' },
        { title: 'Track your progress', line: 'Pick up where you left off.', body: 'The learning hub shows lessons and assessments for courses you’re enrolled in.' },
      ]}
      timeline={[]}
      contact={{
        title: 'Get started',
        line: 'Create your Campus account or sign in to continue.',
        email: '',
        availability: '',
        socials: [
          { label: 'Create account', href: '/login?mode=register' },
          { label: 'Sign in', href: '/login' },
        ],
      }}
      ink="#2456a6"
      paletteSwitcher={false}
    />
  );
}
