import React, { useCallback, useEffect, useRef, useState } from 'react';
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

  useEffect(() => {
    const focusSearch = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || activeTab !== 'catalog') return;
      if (document.querySelector('dialog[open], [role="dialog"], .student-shell .fixed.inset-0')) return;
      event.preventDefault();
      searchInput.current?.focus();
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, [activeTab]);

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
        await Promise.all([fetchCourses(), fetchEnrolledCourses()]);
      }
    } catch (error) {
      setOperationMessage({ error: true, text: error.response?.data?.message || 'Enrollment rejected.' });
      fetchCourses();
    } finally {
      setEnrolling(null);
    }
  };

  const openLearningHub = (courseId, tab = 'lessons') => {
    setHubTab(tab);
    setActiveCourseId(courseId);
    setLearningHubOpen(true);
  };

  return (
    <div className="campus-ui student-shell min-h-screen flex flex-col">
      <Navbar contextLabel={currentView} term={plan.term || 'All tracked terms'} />
      <PortalSidebar label="Student Portal" navigation={studentNavigation} activeTab={activeTab}
        onSelect={setActiveTab} countTab="my-courses" count={enrolledCourses.length} />

      <main className="portal-workspace flex-1">
        {/* TAB 1: COURSE CATALOG */}
        {activeTab === 'catalog' && (
          <section className="campus-panel-enter portal-catalog" aria-labelledby="catalog-heading">
            <header className="portal-catalog-heading">
              <div className="portal-catalog-overview">
                <div>
                  <h1 id="catalog-heading">Course catalog</h1>
                  <p>Explore courses and see which prerequisites you need before enrolling.</p>
                </div>
                <section className="portal-credit-widget" aria-label="Enrollment and credit load">
                  <div className="portal-credit-details">
                    <div>
                      <span>Tracked college credits</span>
                      <strong className="campus-number">
                        {termCredits ?? '—'}{creditLimit > 0 && ` / ${creditLimit}`} credits
                      </strong>
                    </div>
                    <button type="button" onClick={() => setActiveTab('college-tracker')}>Plan credits</button>
                  </div>
                  {creditLimit > 0 && termCredits != null && (
                    <progress aria-label="Tracked credits against planned limit"
                      value={Math.min(termCredits, creditLimit)} max={creditLimit} />
                  )}
                  <span role="status">{loading ? 'Checking eligibility…' : `${unlockedCount} courses unlocked`}</span>
                </section>
              </div>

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
                <div className="portal-view-switch" role="group" aria-label="Catalog view">
                  <button type="button" aria-pressed={catalogView === 'grid'} onClick={() => setCatalogView('grid')}>
                    <LayoutGrid size={15} aria-hidden="true" /> Grid View
                  </button>
                  <button type="button" aria-pressed={catalogView === 'map'} onClick={() => setCatalogView('map')}>
                    <ListTree size={16} aria-hidden="true" /> Prerequisite Map
                  </button>
                </div>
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
              <PrerequisiteMap courses={courses} visibleCourses={visibleCourses} onCourseSelected={showCourse} />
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
                        <button type="button" onClick={() => openLearningHub(c.course_id, 'syllabus')}>View Syllabus</button>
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
              <div className="bg-white dark:bg-slate-800 p-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">You are not enrolled in any courses yet</h3>
                <button
                  type="button" onClick={exploreEligible}
                  className="campus-primary-button mx-auto mt-4"
                >
                  Explore Eligible Courses <ArrowRight className="campus-cta-arrow" size={14} aria-hidden="true" />
                </button>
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

                    {/* Progress bar */}
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1">
                        <span className="text-slate-500">Curriculum Progress</span>
                        <span className="font-bold text-indigo-600">{enr.progress_percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all"
                          style={{ width: `${enr.progress_percentage}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        {enr.completed_lessons} of {enr.total_lessons} lessons completed
                      </span>
                    </div>

                    <LearningChecklist key={enr.completed_lessons} courseId={enr.course_id} progress={enr.progress_percentage} />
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
                        <PlayCircle size={16} aria-hidden="true" /> Resume Learning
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
        {activeTab === 'performance' && <div className="campus-panel-enter"><StudentPerformanceDashboard /></div>}

        {/* TAB 5: CALENDAR STUDY PLANNER */}
        {activeTab === 'calendar' && <div className="campus-panel-enter"><CalendarStudyPlanner enrolledCourses={enrolledCourses} /></div>}

        {/* TAB 6: PROFILE & SETTINGS */}
        {activeTab === 'profile' && <div className="campus-panel-enter"><StudentProfile /></div>}

      </main>

      <footer className="portal-workspace-footer">University Course Enrollment & Prerequisite Engine</footer>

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
