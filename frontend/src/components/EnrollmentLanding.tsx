import { BookOpen, CalendarDays, Check, GitBranch, GraduationCap, Lock } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const features = [
  { icon: BookOpen, title: 'Course catalog', detail: 'Find courses by subject or difficulty and check eligibility before enrolling.' },
  { icon: GitBranch, title: 'Prerequisite map', detail: 'See how foundational courses connect to advanced coursework.' },
  { icon: CalendarDays, title: 'Study planner', detail: 'Plan study sessions around your enrolled courses and exam dates.' },
  { icon: GraduationCap, title: 'Educator tools', detail: 'Publish courses, organize lessons and assessments, and track student progress.' },
];

export default function EnrollmentLanding() {
  return (
    <div className="campus-ui campus-landing min-h-screen">
      <header className="campus-auth-header">
        <a href="/" className="campus-auth-brand"><img src="/campus-mark.svg" width="34" height="34" alt="" /> Campus.</a>
        <nav className="campus-landing-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <ThemeToggle className="campus-auth-theme" />
          <a href="/login" className="campus-secondary-button">Sign in</a>
        </nav>
      </header>
      <main className="campus-landing-main">
        <section className="campus-landing-hero campus-panel-enter">
          <div>
            <p className="campus-landing-eyebrow">University Course Enrollment</p>
            <h1>Plan your semester.</h1>
            <p>Find the courses you can take, understand what unlocks next, and keep your studies organized in one place.</p>
            <div className="campus-landing-actions">
              <a href="/login?mode=register" className="campus-primary-button">Create an account</a>
              <a href="/login" className="campus-secondary-button">Sign in</a>
            </div>
          </div>
          <figure className="campus-landing-preview">
            <figcaption><GitBranch size={16} /> Example prerequisite path</figcaption>
            <ol>
              <li>
                <span className="portal-course-code">CS101</span>
                <strong>Programming Fundamentals</strong>
                <span className="portal-eligibility" data-status="eligible"><Check size={13} /> Eligible</span>
              </li>
              <li>
                <span className="portal-course-code">CS201</span>
                <strong>Data Structures &amp; Algorithms</strong>
                <span className="portal-eligibility" data-status="locked"><Lock size={13} /> Locked</span>
              </li>
            </ol>
            <p>Pass the CS101 final to unlock CS201.</p>
          </figure>
        </section>
        <section className="campus-landing-features" id="features">
          <h2>Portal features</h2>
          <div>
            {features.map(({ icon: Icon, title, detail }) => (
              <article key={title} className="campus-panel">
                <span className="portal-course-icon"><Icon size={17} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="portal-workspace-footer">University Course Enrollment &amp; Prerequisite Engine</footer>
    </div>
  );
}
