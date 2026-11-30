import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, CalendarDays, GitBranch, GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import CourseTicker from './landing/CourseTicker';
import { ActivityGraphic, CatalogGraphic, CreditGraphic, MapGraphic } from './landing/FeatureGraphics';
import PrerequisitePlayground from './landing/PrerequisitePlayground';
import BlueprintSurface from './ui/BlueprintSurface';
import { campusSpring } from './ui/motion';
import '../landing-motion.css';

const features = [
  { icon: BookOpen, title: 'Course catalog', detail: 'Find courses by subject or difficulty and check eligibility before enrolling.', Graphic: CatalogGraphic },
  { icon: GitBranch, title: 'Prerequisite map', detail: 'See how foundational courses connect to advanced coursework.', Graphic: MapGraphic },
  { icon: CalendarDays, title: 'Study planner', detail: 'Plan study sessions around your enrolled courses and exam dates.', Graphic: ActivityGraphic },
  { icon: GraduationCap, title: 'Degree audit', detail: 'Track completed and remaining credits across core requirements and electives.', Graphic: CreditGraphic },
];

export default function EnrollmentLanding() {
  const reduced = useReducedMotion() === true;
  const [paused, setPaused] = useState(false);

  return (
    <div className="campus-ui campus-landing min-h-screen" data-motion-paused={paused}>
      <div className="campus-public-nav blueprint-navy">
        <header className="campus-auth-header">
          <a href="/" className="campus-auth-brand"><img src="/campus-mark.svg" width="34" height="34" alt="" /> Campus.</a>
          <nav className="campus-landing-nav" aria-label="Main navigation">
            <a href="#features">Features</a>
            <ThemeToggle className="campus-auth-theme" />
            <a href="/login" className="campus-secondary-button">Sign in</a>
          </nav>
        </header>
      </div>
      <main>
        <BlueprintSurface className="campus-hero-region blueprint-navy" aria-labelledby="campus-hero-title">
          <div className="campus-landing-hero campus-public-inner">
            <div>
              <p className="campus-landing-eyebrow">University Course Enrollment</p>
              <h1 id="campus-hero-title">Plan your semester.</h1>
              <p>Find the courses you can take, understand what unlocks next, and keep your studies organized in one place.</p>
              <div className="campus-landing-actions">
                <a href="/login?mode=register" className="campus-primary-button">
                  Create an account <ArrowRight className="campus-cta-arrow" size={16} aria-hidden="true" />
                </a>
                <a href="/login" className="campus-secondary-button">Sign in</a>
              </div>
            </div>
            <motion.div className="campus-hero-widget"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : campusSpring}>
              <span className="campus-hero-spotlight blueprint-glow" aria-hidden="true" />
              <PrerequisitePlayground reduced={reduced} />
            </motion.div>
          </div>
        </BlueprintSurface>
        <section className="campus-feature-region" id="features" aria-labelledby="campus-feature-title">
          <div className="campus-public-inner">
            <CourseTicker paused={paused} reduced={reduced} onToggle={() => setPaused((value) => !value)} />
            <div className="campus-landing-features">
              <h2 id="campus-feature-title">Portal features</h2>
              <div className="campus-bento-grid">
                {features.map(({ icon: Icon, title, detail, Graphic }) => (
                  <article key={title} tabIndex={0} aria-label={title} className="campus-panel campus-bento-card">
                    <div className="bento-copy">
                      <span className="portal-course-icon"><Icon size={17} aria-hidden="true" /></span>
                      <h3>{title}</h3>
                      <p>{detail}</p>
                    </div>
                    <Graphic reduced={reduced} />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
        <BlueprintSurface className="campus-closing-region blueprint-navy" aria-labelledby="campus-closing-title">
          <div className="campus-public-inner campus-closing-content">
            <div><h2 id="campus-closing-title">Ready to plan your next semester?</h2>
              <p>Explore your course options and see what you can take next.</p></div>
            <a href="/login?mode=register" className="campus-primary-button">
              Sign up <ArrowRight className="campus-cta-arrow" size={16} aria-hidden="true" />
            </a>
          </div>
        </BlueprintSurface>
      </main>
      <footer className="portal-workspace-footer blueprint-navy">University Course Enrollment &amp; Prerequisite Engine</footer>
    </div>
  );
}
