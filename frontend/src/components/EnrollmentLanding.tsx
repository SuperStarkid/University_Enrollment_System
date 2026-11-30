import { useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, BookOpen, CalendarDays, GitBranch, GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import CourseTicker from './landing/CourseTicker';
import { ActivityGraphic, CatalogGraphic, CreditGraphic, MapGraphic } from './landing/FeatureGraphics';
import PrerequisitePlayground from './landing/PrerequisitePlayground';
import '../landing-motion.css';

const features = [
  { icon: BookOpen, title: 'Course catalog', detail: 'Find courses by subject or difficulty and check eligibility before enrolling.', Graphic: CatalogGraphic },
  { icon: GitBranch, title: 'Prerequisite map', detail: 'See how foundational courses connect to advanced coursework.', Graphic: MapGraphic },
  { icon: CalendarDays, title: 'Study planner', detail: 'Plan study sessions around your enrolled courses and exam dates.', Graphic: ActivityGraphic },
  { icon: GraduationCap, title: 'Degree audit', detail: 'Track completed and remaining credits across core requirements and electives.', Graphic: CreditGraphic },
];

const entrance: Variants = {
  hidden: { opacity: 0, y: 16, filter: 'blur(6px)' },
  visible: (delay = 0) => ({
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 260, damping: 20, delay },
  }),
};
const sequence: Variants = { visible: { transition: { staggerChildren: .1 } } };

export default function EnrollmentLanding() {
  const reduced = useReducedMotion() === true;
  const [paused, setPaused] = useState(false);

  return (
    <div className="campus-ui campus-landing min-h-screen" data-motion-paused={paused}>
      <header className="campus-auth-header">
        <a href="/" className="campus-auth-brand"><img src="/campus-mark.svg" width="34" height="34" alt="" /> Campus.</a>
        <nav className="campus-landing-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <ThemeToggle className="campus-auth-theme" />
          <a href="/login" className="campus-secondary-button">Sign in</a>
        </nav>
      </header>
      <main className="campus-landing-main">
        <section className="campus-landing-hero" aria-labelledby="campus-hero-title">
          <motion.div variants={sequence} initial={reduced ? false : 'hidden'} animate="visible">
            <motion.p className="campus-landing-eyebrow" variants={entrance}>University Course Enrollment</motion.p>
            <motion.h1 id="campus-hero-title" variants={entrance}>Plan your semester.</motion.h1>
            <motion.p variants={entrance}>Find the courses you can take, understand what unlocks next, and keep your studies organized in one place.</motion.p>
            <motion.div className="campus-landing-actions" variants={entrance}>
              <a href="/login?mode=register" className="campus-primary-button">
                Create an account <ArrowRight className="campus-cta-arrow" size={16} aria-hidden="true" />
              </a>
              <a href="/login" className="campus-secondary-button">Sign in</a>
            </motion.div>
          </motion.div>
          <motion.div className="campus-hero-widget" variants={entrance} custom={reduced ? 0 : .4}
            initial={reduced ? false : 'hidden'} animate="visible">
            <span className="campus-hero-spotlight" aria-hidden="true" />
            <PrerequisitePlayground reduced={reduced} />
          </motion.div>
        </section>
        <CourseTicker paused={paused} reduced={reduced} onToggle={() => setPaused((value) => !value)} />
        <section className="campus-landing-features" id="features">
          <h2>Portal features</h2>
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
        </section>
      </main>
      <footer className="portal-workspace-footer">University Course Enrollment &amp; Prerequisite Engine</footer>
    </div>
  );
}
