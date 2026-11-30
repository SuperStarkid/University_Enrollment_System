import React, { useState, useEffect } from 'react';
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
  CheckCircle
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
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my-courses' | 'college-tracker' | 'performance' | 'calendar' | 'profile'

  // Catalog State
  const [courses, setCourses] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [recommendedOnly, setRecommendedOnly] = useState(false);

  // Prerequisite check modal
  const [prereqModalOpen, setPrereqModalOpen] = useState(false);
  const [prereqData, setPrereqData] = useState(null);

  // Learning Hub Modal
  const [learningHubOpen, setLearningHubOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState(null);

  // Enrolled courses count
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  useEffect(() => {
    fetchDomains();
    fetchCourses();
    fetchEnrolledCourses();
  }, [searchTerm, selectedDomain, selectedDifficulty, recommendedOnly]);

  const fetchDomains = async () => {
    try {
      const res = await api.get('/domains');
      if (res.data.success) setDomains(res.data.domains);
    } catch (e) {
      console.error('Failed to load domains:', e);
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      let url = `/courses?search=${encodeURIComponent(searchTerm)}`;
      if (selectedDomain) url += `&domainId=${selectedDomain}`;
      if (selectedDifficulty) url += `&difficulty=${selectedDifficulty}`;
      if (recommendedOnly) url += `&isRecommended=true`;

      const res = await api.get(url);
      if (res.data.success) {
        setCourses(res.data.courses);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const res = await api.get('/enrollments/my-courses');
      if (res.data.success) {
        setEnrolledCourses(res.data.enrollments);
      }
    } catch (e) {
      console.error('Failed to load enrolled courses:', e);
    }
  };

  const handleVerifyPrerequisites = async (courseId) => {
    try {
      const res = await api.post('/enrollments/validate', { course_id: courseId });
      if (res.data.success) {
        setPrereqData(res.data);
        setPrereqModalOpen(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Prerequisite validation failed.');
    }
  };

  const handleEnrollCourse = async (courseId) => {
    try {
      const res = await api.post('/enrollments/enroll', { course_id: courseId });
      if (res.data.success) {
        alert(res.data.message);
        fetchCourses();
        fetchEnrolledCourses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Enrollment rejected.');
    }
  };

  const openLearningHub = (courseId) => {
    setActiveCourseId(courseId);
    setLearningHubOpen(true);
  };

  return (
    <div className="student-dashboard">
      <aside className="portal-sidebar">
        <div className="portal-sidebar-brand">
          <img src="/campus-mark.svg" width="36" height="36" alt="" />
          <span>Campus.</span>
        </div>
        <nav aria-label="Student portal" className="portal-navigation">
          <p className="portal-navigation-label">Student portal</p>
          {studentNavigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => setActiveTab(id)}
              className="portal-nav-link"
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              {id === 'my-courses' && <span className="portal-nav-count">{enrolledCourses.length}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <div className="portal-workspace">
        {/* TAB 1: COURSE CATALOG */}
        {activeTab === 'catalog' && (
          <section className="campus-panel-enter portal-catalog" aria-labelledby="catalog-heading">
            <header className="portal-catalog-heading">
              <h1 id="catalog-heading">Course catalog</h1>
              <p>Explore courses and see which prerequisites you need before enrolling.</p>

              <div className="portal-filter-grid">
                <div className="portal-filter-field portal-filter-search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    type="search"
                    aria-label="Search courses"
                    placeholder="Search by code, title, or keyword"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="portal-filter-control"
                  />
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
                <button
                  type="button"
                  aria-pressed={recommendedOnly}
                  onClick={() => setRecommendedOnly((value) => !value)}
                  className="portal-filter-control portal-filter-toggle"
                >
                  {recommendedOnly ? <CheckCircle size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
                  Recommended
                </button>
              </div>
            </header>

            <p className="portal-catalog-count" role="status">
              {loading ? 'Loading courses…' : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}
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
            ) : courses.length === 0 ? (
              <p className="portal-catalog-empty">No courses match your search criteria.</p>
            ) : (
              <div className="portal-catalog-grid">
                {courses.map((c) => {
                  const isEnrolled = !!c.my_enrollment_status;
                  const isRecommended = Number(c.is_interest_match) === 1;
                  const CategoryIcon = categoryIcons[c.domain_code] ?? BookOpen;
                  return (
                    <article key={c.course_id} className="portal-course-card">
                      <div className="portal-course-card-header">
                        <span className="portal-course-icon"><CategoryIcon size={17} aria-hidden="true" /></span>
                        <span className="portal-course-code">{c.course_code}</span>
                        <span className="portal-difficulty" data-level={c.difficulty_level}>
                          {c.difficulty_level}
                        </span>
                      </div>

                      <h2 className="portal-course-title">{c.title}</h2>
                      <p className="portal-course-description line-clamp-2">{c.description}</p>

                      <div className="portal-course-meta">
                        <div className="portal-course-instructor">
                          <span className="portal-instructor-avatar"><User size={13} aria-hidden="true" /></span>
                          <strong><span className="sr-only">Instructor: </span>{c.educator_name}</strong>
                          <span className="portal-course-hours">
                            <Clock size={13} aria-hidden="true" /> {c.duration_hours} hrs
                          </span>
                        </div>
                        <p>{c.domain_name}</p>
                        <div className="portal-course-status">
                          {c.prerequisites?.length ? c.prerequisites.map((prerequisite) => (
                            <span key={prerequisite.prerequisiteCourseId} className="portal-prerequisite-badge">
                              Requires {prerequisite.courseCode} (≥ {prerequisite.minScorePercentage}%)
                            </span>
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
                        <button type="button" onClick={() => handleVerifyPrerequisites(c.course_id)}>
                          <ShieldCheck size={15} aria-hidden="true" /> Check Prereqs
                        </button>
                        {isEnrolled ? (
                          <button
                            type="button"
                            onClick={() => openLearningHub(c.course_id)}
                            className="portal-course-primary"
                          >
                            <PlayCircle size={15} aria-hidden="true" /> Learn
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleEnrollCourse(c.course_id)}
                            className="portal-course-primary"
                          >
                            Enroll
                          </button>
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

            {enrolledCourses.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 p-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">You are not enrolled in any courses yet</h3>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="mt-4 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  Browse Course Catalog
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
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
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

                    {/* Actions */}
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
                        className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors flex items-center"
                      >
                        <PlayCircle className="w-4 h-4 mr-1.5" /> Continue Learning
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COLLEGE ACADEMIC TRACKER */}
        {activeTab === 'college-tracker' && <div className="campus-panel-enter"><CollegeAcademicTracker /></div>}

        {/* TAB 4: PERFORMANCE & STREAK DASHBOARD */}
        {activeTab === 'performance' && <div className="campus-panel-enter"><StudentPerformanceDashboard /></div>}

        {/* TAB 5: CALENDAR STUDY PLANNER */}
        {activeTab === 'calendar' && <div className="campus-panel-enter"><CalendarStudyPlanner /></div>}

        {/* TAB 6: PROFILE & SETTINGS */}
        {activeTab === 'profile' && <div className="campus-panel-enter"><StudentProfile /></div>}

      </div>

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
        onCourseUpdated={() => {
          fetchCourses();
          fetchEnrolledCourses();
        }}
      />
    </div>
  );
}
