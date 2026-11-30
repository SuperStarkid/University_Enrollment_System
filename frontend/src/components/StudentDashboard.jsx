import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { entrance, MotionSegments, ProgressRing } from './ui/motion';
import PrerequisitePreview from './ui/PrerequisitePreview';
import CourseCommand, { useCourseCommand } from './catalog/CourseCommand';
import CourseDrawer from './catalog/CourseDrawer';
import SemesterMetrics, { SemesterLoad } from './catalog/SemesterMetrics';
import Navbar from './Navbar';
import PortalSidebar from './PortalSidebar';
import LearningChecklist from './catalog/LearningChecklist';
import PrerequisiteMap from './catalog/PrerequisiteMap';
import { courseStatus, subjectTerm } from './catalog/catalogData';
import useAcademicPlan from './catalog/useAcademicPlan';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import PrerequisiteModal from './PrerequisiteModal';
import CourseLearningHub from './CourseLearningHub';
import CollegeAcademicTracker from './CollegeAcademicTracker';
import StudentPerformanceDashboard from './StudentPerformanceDashboard';
import CalendarStudyPlanner from './CalendarStudyPlanner';
import StudentProfile from './StudentProfile';
import { 
  BookOpen,
  Code2,
  Database,
  Cpu,
  Globe,
  PlayCircle, 
  Building2, 
  Activity, 
  Calendar, 
  User, 
  Search, 
  ChevronDown,
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Award,
  CheckCircle,
  ArrowRight,
  LayoutGrid,
  ListTree,
  Lock,
  Plus,
  X
} from 'lucide-react';

const categoryIcons = {
  SWE: Code2,
  DBMS: Database,
  AI_DS: Cpu,
  WEB_CLOUD: Globe,
  NET_SEC: ShieldCheck,
};

