import React, { useState, useEffect } from 'react';
import api from '../api/client';
import paintedCover from '../assets/iris-course-cover.svg';
import { useAuth } from '../context/AuthContext';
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
  Filter, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Award,
  CheckCircle,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

const categoryArtwork = {
  SWE: { icon: Code2, hue: 220 },
  DBMS: { icon: Database, hue: 270 },
  AI_DS: { icon: Cpu, hue: 320 },
  WEB_CLOUD: { icon: Globe, hue: 174 },
  NET_SEC: { icon: ShieldCheck, hue: 37 },
};

// The bundled demo courses use stock photos. Course-specific images remain optional.
const stockPhotoPaths = new Set([
  '/photo-1517694712202-14dd9538aa97',
  '/photo-1555066931-4365d14bab8c',
  '/photo-1544383835-bda2bc66a55d',
  '/photo-1451187580459-43490279c0fa',
  '/photo-1620712943543-bcc4688e7485',
  '/photo-1581291518857-4e27b48ff24e',
]);

function courseImage(source) {
  if (!source) return null;
  try {
    const url = new URL(source, window.location.origin);
    if (url.hostname === 'images.unsplash.com' && stockPhotoPaths.has(url.pathname)) return null;
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function CourseArtwork({ source, code, category }) {
  const [status, setStatus] = useState('loading');
  const { icon: Icon, hue } = categoryArtwork[category] ?? { icon: BookOpen, hue: 210 };
  const image = courseImage(source);

  return (
    <div className="portal-course-artwork" style={{ '--course-hue': hue }}>
      {image && status !== 'failed' && (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className={status === 'ready' ? 'is-ready' : undefined}
          onLoad={() => setStatus('ready')}
          onError={() => setStatus('failed')}
        />
      )}
      <div className="portal-course-identity">
        <Icon size={30} strokeWidth={1.65} aria-hidden="true" />
        <span>{code}</span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Responsive Layout with Modern Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar Navigation */}
        <aside className="lg:w-60 flex-shrink-0">
          <nav aria-label="Student portal" className="portal-navigation rounded-2xl p-3 lg:sticky top-20 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
            
            <div className="col-span-full px-3 py-2 text-xs font-semibold uppercase tracking-wider">
              Student portal
            </div>

            <button
              aria-current={activeTab === 'catalog' ? 'page' : undefined}
              onClick={() => setActiveTab('catalog')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'catalog'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <BookOpen className="w-4 h-4" />
                <span>Course Catalog</span>
              </div>
            </button>

            <button
              aria-current={activeTab === 'my-courses' ? 'page' : undefined}
              onClick={() => setActiveTab('my-courses')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'my-courses'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <PlayCircle className="w-4 h-4" />
                <span>My Learning Hub</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'my-courses' ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}>
                {enrolledCourses.length}
              </span>
            </button>

            <button
              aria-current={activeTab === 'college-tracker' ? 'page' : undefined}
              onClick={() => setActiveTab('college-tracker')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'college-tracker'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Building2 className="w-4 h-4" />
                <span>College Tracker</span>
              </div>
            </button>

            <button
              aria-current={activeTab === 'performance' ? 'page' : undefined}
              onClick={() => setActiveTab('performance')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'performance'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Activity className="w-4 h-4" />
                <span>Analytics & Streak</span>
              </div>
            </button>

            <button
              aria-current={activeTab === 'calendar' ? 'page' : undefined}
              onClick={() => setActiveTab('calendar')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'calendar'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Calendar className="w-4 h-4" />
                <span>Study Planner</span>
              </div>
            </button>

            <button
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'profile'
                  ? 'portal-nav-active'
                  : 'portal-nav-link'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <User className="w-4 h-4" />
                <span>Profile & Settings</span>
              </div>
            </button>

          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          
          {/* TAB 1: COURSE CATALOG */}
          {activeTab === 'catalog' && (
            <section className="campus-panel-enter space-y-5" aria-labelledby="catalog-heading">
              <div className="portal-catalog-heading">
                <div className="portal-catalog-intro">
                  <h1 id="catalog-heading">Course catalog</h1>
                  <p>Explore courses and see which prerequisites you need before enrolling.</p>
                </div>
                <div className="portal-catalog-art">
                  <img src={paintedCover} alt="" width="800" height="500" className="portal-painted-cover" />
                </div>
              </div>
              
              {/* Search & Filter Bar */}
              <div className="portal-filter-bar">
                <div className="portal-filter-grid">
                  
                  {/* Search input */}
                  <div className="portal-filter-search">
                    <Search size={17} aria-hidden="true" />
                    <input
                      type="text"
                      aria-label="Search courses"
                      placeholder="Search by code, title, or keyword"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="portal-filter-control"
                    />
                  </div>

                  {/* Domain Category Filter */}
                  <select
                    aria-label="Filter by category"
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value)}
                    className="portal-filter-control"
                  >
                    <option value="">All Categories</option>
                    {domains.map((d) => (
                      <option key={d.domain_id} value={d.domain_id}>{d.name}</option>
                    ))}
                  </select>

                  {/* Difficulty Filter */}
                  <select
                    aria-label="Filter by difficulty"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="portal-filter-control"
                  >
                    <option value="">All Difficulties</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>

                  {/* Interest Match Toggle */}
                  <button
                    aria-pressed={recommendedOnly}
                    onClick={() => setRecommendedOnly(!recommendedOnly)}
                    className="portal-filter-control portal-filter-toggle"
                  >
                    {recommendedOnly ? <CheckCircle size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
                    Recommended
                  </button>

                </div>
              </div>

              <p className="portal-catalog-count" role="status">
                {loading ? 'Loading courses…' : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}
              </p>
              {/* Course Cards Grid */}
              {loading ? (
                <div>
                  <div className="portal-catalog-grid" aria-hidden="true">
                    {Array.from({ length: 6 }, (_, index) => (
                      <div key={index} className="portal-course-card portal-skeleton-card">
                        <div className="portal-course-banner" />
                        <div className="portal-skeleton-lines"><span /><span /><span /></div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : courses.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400">No courses match your search criteria.</p>
                </div>
              ) : (
                <div className="portal-catalog-grid">
                  {courses.map((c) => {
                    const isEnrolled = !!c.my_enrollment_status;
                    const isRecommended = Number(c.is_interest_match) === 1;
                    return (
                      <article
                        key={c.course_id}
                        className="portal-course-card bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          {/* Image banner */}
                          <div className="portal-course-banner">
                            <CourseArtwork key={c.thumbnail_url ?? ''} source={c.thumbnail_url} code={c.course_code} category={c.domain_code} />
                            <div className="portal-banner-badges">
                              <span className="portal-difficulty" data-level={c.difficulty_level}>
                                {c.difficulty_level}
                              </span>
                              {isRecommended && (
                                <span className="portal-course-recommended">
                                  <Sparkles size={11} aria-hidden="true" /> Recommended
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="portal-course-content p-4 sm:p-5">
                            <h2 className="portal-course-title">
                              {c.title}
                            </h2>

                            <p className="portal-course-description line-clamp-2">
                              {c.description}
                            </p>

                            <div className="portal-course-meta space-y-1 pt-1">
                              <p>Instructor: <strong className="text-slate-800 dark:text-slate-200">{c.educator_name}</strong></p>
                              <p>Category: <span>{c.domain_name}</span> • <span>{c.duration_hours} hrs</span></p>
                            </div>

                            {/* Prerequisites badge list */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                                Prerequisites:
                              </span>
                              {c.prerequisites && c.prerequisites.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {c.prerequisites.map((p) => (
                                    <span
                                      key={p.prerequisiteCourseId}
                                      className="portal-prerequisite-badge"
                                    >
                                      Requires {p.courseCode} (≥ {p.minScorePercentage}%)
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="portal-open-access text-[11px] font-semibold">
                                  None (Direct Open Access)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="portal-course-actions px-4 pb-4 sm:px-5 sm:pb-5 flex items-center gap-2">
                          <button
                            onClick={() => handleVerifyPrerequisites(c.course_id)}
                            className="flex-1 py-2 px-3 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-xl transition-colors flex items-center justify-center"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Check Prereqs
                          </button>

                          {isEnrolled ? (
                            <button
                              onClick={() => openLearningHub(c.course_id)}
                              className="portal-learn-button py-2 px-4 text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center"
                            >
                              <PlayCircle className="w-3.5 h-3.5 mr-1" /> Learn
                            </button>
                          ) : (
                            <button
                              onClick={() => handleEnrollCourse(c.course_id)}
                              className="py-2 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors"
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
