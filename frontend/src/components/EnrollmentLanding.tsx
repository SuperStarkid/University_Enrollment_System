import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, CalendarDays, GitBranch, GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { usePublicCatalog } from './landing/publicCatalog';
import { ActivityGraphic, CatalogGraphic, CreditGraphic, MapGraphic } from './landing/FeatureGraphics';
import PrerequisitePlayground from './landing/PrerequisitePlayground';
import BlueprintSurface from './ui/BlueprintSurface';
import { campusTransition, entrance, sequence } from './ui/motion';
import '../landing-motion.css';

const features = [
  { icon: BookOpen, title: 'Course catalog', detail: 'Find courses by subject or difficulty and check eligibility before enrolling.', Graphic: CatalogGraphic },
  { icon: GitBranch, title: 'Prerequisite map', detail: 'See how foundational courses connect to advanced coursework.', Graphic: MapGraphic },
  { icon: CalendarDays, title: 'Study planner', detail: 'Plan study sessions around your enrolled courses and exam dates.', Graphic: ActivityGraphic },
  { icon: GraduationCap, title: 'Degree audit', detail: 'Track completed and remaining credits across core requirements and electives.', Graphic: CreditGraphic },
];

export default function EnrollmentLanding() {
  const reduced = useReducedMotion() === true;
  const catalog = usePublicCatalog();

  return (
    <div className="campus-ui campus-landing min-h-screen">
      <div className="campus-public-nav blueprint-navy">
        <header className="campus-auth-header">
          <a href="/" className="campus-auth-brand"><img src="/campus-mark.svg" width="34" height="34" alt="" /> Campus.</a>
          <nav className="campus-landing-nav" aria-label="Main navigation">
            <a href="#features">Product</a>
            <ThemeToggle className="campus-auth-theme" />
            <a href="/login" className="campus-secondary-button">Sign in</a>
          </nav>
        </header>
      </div>
      <main id="campus-main" tabIndex={-1}>
        <BlueprintSurface className="campus-hero-region blueprint-navy" aria-labelledby="campus-hero-title">
          <motion.div className="campus-landing-hero campus-public-inner" variants={sequence}
            initial={reduced ? false : 'hidden'} animate="visible">
            <motion.div className="campus-hero-copy" variants={sequence}>
              <motion.p variants={entrance} className="campus-landing-eyebrow">Course enrollment &amp; prerequisites</motion.p>
              <motion.h1 variants={entrance} id="campus-hero-title">What can you <em>take next?</em></motion.h1>
              <motion.p variants={entrance} className="campus-hero-description">Check which courses are open to you, what you need to complete first, and how each course fits your semester.</motion.p>
              <motion.div variants={entrance} className="campus-landing-actions">
                <a href="/login?mode=register" className="campus-primary-button">
                  Create an account <ArrowRight className="campus-cta-arrow" size={16} aria-hidden="true" />
                </a>
                <a href="#campus-playground-title" className="campus-secondary-button">Try a course path</a>
              </motion.div>
            </motion.div>
            <motion.div className="campus-hero-widget" variants={entrance} transition={campusTransition}>
              <PrerequisitePlayground reduced={reduced} {...catalog} />
            </motion.div>
          </motion.div>
        </BlueprintSurface>
        <section className="campus-feature-region" id="features" aria-labelledby="campus-feature-title">
          <div className="campus-public-inner">
            <div className="campus-landing-features">
              <h2 id="campus-feature-title">From catalog to graduation</h2>
              <div className="campus-feature-index">
                {features.map(({ icon: Icon, title, detail, Graphic }) => (
                  <article key={title} aria-label={title} className="campus-feature-row">
                    <div className="campus-feature-copy">
                      <span className="portal-course-icon"><Icon size={17} aria-hidden="true" /></span>
                      <h3>{title}</h3>
                      <p>{detail}</p>
                    </div>
                    <Graphic courses={catalog.courses} />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
        <BlueprintSurface className="campus-closing-region blueprint-navy" aria-labelledby="campus-closing-title">
          <div className="campus-public-inner campus-closing-content">
            <div><h2 id="campus-closing-title">Build your next semester.</h2>
              <p>Open your workspace to explore courses and start a plan.</p></div>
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