const studentNavigation = [
  { id: 'catalog', label: 'Course Catalog', icon: BookOpen },
  { id: 'my-courses', label: 'My Learning Hub', icon: PlayCircle },
  { id: 'college-tracker', label: 'College Tracker', icon: Building2 },
  { id: 'performance', label: 'Analytics & Streak', icon: Activity },
  { id: 'calendar', label: 'Study Planner', icon: Calendar },
  { id: 'profile', label: 'Profile & Settings', icon: User },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const reduced = useReducedMotion();
  const [plan, updatePlan] = useAcademicPlan(user.id);
  const [collegeSubjects, setCollegeSubjects] = useState(null);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my-courses' | 'college-tracker' | 'performance' | 'calendar' | 'profile'

  // Catalog State
  const [courses, setCourses] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [catalogView, setCatalogView] = useState('grid');
  const [catalogError, setCatalogError] = useState('');
  const [enrolling, setEnrolling] = useState(null);
  const [operationMessage, setOperationMessage] = useState(null);
  const [commandOpen, setCommandOpen] = useCourseCommand();
  const [drawerCourseId, setDrawerCourseId] = useState(null);
  const [draftCourses, setDraftCourses] = useState([]);
  const searchInput = useRef(null);

  const search = searchTerm.trim().toLowerCase();
  const visibleCourses = courses.filter((course) =>
    (!selectedDomain || String(course.domain_id) === selectedDomain) &&
    (!selectedDifficulty || course.difficulty_level === selectedDifficulty) &&
    (!recommendedOnly || Number(course.is_interest_match) === 1) &&
    (!eligibleOnly || courseStatus(course) === 'eligible') &&
    (!search || [course.course_code, course.title, course.description]
      .some((value) => value?.toLowerCase().includes(search)))
  );
  const unlockedCount = courses.filter((course) => courseStatus(course) === 'eligible').length;
  const termSubjects = collegeSubjects?.filter((subject) => !plan.term || subjectTerm(subject) === plan.term);
  const termCredits = termSubjects?.reduce((sum, subject) => sum + Number(subject.credits), 0);
  const creditLimit = Number(plan.creditLimit);
  const currentView = studentNavigation.find(({ id }) => id === activeTab)?.label;
  const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

  // Prerequisite check modal
  const [prereqModalOpen, setPrereqModalOpen] = useState(false);
  const [prereqData, setPrereqData] = useState(null);

  // Learning Hub Modal
  const [learningHubOpen, setLearningHubOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [hubTab, setHubTab] = useState('lessons');

  // Enrolled courses count
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrollmentsReady, setEnrollmentsReady] = useState(false);
  const enrollmentHours = enrolledCourses.reduce((sum, course) =>
    ['ENROLLED', 'IN_PROGRESS'].includes(course.status) ? sum + (Number(course.duration_hours) || 0) : sum, 0);
  const rate = Number(plan.hoursPerCredit);
  const load = {
    credits: enrollmentsReady && rate > 0 ? Math.ceil(enrollmentHours / rate) : null,
    limit: creditLimit,
    weeklyHours: enrollmentsReady ? (enrollmentHours / 12).toFixed(1) : null,
    trackedCredits: termCredits,
    onPlan: () => setActiveTab('college-tracker'),
  };
  const drawerCourse = courses.find((course) => course.course_id === drawerCourseId);

  const fetchCourses = useCallback(async (signal) => {
    setLoading(true);
    setCatalogError('');
    try {
      const { data } = await api.get('/courses', { signal });
      if (!data.success) throw new Error('Courses unavailable');
      if (signal?.aborted) return;
      setCourses(data.courses);

      // A rolling backend deployment may briefly return the older catalog response.
      const unknown = data.courses.filter((course) => courseStatus(course) === 'unknown');
      for (let start = 0; start < unknown.length && !signal?.aborted; start += 6) {
        const results = await Promise.allSettled(unknown.slice(start, start + 6).map(async (course) => {
          const { data: validation } = await api.post('/enrollments/validate', { course_id: course.course_id }, { signal });
          return [course.course_id, new Map(validation.prerequisites.map((item) => [item.courseId, item.satisfied]))];
        }));
        if (signal?.aborted) return;
        const checks = new Map(results.filter((result) => result.status === 'fulfilled').map(({ value }) => value));
        setCourses((current) => current.map((course) => {
          const prerequisites = checks.get(course.course_id);
          if (!prerequisites) return course;
          return { ...course, prerequisites: course.prerequisites.map((item) => ({
            ...item, satisfied: prerequisites.get(item.prerequisiteCourseId)
          })) };
        }));
      }
    } catch (error) {
      if (!signal?.aborted) setCatalogError('The catalog could not be refreshed. Try again.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  const fetchEnrolledCourses = useCallback(async (signal) => {
    try {
      const { data } = await api.get('/enrollments/my-courses', { signal });
      if (!signal?.aborted && data.success) {
        setEnrolledCourses(data.enrollments);
        setEnrollmentsReady(true);
      }
    } catch (error) {
      if (!signal?.aborted) console.error('Failed to load enrolled courses:', error);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetchCourses(signal);
    fetchEnrolledCourses(signal);
    api.get('/domains', { signal }).then(({ data }) => {
      if (!signal.aborted && data.success) setDomains(data.domains);
    }).catch(() => {});
    api.get('/college/subjects', { signal }).then(({ data }) => {
      if (!signal.aborted && data.success) setCollegeSubjects(data.subjects);
    }).catch(() => {});
    return () => controller.abort();
  }, [fetchCourses, fetchEnrolledCourses]);



  const showCourse = (courseCode) => {
    setSearchTerm(courseCode);
    setSelectedDomain('');
    setSelectedDifficulty('');
    setEligibleOnly(false);
    setRecommendedOnly(false);
    setCatalogView('grid');
    requestAnimationFrame(() => searchInput.current?.focus());
  };

  const exploreEligible = () => {
    showCourse('');
    setEligibleOnly(true);
    setActiveTab('catalog');
  };

  const generateSchedule = () => {
    const candidates = courses.filter((course) => courseStatus(course) === 'eligible' && Number(course.duration_hours) > 0);
    const firstChoices = candidates.filter((course) => Number(course.is_interest_match) === 1);
    setDraftCourses([...firstChoices, ...candidates.filter((course) => Number(course.is_interest_match) !== 1)].slice(0, 3));
    setActiveTab('calendar');
  };

  const refreshStudentCourses = () => Promise.all([fetchCourses(), fetchEnrolledCourses()]);

  const handleVerifyPrerequisites = async (courseId) => {
    try {
      const res = await api.post('/enrollments/validate', { course_id: courseId });
      if (res.data.success) {
        setPrereqData(res.data);
        setPrereqModalOpen(true);
      }
    } catch (err) {
      setOperationMessage({ error: true, text: err.response?.data?.message || 'Prerequisite validation failed.' });
    }
  };

  const handleEnrollCourse = async (courseId) => {
    if (enrolling !== null) return;
    setEnrolling(courseId);
    setOperationMessage(null);
    try {
      const { data } = await api.post('/enrollments/enroll', { course_id: courseId });
      if (data.success) {
        setOperationMessage({ text: data.message });
        setDrawerCourseId(null);
        await Promise.all([fetchCourses(), fetchEnrolledCourses()]);
      }
    } catch (error) {
      setOperationMessage({ error: true, text: error.response?.data?.message || 'Enrollment rejected.' });
      fetchCourses();
    } finally {
      setEnrolling(null);
    }
  };

  const openCourseDrawer = (courseId) => {
    setOperationMessage(null);
    setDrawerCourseId(courseId);
  };

  const openLearningHub = (courseId, tab = 'lessons') => {
    setHubTab(tab);
    setActiveCourseId(courseId);
    setLearningHubOpen(true);
  };

  return (
    <div className="campus-ui student-shell min-h-screen flex flex-col">
      <Navbar contextLabel={currentView} term={plan.term || 'All tracked terms'}
        onSearch={() => setCommandOpen(true)} shortcutLabel={shortcutLabel} />
      <PortalSidebar label="Student Portal" navigation={studentNavigation} activeTab={activeTab}
        onSelect={setActiveTab} countTab="my-courses" count={enrolledCourses.length}
        footer={<SemesterLoad {...load} compact />} />

      <motion.main className="portal-workspace flex-1" variants={entrance} initial={reduced ? false : 'hidden'} animate="visible">
        {/* TAB 1: COURSE CATALOG */}
        {activeTab === 'catalog' && (
          <section className="campus-panel-enter portal-catalog" aria-labelledby="catalog-heading">
            <header className="portal-catalog-heading">
              <div className="portal-catalog-overview">
                <div>
                  <h1 id="catalog-heading">Course catalog</h1>
                  <p>Explore courses and see which prerequisites you need before enrolling.</p>
                </div>
              </div>
              <SemesterMetrics unlockedCount={loading ? null : unlockedCount} courses={courses} onCourse={openCourseDrawer} {...load} />

              <div className="portal-filter-grid">
                <div className="portal-filter-field portal-filter-search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    ref={searchInput}
                    type="search"
                    aria-label="Search courses"
                    aria-keyshortcuts="Meta+K Control+K"
                    placeholder="Search by code, title, or keyword"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="portal-filter-control"
                  />
                  <kbd aria-hidden="true">{shortcutLabel}</kbd>
                </div>
                <div className="portal-filter-field portal-filter-select">
                  <select
                    aria-label="Filter by category"
                    value={selectedDomain}
                    onChange={(event) => setSelectedDomain(event.target.value)}
                    className="portal-filter-control"
                  >
                    <option value="">All Categories</option>
                    {domains.map((domain) => (
                      <option key={domain.domain_id} value={domain.domain_id}>{domain.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </div>
                <div className="portal-filter-field portal-filter-select">
                  <select
                    aria-label="Filter by difficulty"
                    value={selectedDifficulty}
                    onChange={(event) => setSelectedDifficulty(event.target.value)}
                    className="portal-filter-control"
                  >
                    <option value="">All Difficulties</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </div>
                <button type="button" aria-pressed={eligibleOnly}
                  onClick={() => setEligibleOnly((value) => !value)}
                  className="portal-filter-control portal-filter-toggle">
                  <CheckCircle size={16} aria-hidden="true" /> Eligible Only
                </button>
              </div>
              <div className="portal-catalog-toolbar">
                <MotionSegments label="Catalog view" layoutId="catalogView" value={catalogView}
                  onChange={setCatalogView} options={[
                    { id: 'grid', label: 'Grid View', icon: LayoutGrid },
                    { id: 'map', label: 'Prerequisite Graph View', icon: ListTree },
                  ]} />
                <button type="button" aria-pressed={recommendedOnly}
                  onClick={() => setRecommendedOnly((value) => !value)}
                  className="portal-filter-control portal-filter-toggle">
                  <Sparkles size={16} aria-hidden="true" /> Recommended
                </button>
              </div>
            </header>

            {catalogError && <p className="portal-feedback" role="alert">{catalogError} <button type="button" onClick={() => fetchCourses()}>Retry</button></p>}
            {operationMessage && (
              <p className="portal-feedback" role={operationMessage.error ? 'alert' : 'status'}>
                {operationMessage.text}
                <button type="button" aria-label="Dismiss message" onClick={() => setOperationMessage(null)}><X size={16} /></button>
              </p>
            )}
            <p className="portal-catalog-count" role="status">
              {loading ? 'Loading courses…' : `${visibleCourses.length} ${visibleCourses.length === 1 ? 'course' : 'courses'}`}
            </p>
            {/* Course Cards Grid */}
            {loading ? (
              <div className="portal-catalog-grid" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="portal-course-card portal-skeleton-card">
                    <div className="portal-course-icon" />
                    <div className="portal-skeleton-lines"><span /><span /><span /></div>
                    <div className="portal-skeleton-lines portal-course-meta"><span /><span /></div>
                  </div>
                ))}
              </div>
            ) : catalogView === 'map' && courses.length > 0 ? (
              <PrerequisiteMap courses={courses} visibleCourses={visibleCourses} onCourseSelected={openCourseDrawer} />
            ) : visibleCourses.length === 0 ? (
              <p className="portal-catalog-empty">No courses match your search criteria.</p>
            ) : (
              <div className="portal-catalog-grid">
                {visibleCourses.map((c) => {
                  const status = courseStatus(c);
                  const StatusIcon = status === 'locked' ? Lock : status === 'unknown' ? ShieldCheck : CheckCircle;
                  const statusLabel = { eligible: 'Eligible', locked: 'Locked', enrolled: 'Enrolled', unknown: 'Check eligibility' }[status];
                  const isRecommended = Number(c.is_interest_match) === 1;
                  const CategoryIcon = categoryIcons[c.domain_code] ?? BookOpen;
                  return (
                    <article key={c.course_id} className="portal-course-card">
                      <div className="portal-course-card-header">
                        <span className="portal-course-icon"><CategoryIcon size={17} aria-hidden="true" /></span>
                        <span className="portal-course-code">{c.course_code}</span>
                        <span className="portal-eligibility" data-status={status}>
                          <StatusIcon size={13} aria-hidden="true" /> {statusLabel}
                        </span>
                      </div>

                      <h2 className="portal-course-title line-clamp-1" title={c.title}>{c.title}</h2>
                      <p className="portal-course-description line-clamp-2">{c.description}</p>

                      <div className="portal-course-meta">
                        <div className="portal-course-instructor">
                          <span className="portal-instructor-avatar"><User size={13} aria-hidden="true" /></span>
                          <strong><span className="sr-only">Instructor: </span>{c.educator_name}</strong>
                          <span className="portal-course-hours campus-number">
                            <Clock size={13} aria-hidden="true" /> {c.duration_hours} hrs
                          </span>
                        </div>
                        <p className="portal-card-metrics">
                          <span className="portal-difficulty" data-level={c.difficulty_level}>{c.difficulty_level}</span>
                          <span><span className="campus-number">{Number(c.total_enrolled ?? 0)}</span> Enrolled</span>
                        </p>
                        <p>{c.domain_name}</p>
                        <div className="portal-course-status portal-prerequisite-footer">
                          {c.prerequisites.length > 0 && <span>Requires</span>}
                          {c.prerequisites.length ? c.prerequisites.map((prerequisite) => (
                            <button key={prerequisite.prerequisiteCourseId} type="button"
                              className="portal-prerequisite-badge campus-number"
                              data-satisfied={prerequisite.satisfied}
                              onClick={() => showCourse(prerequisite.courseCode)}
                              title={`Requires a score of at least ${prerequisite.minScorePercentage}% in ${prerequisite.courseCode}`}>
                              {prerequisite.courseCode}{prerequisite.satisfied === true ? ' ✓' : prerequisite.satisfied === false ? ' ✗' : ''}
                              <span className="sr-only">{prerequisite.satisfied === true ? ' met' : prerequisite.satisfied === false ? ' missing' : ''}</span>
                            </button>
                          )) : (
                            <span className="portal-open-access">
                              <CheckCircle size={13} aria-hidden="true" /> No prerequisites
                            </span>
                          )}
                          {isRecommended && (
                            <span className="portal-course-recommended">
                              <Sparkles size={13} aria-hidden="true" /> Recommended
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="portal-course-actions">
                        {status === 'eligible' && (
                          <button type="button" className="portal-course-primary" disabled={enrolling !== null}
                            onClick={() => handleEnrollCourse(c.course_id)}>
                            <Plus size={15} aria-hidden="true" /> {enrolling === c.course_id ? 'Enrolling…' : 'Enroll Course'}
                            <ArrowRight className="campus-cta-arrow" size={14} aria-hidden="true" />
                          </button>
                        )}
                        {status === 'locked' && (
                          <button type="button" disabled title="Pass the required prerequisites to enroll.">
                            <Lock size={14} aria-hidden="true" /> Locked (Missing Prereqs)
                          </button>
                        )}
                        <button type="button" onClick={() => openCourseDrawer(c.course_id)}>View Syllabus</button>
                        {(status === 'locked' || status === 'unknown') && (
                          <button type="button" onClick={() => handleVerifyPrerequisites(c.course_id)}>Check Prereqs</button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

          </section>
        )}

        {/* TAB 2: MY ENROLLED COURSES & LEARNING HUB */}
        {activeTab === 'my-courses' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  My Enrolled Courses & Learning Hub
                </h2>
                <p className="text-xs text-slate-500">
                  Access lessons, study materials, take assessments, and download course completion certificates.
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-3 py-1.5 rounded-xl">
                {enrolledCourses.length} Registered Courses
              </span>
            </div>

            {!enrollmentsReady ? (
              <div className="campus-panel" role="status">Enrollments are loading or temporarily unavailable. <button type="button" onClick={() => fetchEnrolledCourses()}>Refresh</button></div>
            ) : enrolledCourses.length === 0 ? (
              <div className="campus-panel learning-empty">
                <div>
                  <h3>Build your learning plan</h3>
                  <p>Start with a course you’re eligible to take. Generate a draft study schedule to see how it could fit your week.</p>
                  <div>
                    <button type="button" className="campus-primary-button" disabled={!unlockedCount} onClick={generateSchedule}>
                      <Sparkles size={16} aria-hidden="true" /> Auto-Generate Recommended Schedule
                    </button>
                    <button type="button" onClick={exploreEligible} className="campus-secondary-button">
                      Browse Eligible Courses <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <PrerequisitePreview compact />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {enrolledCourses.map((enr) => (
                  <div
                    key={enr.enrollment_id}
                    className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <span className="portal-course-code">
                        {enr.course_code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        enr.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {enr.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {enr.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Instructor: {enr.educator_name}</p>
                    </div>

                    <div className="learning-progress">
                      <ProgressRing value={Math.round(Number(enr.progress_percentage) || 0)} label="Curriculum progress" />
                      <span className="campus-number">{enr.completed_lessons} / {enr.total_lessons} lessons completed</span>
                    </div>
                    <LearningChecklist courseId={enr.course_id} progress={enr.progress_percentage} onComplete={refreshStudentCourses} />
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                      {enr.certificate_code ? (
                        <span className="text-xs font-bold text-emerald-600 flex items-center">
                          <Award className="w-4 h-4 mr-1 text-emerald-500" /> Grade: {enr.certificate_grade}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Pass final exam to earn cert</span>
                      )}

                      <button
                        onClick={() => openLearningHub(enr.course_id)}
                        className="campus-primary-button"
                      >
                        <PlayCircle size={16} aria-hidden="true" /> Resume Module
                        <ArrowRight className="campus-cta-arrow" size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COLLEGE ACADEMIC TRACKER */}
        {activeTab === 'college-tracker' && <div className="campus-panel-enter"><CollegeAcademicTracker plan={plan} onPlanChange={updatePlan} onSubjectsChanged={setCollegeSubjects} /></div>}

        {/* TAB 4: PERFORMANCE & STREAK DASHBOARD */}
        {activeTab === 'performance' && <div className="campus-panel-enter"><StudentPerformanceDashboard studentId={user.id} /></div>}

        {/* TAB 5: CALENDAR STUDY PLANNER */}
        {activeTab === 'calendar' && <div className="campus-panel-enter"><CalendarStudyPlanner enrolledCourses={enrolledCourses} draftCourses={draftCourses} studentId={user.id} /></div>}

        {/* TAB 6: PROFILE & SETTINGS */}
        {activeTab === 'profile' && <div className="campus-panel-enter"><StudentProfile /></div>}

      </motion.main>

      <footer className="portal-workspace-footer">University Course Enrollment & Prerequisite Engine</footer>

      {commandOpen && <CourseCommand courses={courses} onClose={() => setCommandOpen(false)} onCourse={(code) => {
        setCommandOpen(false);
        setActiveTab('catalog');
        showCourse(code);
      }} />}
      {drawerCourse && <CourseDrawer key={drawerCourse.course_id} course={drawerCourse} enrolling={enrolling}
        error={operationMessage?.error ? operationMessage.text : null}
        enrolled={enrolledCourses.some((course) => course.course_id === drawerCourse.course_id && course.status !== 'DROPPED')}
        onClose={() => setDrawerCourseId(null)}
        onEnroll={() => handleEnrollCourse(drawerCourse.course_id)}
        onPrerequisite={(code) => { setDrawerCourseId(null); showCourse(code); }}
        onResume={() => { setDrawerCourseId(null); openLearningHub(drawerCourse.course_id); }} />}

      {/* Prerequisite Verification Modal */}
      <PrerequisiteModal
        isOpen={prereqModalOpen}
        onClose={() => setPrereqModalOpen(false)}
        data={prereqData}
        onEnroll={handleEnrollCourse}
      />

      {/* Course Learning Hub Modal */}
      <CourseLearningHub
        isOpen={learningHubOpen}
        onClose={() => setLearningHubOpen(false)}
        courseId={activeCourseId}
        initialTab={hubTab}
        onCourseUpdated={() => {
          fetchCourses();
          fetchEnrolledCourses();
        }}
      />
    </div>
  );
}
