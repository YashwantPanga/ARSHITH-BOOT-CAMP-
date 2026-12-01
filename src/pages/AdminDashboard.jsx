import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, BookOpen, Layers, HelpCircle, GraduationCap, 
  FolderCheck, Award, BarChart3, Settings, LogOut, Plus, Edit3, Trash2, 
  Copy, Eye, CheckCircle2, XCircle, AlertTriangle, Search, Filter, RefreshCw, 
  UserCheck, Shield, ChevronRight, ChevronLeft, Lock, Save, ExternalLink, Download, FileSpreadsheet, FileCheck,
  Check, X, AlertCircle, Clock, Calendar, CheckSquare, User, ArrowUpRight, Menu,
  ArrowUpDown, TrendingUp, Users, Github, Mail, Phone, Hash, ArrowLeft, IndianRupee, Gift
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../services/adminApi';

// Readable names for proctoring events recorded during the final exam.
const VIOLATION_LABEL = {
  TAB_SWITCH: 'Switched tab', WINDOW_BLUR: 'Left the exam window', FULLSCREEN_EXIT: 'Exited full screen', NAVIGATION: 'Pressed Back',
  CAMERA_OFF: 'Camera turned off', CAMERA_BLOCKED: 'Camera covered', NO_FACE: 'Face not visible', MULTIPLE_FACES: 'More than one person',
  IDENTITY_MISMATCH: 'Different person on camera', PHONE_DETECTED: 'Phone detected', LOOKING_DOWN: 'Looking down', LOOKING_AWAY: 'Looking away',
  HAND_NEAR_FACE: 'Hand near face (review)'
};
const violationLabel = (t) => VIOLATION_LABEL[t] || String(t || 'Event').replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase());
const warnTone = (n) => (n >= 3 ? 'bg-rose-50 text-rose-700 border-rose-200' : n > 0 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200');
import AdminQuizManager from '../components/AdminQuizManager';
import AdminQuizAnalytics from '../components/AdminQuizAnalytics';
import AdminReferrals from '../components/staff/AdminReferrals';
import AdminCampus from '../components/staff/AdminCampus';

// embedded: shown inside the normal site (under its header) on the profile page. initialSection opens a
// sidebar section directly (e.g. from the tool bar on a course page).
export default function AdminDashboard({ admin: adminProp, profile, onLogout, onCourseDataChanged, embedded = false, initialSection }) {
  // Sidebar tab state: 'dashboard' | 'students' | 'progress' | 'projects' | 'certificates' | 'export' | 'courses' | 'content' | 'assessments' | 'settings'
  const admin = profile || adminProp;
  const [activeSection, setActiveSection] = useState(initialSection || 'dashboard');
  useEffect(() => { if (initialSection) setActiveSection(initialSection); }, [initialSection]);
  // Each section is its own history entry, so the phone's Back button returns to the previous section.
  useEffect(() => {
    const onPop = () => { setActiveSection(new URLSearchParams(window.location.search).get('section') || 'dashboard'); setBuilderCourse(null); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Core Database Data States
  const [analytics, setAnalytics] = useState(null);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [projectSubmissions, setProjectSubmissions] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [payments, setPayments] = useState({ enabled: false, payments: [] });
  const [activityLogs, setActivityLogs] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Student Search, Filter, Sort & Pagination States
  const [studentSearch, setStudentSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('All');
  const [filterProgress, setFilterProgress] = useState('All');
  const [filterProject, setFilterProject] = useState('All');
  const [filterCert, setFilterCert] = useState('All');
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'email' | 'progress' | 'joinDate'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selected Student Profile Modal State
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  // While it is open: Esc closes it and the page behind does not scroll
  useEffect(() => {
    if (!selectedStudentDetail) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setSelectedStudentDetail(null); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [selectedStudentDetail]);

  // Course Progress View Selection State
  const [selectedProgressCourseId, setSelectedProgressCourseId] = useState('');

  // Course Management Modals & State
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [builderCourse, setBuilderCourse] = useState(null);

  // Module Modal
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);

  // Quiz Modal
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [editingQuizModule, setEditingQuizModule] = useState(null);

  // Project Review Modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Certificate Generation Modal
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [selectedCertStudent, setSelectedCertStudent] = useState('');
  const [selectedCertCourse, setSelectedCertCourse] = useState('');
  const [certGrade, setCertGrade] = useState('96% Distinction');
  const [forceCertOverride, setForceCertOverride] = useState(false);

  // Delete Confirmation Modal
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({ open: false, type: '', id: '', title: '' });

  // Notifications / Toast Feedback
  const [toast, setToast] = useState(null);

  // Delete a student's account and all its records (after a typed confirmation).
  const [deletingStudent, setDeletingStudent] = useState(false);
  const deleteStudentAccount = async (student) => {
    if (!student) return;
    const typed = window.prompt(`Delete ${student.name} (${student.email}) permanently?\n\nThis removes their login, enrollment, quiz and exam attempts, project submissions and certificates. It cannot be undone.\n\nType DELETE to confirm.`);
    if (typed !== 'DELETE') return;
    setDeletingStudent(true);
    try {
      const res = await api.deleteStudent(student.id);
      setSelectedStudentDetail(null);
      showToast(res.message || 'Student deleted');
      await refreshAllData();
    } catch (err) {
      showToast(err.message || 'Could not delete the student', 'error');
    } finally {
      setDeletingStudent(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Load backend data from real database
  const refreshAllData = async () => {
    setLoadingData(true);
    try {
      const [anRes, crRes, stRes, prRes, ceRes, lgRes] = await Promise.all([
        api.getAnalytics(),
        api.getAdminCourses(),
        api.getStudents(),
        api.getProjectSubmissions(),
        api.getCertificates(),
        api.getActivityLogs()
      ]);

      if (anRes.success) setAnalytics(anRes.overview);
      if (crRes.success) {
        setCourses(crRes.courses);
        if (onCourseDataChanged) onCourseDataChanged(crRes.courses);
      }
      if (stRes.success) setStudents(stRes.students);
      if (prRes.success) setProjectSubmissions(prRes.submissions);
      if (ceRes.success) setCertificates(ceRes.certificates);
      if (lgRes.success) setActivityLogs(lgRes.logs);
      api.getPayments().then(r => r.success && setPayments(r)).catch(() => {});
    } catch (err) {
      showToast(err.message || 'Failed to load backend data', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Automatic sign-out after 30 minutes without mouse, keyboard or touch activity.
  useEffect(() => {
    const IDLE_MS = 30 * 60 * 1000;
    let last = Date.now();
    const seen = () => { last = Date.now(); };
    const evs = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    evs.forEach(e => window.addEventListener(e, seen, { passive: true }));
    const t = setInterval(() => { if (Date.now() - last > IDLE_MS) { clearInterval(t); onLogout?.(); } }, 30000);
    return () => { clearInterval(t); evs.forEach(e => window.removeEventListener(e, seen)); };
  }, [onLogout]);

  // Students (and their live exam violations) refresh every 15 s while the dashboard is open.
  useEffect(() => {
    const t = setInterval(async () => {
      if (document.hidden) return;
      try { const r = await api.getStudents(); if (r.success) setStudents(r.students); } catch { /* next tick */ }
    }, 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    setSelectedStudentDetail(cur => (cur ? students.find(st => st.id === cur.id) || cur : cur));
  }, [students]);

  // Filtered and Sorted Students
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Search filter (name, email, id)
      if (studentSearch.trim()) {
        const q = studentSearch.toLowerCase().trim();
        const matchesName = String(student.name || '').toLowerCase().includes(q);
        const matchesEmail = String(student.email || '').toLowerCase().includes(q);
        const matchesId = String(student.id || '').toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesId) return false;
      }

      // Course filter
      if (filterCourse !== 'All') {
        const enrolled = student.enrolledCourses || [];
        const inCourse = enrolled.includes(filterCourse) || 
          student.primaryCourse === filterCourse ||
          (student.enrolledCourseDetails || []).some(cd => cd.courseId === filterCourse || cd.courseTitle === filterCourse);
        if (!inCourse) return false;
      }

      // Progress filter: Not Started (0%), In Progress (1-99%), Completed (100%)
      if (filterProgress !== 'All') {
        const prog = student.progress || 0;
        if (filterProgress === 'Not Started' && prog > 0) return false;
        if (filterProgress === 'In Progress' && (prog === 0 || prog === 100)) return false;
        if (filterProgress === 'Completed' && prog < 100) return false;
      }

      // Project Status filter
      if (filterProject !== 'All') {
        if (student.projectStatus !== filterProject) return false;
      }

      // Certificate Status filter
      if (filterCert !== 'All') {
        if (student.certificateStatus !== filterCert) return false;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = String(a.name || '').localeCompare(String(b.name || ''));
      } else if (sortBy === 'email') {
        comparison = String(a.email || '').localeCompare(String(b.email || ''));
      } else if (sortBy === 'progress') {
        comparison = (a.progress || 0) - (b.progress || 0);
      } else if (sortBy === 'joinDate') {
        comparison = new Date(a.joinDate || 0) - new Date(b.joinDate || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [students, studentSearch, filterCourse, filterProgress, filterProject, filterCert, sortBy, sortOrder]);

  // Pagination slice
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredStudents.slice(startIndex, startIndex + pageSize);
  }, [filteredStudents, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));

  // Export to Excel function (.xlsx)
  const handleExportToExcel = (dataToExport) => {
    const targetList = dataToExport || filteredStudents;
    if (targetList.length === 0) {
      showToast('No student records found to export.', 'error');
      return;
    }

    const rows = [];
    targetList.forEach(s => {
      const courseDetails = s.enrolledCourseDetails || [];
      if (courseDetails.length === 0) {
        rows.push({
          'Student ID': s.id || 'N/A',
          'Student Name': s.name || 'N/A',
          'Email Address': s.email || 'N/A',
          'Enrollment Date': s.joinDate || 'N/A',
          'Course Name': 'None',
          'Completion Percentage': '0%',
          'Completed Modules': 0,
          'Total Modules': 0,
          'Project Name': 'None',
          'GitHub Repository URL': 'N/A',
          'Project Submission Date': 'N/A',
          'Project Review Status': 'Not Submitted',
          'Admin Feedback': '',
          'Certificate Status': 'Not Earned',
          'Certificate Issue Date': 'N/A'
        });
        return;
      }

      courseDetails.forEach(cd => {
        const subs = cd.projectSubmissions || [];
        if (subs.length === 0) {
          rows.push({
            'Student ID': s.id || 'N/A',
            'Student Name': s.name || 'N/A',
            'Email Address': s.email || 'N/A',
            'Enrollment Date': s.joinDate || 'N/A',
            'Course Name': cd.courseTitle || 'N/A',
            'Completion Percentage': `${cd.progress}%`,
            'Completed Modules': cd.completedModulesCount,
            'Total Modules': cd.totalModules,
            'Project Name': 'None',
            'GitHub Repository URL': 'N/A',
            'Project Submission Date': 'N/A',
            'Project Review Status': cd.projectStatus || 'Not Submitted',
            'Admin Feedback': '',
            'Certificate Status': cd.certificateStatus,
            'Certificate Issue Date': cd.certificateIssueDate ? new Date(cd.certificateIssueDate).toLocaleDateString() : 'N/A'
          });
        } else {
          subs.forEach(sub => {
            rows.push({
              'Student ID': s.id || 'N/A',
              'Student Name': s.name || 'N/A',
              'Email Address': s.email || 'N/A',
              'Enrollment Date': s.joinDate || 'N/A',
              'Course Name': cd.courseTitle || 'N/A',
              'Completion Percentage': `${cd.progress}%`,
              'Completed Modules': cd.completedModulesCount,
              'Total Modules': cd.totalModules,
              'Project Name': sub.projectTitle || sub.projectId || 'Course Project',
              'GitHub Repository URL': sub.githubUrl || 'N/A',
              'Project Submission Date': sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'N/A',
              'Project Review Status': sub.status || 'Submitted',
              'Admin Feedback': sub.feedback || '',
              'Certificate Status': cd.certificateStatus,
              'Certificate Issue Date': cd.certificateIssueDate ? new Date(cd.certificateIssueDate).toLocaleDateString() : 'N/A'
            });
          });
        }
      });
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);

    ws['!cols'] = [
      { wch: 18 }, { wch: 22 }, { wch: 28 }, { wch: 15 }, { wch: 26 },
      { wch: 22 }, { wch: 18 }, { wch: 15 }, { wch: 30 }, { wch: 45 },
      { wch: 22 }, { wch: 20 }, { wch: 35 }, { wch: 18 }, { wch: 22 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `CodeLekho_Students_${dateStr}.xlsx`);
    showToast(`Exported ${rows.length} records to Excel`);
  };

  // Handlers for Course Management
  const handleSaveCourseSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const coursePayload = {
      title: formData.get('title'),
      category: formData.get('category'),
      level: formData.get('level'),
      duration: formData.get('duration'),
      price: Number(formData.get('price')),
      isFree: formData.get('isFree') === 'true',
      status: formData.get('status'),
      featured: formData.get('featured') === 'true',
      shortDescription: formData.get('shortDescription'),
      description: formData.get('description'),
      prerequisites: formData.get('prerequisites'),
      skills: formData.get('skills') ? formData.get('skills').split(',').map(s => s.trim()) : []
    };

    try {
      if (editingCourse) {
        const res = await api.updateCourse(editingCourse.id, coursePayload);
        showToast(res.message || 'Course updated successfully');
      } else {
        const res = await api.createCourse(coursePayload);
        showToast(res.message || 'New course published successfully');
      }
      setCourseModalOpen(false);
      setEditingCourse(null);
      refreshAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save course', 'error');
    }
  };

  const handleDuplicateCourse = async (id) => {
    try {
      const res = await api.duplicateCourse(id);
      showToast(res.message || 'Course duplicated');
      refreshAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmModal.open) return;
    try {
      if (deleteConfirmModal.type === 'course') {
        await api.deleteCourse(deleteConfirmModal.id, false);
        showToast('Course permanently deleted');
      } else if (deleteConfirmModal.type === 'archive-course') {
        await api.deleteCourse(deleteConfirmModal.id, true);
        showToast('Course archived successfully');
      } else if (deleteConfirmModal.type === 'module') {
        await api.deleteModule(builderCourse.id, deleteConfirmModal.id);
        showToast('Module deleted');
      } else if (deleteConfirmModal.type === 'certificate') {
        await api.revokeCertificate(deleteConfirmModal.id);
        showToast('Certificate revoked');
      }
      setDeleteConfirmModal({ open: false, type: '', id: '', title: '' });
      refreshAllData();
      if (builderCourse) {
        const updated = await api.getPublicCourse(builderCourse.id);
        if (updated.success) setBuilderCourse(updated.course);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Module Submit
  const handleSaveModuleSubmit = async (e) => {
    e.preventDefault();
    if (!builderCourse) return;
    const formData = new FormData(e.target);
    const modPayload = {
      title: formData.get('title'),
      description: formData.get('description'),
      published: formData.get('published') === 'true'
    };

    try {
      if (editingModule) {
        await api.updateModule(builderCourse.id, editingModule.id, modPayload);
        showToast('Module updated successfully');
      } else {
        await api.addModule(builderCourse.id, modPayload);
        showToast('Module added to course');
      }
      setModuleModalOpen(false);
      setEditingModule(null);
      const res = await api.getPublicCourse(builderCourse.id);
      if (res.success) setBuilderCourse(res.course);
      refreshAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Review Project Submit
  const handleReviewProjectSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    const formData = new FormData(e.target);
    const status = formData.get('status');
    const score = formData.get('score');
    const feedback = formData.get('feedback');

    try {
      await api.reviewProjectSubmission(selectedSubmission.id, status, score, feedback);
      showToast(`Project submission updated to ${status}`);
      setReviewModalOpen(false);
      setSelectedSubmission(null);
      refreshAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Certificate Generate Submit
  const handleGenerateCertificateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCertStudent || !selectedCertCourse) {
      showToast('Select student and course.', 'error');
      return;
    }

    try {
      const res = await api.generateCertificate(selectedCertStudent, selectedCertCourse, certGrade, forceCertOverride);
      showToast(res.message || 'Certificate generated successfully!');
      setCertModalOpen(false);
      refreshAllData();
    } catch (err) {
      showToast(err.message || 'Unable to generate certificate.', 'error');
    }
  };

  // Password Change Handler
  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');

    try {
      const res = await api.changeAdminPassword(currentPassword, newPassword, confirmPassword);
      showToast(res.message || 'Password changed successfully');
      e.target.reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Helper status color classes
  const getProgressColor = (pct) => {
    if (pct === 100) return 'bg-emerald-500';
    if (pct >= 50) return 'bg-teal-500';
    if (pct > 0) return 'bg-amber-500';
    return 'bg-slate-300';
  };

  const getProjectStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">Approved</span>;
      case 'Under Review':
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-amber-50 text-amber-700 border border-amber-200">Under Review</span>;
      case 'Needs Revision':
      case 'Resubmission Required':
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-rose-50 text-rose-700 border border-rose-200">Needs Revision</span>;
      case 'Submitted':
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-blue-50 text-blue-700 border border-blue-200">Submitted</span>;
      case 'Rejected':
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-rose-100 text-rose-800">Rejected</span>;
      default:
        return <span className="px-2.5 py-1 text-[10px] font-bold rounded-full uppercase bg-slate-100 text-slate-500">Not Submitted</span>;
    }
  };

  const getCertStatusBadge = (status, certId) => {
    if (status === 'Earned') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-emerald-50 text-emerald-700 border border-emerald-200" title={certId || ''}>
          <Award className="w-3 h-3 text-emerald-600" />
          <span>Earned</span>
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 text-[10px] font-bold rounded-full uppercase bg-slate-100 text-slate-500">
        Not Earned
      </span>
    );
  };

  // Sidebar navigation menu items matching specifications
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: GraduationCap, badge: students.length },
    { id: 'progress', label: 'Course Progress', icon: BarChart3 },
    { id: 'projects', label: 'Project Submissions', icon: FolderCheck, badge: projectSubmissions.filter(p => p.status === 'Submitted' || p.status === 'Under Review').length },
    { id: 'certificates', label: 'Certificates', icon: Award, badge: certificates.length },
    { id: 'payments', label: 'Payments', icon: IndianRupee, badge: payments.payments.filter(p => p.status === 'paid').length },
    { id: 'referrals', label: 'Refer & Earn', icon: Gift },
    { id: 'campus', label: 'Campus Rewards', icon: GraduationCap },
    { id: 'export', label: 'Export Reports', icon: FileSpreadsheet },
    { id: 'courses', label: 'Course Catalog', icon: BookOpen, badge: courses.length },
    { id: 'settings', label: 'Admin Settings', icon: Settings },
  ];

  // Sidebar groups (TailwindAdmin-style headings)
  const menuGroups = [
    { heading: 'Home', ids: ['dashboard'] },
    { heading: 'Learners', ids: ['students', 'progress', 'projects'] },
    { heading: 'Certificates', ids: ['certificates', 'export'] },
    { heading: 'Money', ids: ['payments', 'referrals', 'campus'] },
    { heading: 'Content', ids: ['courses'] },
    { heading: 'Account', ids: ['settings'] }
  ];
  const pageTitle = builderCourse ? `Course Content Builder: ${builderCourse.title}` :
    activeSection === 'dashboard' ? 'Dashboard' :
    activeSection === 'students' ? 'Students' :
    activeSection === 'progress' ? 'Course Progress' :
    activeSection === 'projects' ? 'Project Submissions' :
    activeSection === 'certificates' ? 'Certificates' :
    activeSection === 'payments' ? 'Payments' :
    activeSection === 'referrals' ? 'Refer & Earn' :
    activeSection === 'campus' ? 'Campus Rewards' :
    activeSection === 'export' ? 'Export Reports' :
    activeSection === 'courses' ? 'Course Catalog' : 'Admin Settings';
  const pageSubtitle = builderCourse ? 'Edit modules, lessons and quizzes for this course' :
    activeSection === 'dashboard' ? 'Overview of learners, projects and certificates' :
    activeSection === 'students' ? 'Student management & records' :
    activeSection === 'progress' ? 'Module scores, final exams and proctoring' :
    activeSection === 'projects' ? 'Review GitHub project submissions' :
    activeSection === 'certificates' ? 'Certificate management & verification' :
    activeSection === 'payments' ? 'Course and Interview Prep payments received through Cashfree' :
    activeSection === 'referrals' ? 'Referrers, commissions, withdrawals and the promotion' :
    activeSection === 'campus' ? 'Partner colleges, student verification, campaigns and vouchers' :
    activeSection === 'export' ? 'Download student data as Excel' :
    activeSection === 'courses' ? 'Manage the course catalog' : 'Admin account & security';
  const go = (id) => {
    setBuilderCourse(null); setMobileSidebarOpen(false);
    if (id === activeSection) return;
    setActiveSection(id);
    const url = new URL(window.location.href);
    if (id === 'dashboard') url.searchParams.delete('section'); else url.searchParams.set('section', id);
    window.history.pushState(null, '', url.pathname + url.search);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className={`admin-ui ${embedded ? "min-h-[calc(100vh-64px)] lg:min-h-[calc(100vh-78px)]" : "min-h-screen"} bg-[#F8F5EE] font-sans flex text-[#302B25]`}>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[70] px-4 py-3 rounded-[10px] shadow-lg border flex items-center gap-3 text-sm font-semibold animate-fade-in ${
          toast.type === 'error'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-white border-[#E6E1D6] text-[#013A2B]'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-rose-600" /> : <CheckCircle2 className="w-5 h-5 text-[#426557]" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* mobile overlay */}
      {mobileSidebarOpen && <div className="fixed inset-0 z-40 bg-[#0C2D26]/40 backdrop-blur-[1px] lg:hidden" onClick={() => setMobileSidebarOpen(false)} />}

      {/* Admin Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[270px] shrink-0 bg-white border-r border-[#E6E1D6] flex flex-col transform transition-transform duration-200 ${embedded ? "lg:sticky lg:top-[78px] lg:h-[calc(100vh-78px)]" : "lg:sticky lg:top-0 lg:h-screen"} lg:translate-x-0 ${
        mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="h-[70px] px-6 flex items-center justify-between shrink-0">
          <button onClick={() => go('dashboard')} className="flex items-center gap-2" aria-label="Admin dashboard">
            <img src="/codelekho-logo.svg" alt="CodeLekho" className="h-6 w-auto" />
            <span className="px-1.5 py-0.5 rounded-md bg-[#E8EFEA] text-[#013A2B] text-[10px] font-bold uppercase tracking-wider">Admin</span>
          </button>
          <button onClick={() => setMobileSidebarOpen(false)} className="lg:hidden p-1.5 rounded-full text-[#302B25]/60 hover:bg-[#E8EFEA]" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 pb-4">
          {menuGroups.map(g => (
            <div key={g.heading} className="mt-5 first:mt-2">
              <p className="mb-1.5 text-[12px] font-bold uppercase leading-[21px] text-[#302B25]/80">{g.heading}</p>
              {g.ids.map(id => {
                const item = menuItems.find(m => m.id === id);
                if (!item) return null;
                const Icon = item.icon;
                const isActive = activeSection === item.id && !builderCourse;
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`group w-full mt-0.5 flex items-center gap-3 px-3.5 h-11 rounded-[7px] text-[14.5px] transition-colors ${
                      isActive ? 'bg-[#013A2B] text-white shadow-[0_9px_17.5px_rgba(1,58,43,.18)]' : 'text-[#302B25] hover:bg-[#E8EFEA] hover:text-[#013A2B]'
                    }`}
                  >
                    <Icon className={`w-[19px] h-[19px] shrink-0 ${isActive ? 'text-white' : 'text-[#426557] group-hover:text-[#013A2B]'}`} />
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#E8EFEA] text-[#013A2B]'
                      }`}>{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* profile + sign out */}
        <div className="m-4 mt-0 p-3 rounded-[10px] bg-[#F8F5EE] border border-[#E6E1D6] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#013A2B] text-white font-semibold flex items-center justify-center shrink-0">
            {admin?.name ? admin.name.charAt(0) : 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#302B25] truncate">{admin?.name || 'Admin User'}</p>
            <p className="text-[11px] text-[#302B25]/55 truncate">{admin?.adminId || 'ARB-ADMIN-001'}</p>
          </div>
          <button onClick={onLogout} className="p-2 rounded-full text-[#302B25]/60 hover:text-rose-600 hover:bg-rose-50 transition" title="Sign out" aria-label="Sign out">
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className={`sticky ${embedded ? "top-16 lg:top-[78px]" : "top-0"} z-30 h-[70px] bg-white/95 backdrop-blur border-b border-[#E6E1D6] px-4 sm:px-6 lg:px-8 flex items-center gap-3`}>
          <button onClick={() => setMobileSidebarOpen(true)} className="lg:hidden p-2 -ml-1 rounded-full text-[#302B25] hover:bg-[#E8EFEA] hover:text-[#013A2B]" aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[12px] text-[#302B25]/55 hidden sm:block">Admin <span className="mx-1">/</span> <span className="text-[#426557]">{pageTitle}</span></p>
            <h1 className="text-[17px] sm:text-[18px] font-semibold text-[#302B25] leading-tight truncate">{pageTitle}</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={refreshAllData}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#302B25]/70 hover:bg-[#E8EFEA] hover:text-[#013A2B] transition"
              title="Refresh data"
              aria-label="Refresh data"
            >
              <RefreshCw className={`w-[18px] h-[18px] ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => handleExportToExcel()}
              className="hidden sm:inline-flex h-10 px-4 rounded-[7px] border border-[#426557]/40 text-[#013A2B] text-sm font-semibold hover:bg-[#E8EFEA] transition items-center gap-2"
              title="Export current student data to Excel"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export</span>
            </button>
            {activeSection === 'courses' && !builderCourse && (
              <button
                onClick={() => { setEditingCourse(null); setCourseModalOpen(true); }}
                className="h-10 px-4 rounded-[7px] bg-[#013A2B] text-white text-sm font-semibold hover:bg-[#0C2D26] shadow-[0_9px_17.5px_rgba(1,58,43,.15)] transition inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New course</span>
              </button>
            )}
            {activeSection === 'certificates' && (
              <button
                onClick={() => setCertModalOpen(true)}
                className="h-10 px-4 rounded-[7px] bg-[#013A2B] text-white text-sm font-semibold hover:bg-[#0C2D26] shadow-[0_9px_17.5px_rgba(1,58,43,.15)] transition inline-flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span className="hidden sm:inline">Generate certificate</span>
              </button>
            )}
            <div className="hidden md:flex items-center gap-2 pl-2 ml-1 border-l border-[#E6E1D6]">
              <div className="w-9 h-9 rounded-full bg-[#013A2B] text-white text-sm font-semibold flex items-center justify-center">{admin?.name ? admin.name.charAt(0) : 'A'}</div>
            </div>
          </div>
        </header>

      {/* Main Admin Portal Content */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-[30px] space-y-[30px]">
        {/* phones: every section as a tappable 3D icon badge (a grid on the dashboard, a slim strip elsewhere) */}
        {!builderCourse && (
          <nav aria-label="Admin sections" className={`lg:hidden ${activeSection === 'dashboard' ? 'adm-grid' : 'adm-strip -mx-4 px-4'}`}>
            {menuItems.map(item => {
              const Icon = item.icon;
              const on = activeSection === item.id;
              return (
                <button key={item.id} onClick={() => go(item.id)} className={`adm-tile ${on ? 'is-on' : ''}`} aria-current={on ? 'page' : undefined}>
                  <span className={`adm-badge adm-${item.id}`}>
                    <Icon className="w-[20px] h-[20px]" strokeWidth={2.1} />
                    {item.badge > 0 && <span className="adm-count">{item.badge > 99 ? '99+' : item.badge}</span>}
                  </span>
                  <span className="adm-label">{item.label.replace('Project Submissions', 'Projects').replace('Course Progress', 'Progress').replace('Course Catalog', 'Courses').replace('Export Reports', 'Reports').replace('Admin Settings', 'Settings').replace('Campus Rewards', 'Campus')}</span>
                </button>
              );
            })}
          </nav>
        )}
        <p className="-mb-4 text-sm text-[#302B25]/60 hidden sm:block">{pageSubtitle}</p>

        {/* ============================================================== */}
        {/* SECTION 1: DASHBOARD OVERVIEW */}
        {/* ============================================================== */}
        {activeSection === 'dashboard' && !builderCourse && (
          <div className="space-y-8">
            
            {/* Summary cards (tinted, TailwindAdmin style) */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
              {[
                { label: 'Registered students', value: analytics?.totalStudents || students.length, note: 'Database verified', icon: Users, tint: 'bg-[#E8EFEA]', ink: 'text-[#013A2B]', go: 'students' },
                { label: 'Active students', value: analytics?.activeStudents || students.filter(s => s.status === 'active').length, note: 'Currently enrolled', icon: UserCheck, tint: 'bg-[#EEF3F0]', ink: 'text-[#426557]', go: 'students' },
                { label: 'Course completions', value: analytics?.courseCompletions || 0, note: 'Quizzes & final passed', icon: CheckCircle2, tint: 'bg-[#F3EFE3]', ink: 'text-[#7A5A12]', go: 'progress' },
                { label: 'Projects submitted', value: analytics?.projectsSubmitted || projectSubmissions.length, note: 'GitHub repositories', icon: FolderCheck, tint: 'bg-[#F6EFE6]', ink: 'text-[#8A4B1C]', go: 'projects' },
                { label: 'Certificates earned', value: analytics?.certificatesEarned || certificates.filter(c => c.status === 'active').length, note: 'QR-code verified', icon: Award, tint: 'bg-[#EFEDE9]', ink: 'text-[#302B25]', go: 'certificates' }
              ].map(c => (
                <button key={c.label} onClick={() => go(c.go)} className={`adm-stat adm-stat-${c.go}${c.label.startsWith('Active') ? '-b' : ''} text-left`}>
                  <span className="adm-stat-icon"><c.icon className="w-[20px] h-[20px]" /></span>
                  <span className="adm-stat-label">{c.label}</span>
                  <span className="adm-stat-value">{c.value}</span>
                  <span className="adm-stat-note">{c.note}</span>
                </button>
              ))}
            </div>

            {/* Quick Overview Table Snapshots */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Student Roster Snapshot */}
              <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900">Registered Students Overview</h3>
                  <button onClick={() => go('students')} className="text-xs font-bold text-brand-700 hover:underline">View All Students →</button>
                </div>
                <div className="divide-y divide-slate-100 text-xs font-bold">
                  {students.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">No registered students yet.</p>
                  ) : (
                    students.slice(0, 4).map(st => (
                      <div key={st.id} className="py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-900 font-black flex items-center justify-center text-xs">
                            {st.name?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <p className="font-black text-slate-900">{st.name}</p>
                            <span className="text-[10px] text-slate-400">{st.email} • {st.primaryCourse}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-700">{st.progress || 0}%</span>
                          <button
                            onClick={() => setSelectedStudentDetail(st)}
                            className="px-2.5 py-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pending Project Submissions Snapshot */}
              <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900">Recent Project Submissions</h3>
                  <button onClick={() => go('projects')} className="text-xs font-bold text-brand-700 hover:underline">View Review Queue →</button>
                </div>
                <div className="divide-y divide-slate-100 text-xs font-bold">
                  {projectSubmissions.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">No project submissions yet.</p>
                  ) : (
                    projectSubmissions.slice(0, 4).map(sub => (
                      <div key={sub.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-black text-slate-900">{sub.projectTitle}</p>
                          <span className="text-[10px] text-slate-400">{sub.studentName} • {sub.courseTitle}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {getProjectStatusBadge(sub.status)}
                          <button
                            onClick={() => { setSelectedSubmission(sub); setReviewModalOpen(true); }}
                            className="px-2.5 py-1 text-[11px] font-bold bg-brand-900 text-white rounded-lg hover:bg-brand-800"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 2: STUDENTS OVERVIEW TABLE */}
        {/* ============================================================== */}
        {activeSection === 'students' && (
          <div className="bg-white rounded-3xl dark-bezel p-6 space-y-6">
            
            {/* Header with Title and Export Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900">Students Directory ({filteredStudents.length} of {students.length})</h2>
                <p className="text-xs font-semibold text-slate-500">Live database student accounts, progress tracking, and submissions</p>
              </div>
              <button
                onClick={() => handleExportToExcel(filteredStudents)}
                className="px-4 py-2 text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export to Excel (.xlsx)</span>
              </button>
            </div>

            {/* Filters Bar: Search, Course, Progress, Project, Certificate, Sort */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              
              {/* Search by Name or Email */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student by name or email..."
                  value={studentSearch}
                  onChange={(e) => { setStudentSearch(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none focus:border-brand-900"
                />
              </div>

              {/* Filter by Course */}
              <div>
                <select
                  value={filterCourse}
                  onChange={(e) => { setFilterCourse(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="All">All Courses</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              {/* Filter by Progress */}
              <div>
                <select
                  value={filterProgress}
                  onChange={(e) => { setFilterProgress(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="All">All Progress</option>
                  <option value="Not Started">Not Started (0%)</option>
                  <option value="In Progress">In Progress (1-99%)</option>
                  <option value="Completed">Completed (100%)</option>
                </select>
              </div>

              {/* Filter by Project Status */}
              <div>
                <select
                  value={filterProject}
                  onChange={(e) => { setFilterProject(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="All">All Projects</option>
                  <option value="Not Submitted">Not Submitted</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Needs Revision">Needs Revision</option>
                </select>
              </div>

              {/* Filter by Certificate Status */}
              <div>
                <select
                  value={filterCert}
                  onChange={(e) => { setFilterCert(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="All">All Certificates</option>
                  <option value="Earned">Earned</option>
                  <option value="Not Earned">Not Earned</option>
                </select>
              </div>

            </div>

            {/* Sort Controls Bar */}
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 font-bold gap-3 pt-1">
              <div className="flex items-center gap-2">
                <span>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2 py-1 bg-slate-100 rounded-lg text-slate-700 outline-none"
                >
                  <option value="name">Student Name</option>
                  <option value="email">Email Address</option>
                  <option value="progress">Course Progress</option>
                  <option value="joinDate">Enrollment Date</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 text-slate-700"
                  title="Toggle Ascending / Descending"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
                </button>
              </div>

              {(studentSearch || filterCourse !== 'All' || filterProgress !== 'All' || filterProject !== 'All' || filterCert !== 'All') && (
                <button
                  onClick={() => {
                    setStudentSearch('');
                    setFilterCourse('All');
                    setFilterProgress('All');
                    setFilterProject('All');
                    setFilterCert('All');
                    setCurrentPage(1);
                  }}
                  className="text-xs text-rose-600 hover:underline font-bold"
                >
                  Reset All Filters
                </button>
              )}
            </div>

            {/* Student Overview Table with Exact Columns:
                | Student Name | Email ID | Enrolled Course | Progress | Project Status | Certificate Status | Action | */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Email ID</th>
                    <th className="py-3 px-4">Enrolled Course</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4">Project Status</th>
                    <th className="py-3 px-4">Certificate Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold">
                  {paginatedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                        <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-700">No students found matching your search or filters.</p>
                        <p className="text-xs text-slate-400 mt-1">Try clearing filters or searching with a different keyword.</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedStudents.map((student) => {
                      const prog = student.progress || 0;
                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                          
                          {/* Student Name */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-900 font-black flex items-center justify-center text-xs shrink-0 border border-brand-200">
                                {student.name?.charAt(0) || 'S'}
                              </div>
                              <div>
                                <p className="font-black text-slate-900">{student.name}</p>
                                <span className="text-[10px] font-mono text-slate-400">{student.id}</span>
                              </div>
                            </div>
                          </td>

                          {/* Email ID */}
                          <td className="py-4 px-4 text-slate-600 font-medium font-mono text-[11px]">
                            {student.email}
                          </td>

                          {/* Enrolled Course */}
                          <td className="py-4 px-4 text-slate-800">
                            <p className="font-bold line-clamp-1">{student.primaryCourse}</p>
                            {student.enrolledCourses?.length > 1 && (
                              <span className="text-[10px] font-semibold text-slate-400">
                                +{student.enrolledCourses.length - 1} more course(s)
                              </span>
                            )}
                          </td>

                          {/* Progress */}
                          <td className="py-4 px-4">
                            <div className="w-32 space-y-1">
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                                <div className={`h-full transition-all duration-300 ${getProgressColor(prog)}`} style={{ width: `${prog}%` }}></div>
                              </div>
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-black text-slate-700">{prog}%</span>
                                <span className={`font-semibold ${prog === 100 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                  {student.completedModulesCount || 0}/{student.totalModules || 0} mods
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Project Status */}
                          <td className="py-4 px-4">
                            {getProjectStatusBadge(student.projectStatus)}
                          </td>

                          {/* Certificate Status */}
                          <td className="py-4 px-4">
                            {getCertStatusBadge(student.certificateStatus, student.certificateId)}
                          </td>

                          {/* Action */}
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => setSelectedStudentDetail(student)}
                              className="px-3 py-1.5 text-xs font-black text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-xl border border-brand-200 transition-all flex items-center gap-1.5 ml-auto cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-brand-700" />
                              <span>View Details</span>
                            </button>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredStudents.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500 font-bold">
                <div className="flex items-center gap-2">
                  <span>Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredStudents.length)} of {filteredStudents.length} students</span>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="ml-2 px-2 py-1 bg-slate-100 rounded-lg text-slate-700 outline-none"
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-3 py-1 bg-slate-50 border rounded-lg font-mono text-slate-800">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 3: COURSE PROGRESS BREAKDOWN */}
        {/* ============================================================== */}
        {activeSection === 'progress' && (
          <div className="space-y-6">
            
            {/* Course Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {courses.map(course => {
                const enrolled = students.filter(s => (s.enrolledCourses || []).includes(course.id));
                const completed = enrolled.filter(s => s.progress === 100 || (s.enrolledCourseDetails || []).some(cd => cd.courseId === course.id && cd.progress === 100));
                const completionRate = enrolled.length > 0 ? Math.round((completed.length / enrolled.length) * 100) : 0;
                const isSelected = selectedProgressCourseId === course.id;

                return (
                  <div
                    key={course.id}
                    onClick={() => setSelectedProgressCourseId(course.id)}
                    className={`bg-white p-5 rounded-3xl dark-bezel cursor-pointer transition-all border-2 ${
                      isSelected ? 'border-brand-900 shadow-md scale-[1.02]' : 'border-transparent hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-brand-50 text-brand-700">
                        {course.category}
                      </span>
                      <span className="text-xs font-black text-slate-900">{completionRate}% Completed</span>
                    </div>
                    <h3 className="text-sm font-black text-slate-900 line-clamp-1">{course.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">{course.modules?.length || 0} Modules • {enrolled.length} Enrolled</p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mt-3">
                      <div className="bg-brand-600 h-full" style={{ width: `${completionRate}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Exam proctoring at a glance (refreshes with the student list every 15 s) */}
            {(() => {
              const details = students.flatMap(st => (st.enrolledCourseDetails || []).filter(cd => !selectedProgressCourseId || cd.courseId === selectedProgressCourseId).map(cd => ({ st, cd })));
              const live = details.filter(x => x.cd.liveExam);
              const attempts = details.flatMap(x => x.cd.examAttempts || []);
              const cards = [
                { label: 'Exams running now', value: live.length, sub: live.length ? `${live.reduce((n, x) => n + x.cd.liveExam.violationCount, 0)} live warnings` : 'No exam in progress', tone: live.length ? 'text-rose-600' : 'text-slate-900', pulse: live.length > 0 },
                { label: 'Warnings recorded', value: attempts.reduce((n, a) => n + (a.violationCount || 0), 0), sub: `across ${attempts.length} submitted attempt${attempts.length === 1 ? '' : 's'}`, tone: 'text-amber-600' },
                { label: 'Ended by proctoring', value: attempts.filter(a => a.terminated).length, sub: '3 warnings reached', tone: 'text-rose-600' },
                { label: 'Identity flagged for review', value: attempts.filter(a => a.identity?.flaggedForReview).length, sub: 'face did not match during the exam', tone: 'text-amber-700' }
              ];
              return (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {cards.map(c => (
                    <div key={c.label} className="bg-white rounded-2xl dark-bezel p-4">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        {c.pulse && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />}{c.label}
                      </p>
                      <p className={`mt-1 text-2xl font-black ${c.tone}`}>{c.value}</p>
                      <p className="text-[11px] font-semibold text-slate-500">{c.sub}</p>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Students Enrolled in Selected Course */}
            <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {selectedProgressCourseId ? `Students in: ${courses.find(c => c.id === selectedProgressCourseId)?.title || selectedProgressCourseId}` : 'All Enrolled Course Progress'}
                  </h3>
                  <span className="text-xs font-semibold text-slate-500">Live module passing scores, quiz attempts, and final exam status</span>
                </div>
                {selectedProgressCourseId && (
                  <button onClick={() => setSelectedProgressCourseId('')} className="text-xs font-bold text-brand-700 hover:underline">
                    Show All Courses
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Enrolled Course</th>
                      <th className="py-3 px-4">Modules Passed</th>
                      <th className="py-3 px-4">Progress</th>
                      <th className="py-3 px-4">Final Exam</th>
                      <th className="py-3 px-4">Proctoring</th>
                      <th className="py-3 px-4">Certificate</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-bold">
                    {students.filter(s => !selectedProgressCourseId || (s.enrolledCourses || []).includes(selectedProgressCourseId)).length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold">
                          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm font-bold text-slate-700">No enrolled students in this course yet.</p>
                        </td>
                      </tr>
                    ) : (
                      students
                        .filter(s => !selectedProgressCourseId || (s.enrolledCourses || []).includes(selectedProgressCourseId))
                        .map(student => {
                          const targetDetail = (student.enrolledCourseDetails || []).find(cd => !selectedProgressCourseId || cd.courseId === selectedProgressCourseId) || student;
                          const prog = targetDetail.progress || 0;
                          return (
                            <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                              <td className="py-4 px-4">
                                <p className="font-black text-slate-900">{student.name}</p>
                                <span className="text-[10px] text-slate-400">{student.email}</span>
                              </td>
                              <td className="py-4 px-4 text-slate-700">
                                {targetDetail.courseTitle || student.primaryCourse}
                              </td>
                              <td className="py-4 px-4">
                                <span className="px-2 py-1 bg-slate-100 rounded-lg text-slate-700 text-[11px] font-extrabold">
                                  {targetDetail.completedModulesCount || 0} / {targetDetail.totalModules || 0}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <div className="w-28 space-y-1">
                                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                    <div className={`h-full ${getProgressColor(prog)}`} style={{ width: `${prog}%` }}></div>
                                  </div>
                                  <span className="text-[10px] text-slate-500 font-bold">{prog}%</span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                {targetDetail.passedFinal ? (
                                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Passed ({targetDetail.finalScore || '92'}%)
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-slate-400 font-medium">Pending</span>
                                )}
                              </td>
                              <td className="py-4 px-4">
                                {(() => {
                                  const live = targetDetail.liveExam;
                                  const last = (targetDetail.examAttempts || [])[0];
                                  if (live) return (
                                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-black rounded-full border ${warnTone(live.violationCount)}`}>
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" /> LIVE · {live.violationCount} warning{live.violationCount === 1 ? '' : 's'}
                                    </span>
                                  );
                                  if (!last) return <span className="text-[11px] text-slate-400 font-medium">No attempt</span>;
                                  return (
                                    <div className="space-y-1">
                                      <span className={`inline-block px-2 py-0.5 text-[10px] font-black rounded-full border ${warnTone(last.violationCount)}`}>
                                        {last.terminated ? 'Ended · ' : ''}{last.violationCount} warning{last.violationCount === 1 ? '' : 's'}
                                      </span>
                                      {last.identity?.flaggedForReview && <span className="block text-[10px] font-bold text-amber-700">Identity flagged for review</span>}
                                      {(targetDetail.examAttempts || []).length > 1 && <span className="block text-[10px] text-slate-400">{targetDetail.examAttempts.length} attempts · {targetDetail.totalViolations} total</span>}
                                    </div>
                                  );
                                })()}
                              </td>
                              <td className="py-4 px-4">
                                {getCertStatusBadge(targetDetail.certificateStatus, targetDetail.certificateId)}
                              </td>
                              <td className="py-4 px-4 text-right">
                                <button
                                  onClick={() => setSelectedStudentDetail(student)}
                                  className="px-3 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                                >
                                  View Details
                                </button>
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 4: GITHUB PROJECT SUBMISSION REVIEWS */}
        {/* ============================================================== */}
        {activeSection === 'projects' && (
          <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900">Project Submissions ({projectSubmissions.length})</h2>
                <span className="text-xs font-semibold text-slate-500">Student GitHub repository capstone submissions review queue</span>
              </div>
              <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                {projectSubmissions.filter(p => p.status === 'Submitted' || p.status === 'Under Review').length} Pending Review
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Course & Project</th>
                    <th className="py-3 px-4">GitHub Repository</th>
                    <th className="py-3 px-4">Submitted Date</th>
                    <th className="py-3 px-4">Review Status</th>
                    <th className="py-3 px-4">Admin Feedback</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold">
                  {projectSubmissions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <FolderCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-700">No project submissions available.</p>
                      </td>
                    </tr>
                  ) : (
                    projectSubmissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                        
                        {/* Student */}
                        <td className="py-4 px-4">
                          <p className="font-black text-slate-900">{sub.studentName}</p>
                          <span className="text-[10px] text-slate-400 font-mono">{sub.studentEmail || sub.userId}</span>
                        </td>

                        {/* Course & Project */}
                        <td className="py-4 px-4">
                          <p className="text-slate-900 font-bold">{sub.projectTitle}</p>
                          <span className="text-[10px] text-slate-400">{sub.courseTitle}</span>
                        </td>

                        {/* Clickable GitHub Repository URL */}
                        <td className="py-4 px-4">
                          {sub.githubUrl ? (
                            <a
                              href={sub.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-900 font-mono text-[11px] transition-colors group"
                              title="Open GitHub Repository in new tab"
                            >
                              <Github className="w-3.5 h-3.5 text-slate-700" />
                              <span className="truncate max-w-[200px]">{sub.githubUrl.replace('https://github.com/', '')}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-slate-700" />
                            </a>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>

                        {/* Submitted Date */}
                        <td className="py-4 px-4 text-slate-600 font-medium text-[11px]">
                          {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'N/A'}
                        </td>

                        {/* Review Status */}
                        <td className="py-4 px-4">
                          {getProjectStatusBadge(sub.status)}
                        </td>

                        {/* Feedback */}
                        <td className="py-4 px-4 text-slate-500 font-medium max-w-[200px] truncate" title={sub.feedback || ''}>
                          {sub.feedback || <span className="text-slate-300 italic">No feedback yet</span>}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedSubmission(sub);
                              setReviewModalOpen(true);
                            }}
                            className="px-3.5 py-1.5 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-sm transition-all cursor-pointer"
                          >
                            Review / Grade
                          </button>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 5: CERTIFICATE MANAGEMENT */}
        {/* ============================================================== */}
        {activeSection === 'certificates' && (
          <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900">Issued Certificates ({certificates.length})</h2>
                <span className="text-xs font-semibold text-slate-500">Tamper-proof verifiable credentials with public QR codes</span>
              </div>
              <button
                onClick={() => setCertModalOpen(true)}
                className="px-4 py-2 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Issue Certificate</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                    <th className="py-3 px-4">Certificate ID</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Grade / Score</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold">
                  {certificates.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                        <Award className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-700">No certificates issued yet.</p>
                      </td>
                    </tr>
                  ) : (
                    certificates.map((cert) => (
                      <tr key={cert.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-4 font-mono text-[11px] text-brand-900 font-extrabold">{cert.certificateId || cert.id}</td>
                        <td className="py-4 px-4 font-black text-slate-900">{cert.studentName}</td>
                        <td className="py-4 px-4 text-slate-700">{cert.courseTitle}</td>
                        <td className="py-4 px-4 font-extrabold text-emerald-700">{cert.grade || 'Passed'}</td>
                        <td className="py-4 px-4 text-slate-500 font-medium">{cert.issueDate || new Date(cert.createdAt).toLocaleDateString()}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${
                            cert.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {cert.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right space-x-2">
                          <a
                            href={`/verify/${cert.certificateId || cert.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                          >
                            <span>Verify</span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'referrals' && <AdminReferrals notify={showToast} />}
        {activeSection === 'campus' && <AdminCampus notify={showToast} />}

        {activeSection === 'payments' && (() => {
          const paid = payments.payments.filter(p => p.status === 'paid');
          const total = paid.reduce((sum, p) => sum + p.amount, 0) / 100;
          return (
            <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Payments ({paid.length} paid · ₹{total.toLocaleString('en-IN')})</h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {payments.enabled ? `Online payment is on (${payments.mode === 'production' ? 'live' : 'test mode'}). Refunds are made from the Cashfree Dashboard.` : 'Online payment is off - add the Cashfree keys to the server .env to turn it on.'}
                  </span>
                </div>
                <a href="https://merchant.cashfree.com/" target="_blank" rel="noreferrer" className="px-4 py-2 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-md inline-flex items-center gap-2 self-start sm:self-auto">
                  Cashfree Dashboard <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Payment ID</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-bold">
                    {payments.payments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                          <IndianRupee className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm font-bold text-slate-700">No payments yet.</p>
                        </td>
                      </tr>
                    ) : payments.payments.map(p => (
                      <tr key={p.orderId} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-4 text-slate-500 font-medium">{new Date(p.paidAt || p.createdAt).toLocaleString('en-IN')}</td>
                        <td className="py-4 px-4 text-slate-900">{p.email}</td>
                        <td className="py-4 px-4 text-slate-700">{p.courseTitle}</td>
                        <td className="py-4 px-4 font-extrabold text-slate-900">₹{p.amount / 100}</td>
                        <td className="py-4 px-4 font-mono text-[11px] text-brand-900">{p.paymentId || <span className="text-slate-400">{p.orderId}</span>}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${p.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'}`}>
                            {p.status === 'paid' ? 'Paid' : 'Not completed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* ============================================================== */}
        {/* SECTION 6: EXPORT REPORTS CENTER */}
        {/* ============================================================== */}
        {activeSection === 'export' && (
          <div className="bg-white rounded-3xl dark-bezel p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900">Export Student Data to Excel</h2>
                <p className="text-xs font-semibold text-slate-500">
                  Generate standardized .xlsx workbooks compatible with Microsoft Excel and Google Sheets
                </p>
              </div>
              <button
                onClick={() => handleExportToExcel(filteredStudents)}
                className="px-6 py-3 text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-2xl shadow-lg transition-all flex items-center gap-2.5 cursor-pointer self-start sm:self-auto"
              >
                <Download className="w-4.5 h-4.5" />
                <span>Download Excel File (.xlsx)</span>
              </button>
            </div>

            {/* Included Columns Description Box */}
            <div className="p-5 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-900 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-brand-700" />
                <span>15 Standardized Export Columns Included:</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-[11px] font-bold text-slate-700">
                <div className="p-2 bg-white rounded-xl border border-brand-100">1. Student ID</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">2. Student Name</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">3. Email Address</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">4. Enrollment Date</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">5. Course Name</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">6. Completion %</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">7. Completed Modules</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">8. Total Modules</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">9. Project Name</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">10. GitHub Repo URL</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">11. Submission Date</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">12. Review Status</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">13. Admin Feedback</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">14. Certificate Status</div>
                <div className="p-2 bg-white rounded-xl border border-brand-100">15. Issue Date</div>
              </div>
            </div>

            {/* Quick Export Filters */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">Export Filter Parameters</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter by Course</label>
                  <select
                    value={filterCourse}
                    onChange={(e) => setFilterCourse(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="All">All Courses ({students.length} students)</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter by Progress</label>
                  <select
                    value={filterProgress}
                    onChange={(e) => setFilterProgress(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="All">All Progress States</option>
                    <option value="Not Started">Not Started (0%)</option>
                    <option value="In Progress">In Progress (1-99%)</option>
                    <option value="Completed">Completed (100%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Project Status</label>
                  <select
                    value={filterProject}
                    onChange={(e) => setFilterProject(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="All">All Projects</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Approved">Approved</option>
                    <option value="Needs Revision">Needs Revision</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Certificate Status</label>
                  <select
                    value={filterCert}
                    onChange={(e) => setFilterCert(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="All">All Certificates</option>
                    <option value="Earned">Earned Only</option>
                    <option value="Not Earned">Not Earned Only</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Live Records Count and Direct Download */}
            <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Ready to export: <strong className="text-brand-900">{filteredStudents.length} student records</strong> matching selected criteria
              </span>
              <button
                onClick={() => handleExportToExcel(filteredStudents)}
                className="px-5 py-2 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export ({filteredStudents.length}) Records Now</span>
              </button>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 7: COURSE CATALOG (ORIGINAL FEATURE PRESERVED) */}
        {/* ============================================================== */}
        {activeSection === 'courses' && (
          <div className="bg-white rounded-3xl dark-bezel p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900">CodeLekho Courses ({courses.length})</h2>
              <button
                onClick={() => { setEditingCourse(null); setCourseModalOpen(true); }}
                className="px-4 py-2 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>New Course</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => (
                <div key={course.id} className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 text-[10px] font-black rounded-full uppercase bg-brand-50 text-brand-700">
                      {course.category}
                    </span>
                    <span className="text-xs font-black text-slate-900">
                      {course.modules?.length || 0} Modules
                    </span>
                  </div>
                  <h3 className="text-base font-black text-slate-900">{course.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{course.description || course.shortDescription}</p>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => { setEditingCourse(course); setCourseModalOpen(true); }}
                      className="px-3 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDuplicateCourse(course.id)}
                      className="px-3 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200"
                    >
                      Duplicate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SECTION 8: ADMIN SETTINGS & SECURITY */}
        {/* ============================================================== */}
        {activeSection === 'settings' && (
          <div className="max-w-2xl bg-white rounded-3xl dark-bezel p-8 space-y-6">
            <h2 className="text-xl font-black text-slate-900 pb-4 border-b border-slate-100">
              Admin Profile & Password Security
            </h2>

            <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  required
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border-2 border-slate-200 rounded-xl outline-none focus:border-brand-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  required
                  placeholder="Min 6 characters"
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border-2 border-slate-200 rounded-xl outline-none focus:border-brand-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border-2 border-slate-200 rounded-xl outline-none focus:border-brand-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl border-2 border-brand-800 cursor-pointer"
              >
                Update Admin Password
              </button>
            </form>
          </div>
        )}

      </main>
      </div>

      {/* ============================================================== */}
      {/* STUDENT DETAILS MODAL (SPECIFICATION REQUIREMENT 4) */}
      {/* ============================================================== */}
      {selectedStudentDetail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedStudentDetail(null)}>
          <div className="bg-white rounded-3xl max-w-3xl w-full px-6 pb-6 sm:px-8 sm:pb-8 dark-bezel relative max-h-[92vh] overflow-y-auto overscroll-contain space-y-6 shadow-2xl animate-scale-in" role="dialog" aria-modal="true" aria-label="Student details" onClick={(e) => e.stopPropagation()}>

            {/* Back / close bar - stays at the top while the details scroll */}
            <div className="sticky top-0 z-10 -mx-6 sm:-mx-8 px-4 sm:px-6 py-3 bg-white/95 border-b border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-semibold text-[#013A2B] hover:bg-[#E8EFEA] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to students
              </button>
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Header */}
            <div className="flex items-start gap-4 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-brand-900 text-emerald-400 font-black flex items-center justify-center text-xl shrink-0 shadow-md">
                {selectedStudentDetail.name?.charAt(0) || 'S'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900">{selectedStudentDetail.name}</h2>
                  <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full uppercase ${
                    selectedStudentDetail.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700'
                  }`}>
                    {selectedStudentDetail.status || 'Active'}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500 mt-0.5">{selectedStudentDetail.email}</p>
                <p className="text-[11px] font-mono font-bold text-brand-700 mt-0.5">ID: {selectedStudentDetail.id}</p>
              </div>
            </div>

            {/* Profile Overview Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Registration No</span>
                <span className="font-extrabold text-slate-800">{selectedStudentDetail.regNo || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Phone</span>
                <span className="font-extrabold text-slate-800">{selectedStudentDetail.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Enrollment Date</span>
                <span className="font-extrabold text-slate-800">{selectedStudentDetail.joinDate || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Last Activity</span>
                <span className="font-extrabold text-slate-800">{selectedStudentDetail.lastActivity ? new Date(selectedStudentDetail.lastActivity).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>

            {/* Enrolled Course & Progress Breakdown */}
            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-700" />
                <span>Enrolled Course Progress</span>
              </h3>

              {(selectedStudentDetail.enrolledCourseDetails || []).map((cd) => (
                <div key={cd.courseId} className="p-5 rounded-2xl border-2 border-slate-100 bg-white space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-base font-black text-slate-900">{cd.courseTitle}</h4>
                      <span className="text-[11px] font-semibold text-slate-400">{cd.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-slate-900">{cd.progress}%</span>
                      <span className="text-[11px] text-slate-400 block">{cd.completedModulesCount} of {cd.totalModules} Modules Passed</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border">
                    <div className={`h-full transition-all ${getProgressColor(cd.progress)}`} style={{ width: `${cd.progress}%` }}></div>
                  </div>

                  {/* Completed Modules List */}
                  {cd.completedModules && cd.completedModules.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Completed Modules & Quizzes ({cd.completedModules.length}):</span>
                      </p>
                      <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                        {cd.completedModules.map(m => (
                          <div key={m.id} className="p-2 bg-emerald-50/60 rounded-xl flex items-center justify-between text-xs font-bold text-slate-800">
                            <span className="truncate max-w-[400px]">{m.title}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-200/80 text-emerald-900 shrink-0">
                              Score: {m.score}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pending Modules List */}
                  {cd.pendingModules && cd.pendingModules.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Pending Modules ({cd.pendingModules.length}):</span>
                      </p>
                      <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                        {cd.pendingModules.map(m => (
                          <div key={m.id} className="p-2 bg-slate-50 rounded-xl flex items-center justify-between text-xs text-slate-600">
                            <span className="truncate">{m.title}</span>
                            <span className="text-[10px] text-slate-400">Not Completed</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Final Exam Status */}
                  <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs font-bold">
                    <span>Final Assessment Status:</span>
                    {cd.passedFinal ? (
                      <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-emerald-100 text-emerald-900 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Passed ({cd.finalScore || '92'}%)
                      </span>
                    ) : (
                      <span className="text-slate-400 font-medium">Not yet passed</span>
                    )}
                  </div>

                  {/* Final exam proctoring: live exam + every attempt with each violation */}
                  {(cd.liveExam || (cd.examAttempts || []).length > 0) && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-brand-700" />
                        <span>Exam proctoring ({cd.totalViolations || 0} warnings across {(cd.examAttempts || []).length} attempt{(cd.examAttempts || []).length === 1 ? '' : 's'})</span>
                      </p>
                      {cd.liveExam && (
                        <div className="p-3 rounded-xl border-2 border-rose-200 bg-rose-50/60 space-y-1.5">
                          <p className="text-xs font-black text-rose-800 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Exam in progress · started {new Date(cd.liveExam.startedAt).toLocaleTimeString()} · {cd.liveExam.violationCount}/3 warnings</p>
                          {cd.liveExam.events.length === 0 && <p className="text-[11px] text-slate-500">No problems detected so far.</p>}
                          {cd.liveExam.events.map((e, i) => (
                            <div key={i} className="flex items-start justify-between gap-3 text-[11px]">
                              <span className={e.strike ? 'font-bold text-rose-800' : 'text-amber-800'}>{e.strike ? `Warning ${cd.liveExam.events.filter((x, k) => x.strike && k <= i).length}: ` : 'Flag: '}{violationLabel(e.type)} - <span className="font-normal text-slate-600">{e.message}</span></span>
                              <span className="text-slate-400 shrink-0">{new Date(e.at).toLocaleTimeString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {(cd.examAttempts || []).map(a => (
                        <div key={a.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-black text-slate-900">Attempt {a.attemptNumber} · {a.percentage}% · {a.passed ? 'Passed' : a.terminated ? 'Ended by proctoring' : 'Not passed'}</span>
                            <span className={`px-2 py-0.5 text-[10px] font-black rounded-full border ${warnTone(a.violationCount)}`}>{a.violationCount} warning{a.violationCount === 1 ? '' : 's'}</span>
                          </div>
                          <p className="text-[10.5px] text-slate-400">{a.submittedAt ? new Date(a.submittedAt).toLocaleString() : ''}</p>
                          {a.identity && (
                            <p className="text-[11px] text-slate-600">
                              Identity: face {a.identity.faceCaptured ? 'captured' : 'not captured'}{a.identity.idCardChecked ? ` · ID name ${a.identity.idCardMatched ? 'matched' : 'not matched'}` : ''}
                              {a.identity.averageMatch != null && <> · avg face match {a.identity.averageMatch}%</>}
                              {a.identity.mismatchedChecks > 0 && <> · {a.identity.mismatchedChecks} mismatched checks</>}
                            </p>
                          )}
                          {a.violations.length === 0 && a.flags.length === 0 && <p className="text-[11px] text-emerald-700 font-semibold">Clean attempt - no violations.</p>}
                          {a.violations.map((v, i) => (
                            <div key={i} className="flex items-start justify-between gap-3 text-[11px]">
                              <span className="text-rose-800 font-bold">Warning {i + 1}: {violationLabel(v.type)} - <span className="font-normal text-slate-600">{v.message}</span></span>
                              <span className="text-slate-400 shrink-0">{v.at ? new Date(v.at).toLocaleTimeString() : ''}</span>
                            </div>
                          ))}
                          {a.flags.map((f, i) => (
                            <div key={`f${i}`} className="flex items-start justify-between gap-3 text-[11px]">
                              <span className="text-amber-800">Flag: {violationLabel(f.type)}</span>
                              <span className="text-slate-400 shrink-0">{f.at ? new Date(f.at).toLocaleTimeString() : ''}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* GitHub Project Submissions Section */}
            <div className="space-y-3">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Github className="w-4 h-4 text-brand-700" />
                <span>GitHub Capstone & Mini Projects</span>
              </h3>

              {selectedStudentDetail.projectSubmissions && selectedStudentDetail.projectSubmissions.length > 0 ? (
                <div className="space-y-3">
                  {selectedStudentDetail.projectSubmissions.map(sub => (
                    <div key={sub.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-slate-900">{sub.projectTitle || sub.projectId}</span>
                        {getProjectStatusBadge(sub.status)}
                      </div>
                      
                      {/* Clickable GitHub Repo Link */}
                      {sub.githubUrl ? (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[11px] font-bold text-slate-500">Repository:</span>
                          <a
                            href={sub.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-700 hover:text-brand-900 font-mono font-bold underline"
                          >
                            <span>{sub.githubUrl}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No URL provided</span>
                      )}

                      {sub.submittedAt && (
                        <p className="text-[10px] text-slate-400">
                          Submitted on: {new Date(sub.submittedAt).toLocaleString()}
                        </p>
                      )}

                      {sub.feedback && (
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 mt-2">
                          <span className="font-black text-[10px] uppercase text-slate-400 block mb-0.5">Admin Feedback</span>
                          <p className="text-xs">{sub.feedback}</p>
                        </div>
                      )}

                      <button
                        onClick={() => { setSelectedSubmission(sub); setReviewModalOpen(true); }}
                        className="mt-2 px-3 py-1 bg-brand-900 text-white rounded-lg text-xs font-bold hover:bg-brand-800"
                      >
                        Review This Project
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  <p className="font-bold">No GitHub projects submitted yet.</p>
                </div>
              )}
            </div>

            {/* Certificate Details Section */}
            <div className="space-y-3">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-brand-700" />
                <span>Certificate Status</span>
              </h3>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-slate-900">Certificate:</span>
                    {getCertStatusBadge(selectedStudentDetail.certificateStatus, selectedStudentDetail.certificateId)}
                  </div>
                  {selectedStudentDetail.certificateId && (
                    <div className="mt-1 space-y-0.5">
                      <p className="font-mono text-[11px] text-brand-900 font-bold">ID: {selectedStudentDetail.certificateId}</p>
                      <p className="text-[11px] text-slate-500">Issued: {selectedStudentDetail.certificateIssueDate || 'October 2026'} • Grade: {selectedStudentDetail.certificateGrade || 'Distinction'}</p>
                    </div>
                  )}
                </div>

                {selectedStudentDetail.certificateId && (
                  <a
                    href={`/verify/${selectedStudentDetail.certificateId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-brand-900 text-white rounded-xl text-xs font-bold hover:bg-brand-800 flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => deleteStudentAccount(selectedStudentDetail)}
                disabled={deletingStudent}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" /> {deletingStudent ? 'Deleting…' : 'Delete account'}
              </button>
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="px-5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PROJECT REVIEW MODAL */}
      {/* ============================================================== */}
      {reviewModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 dark-bezel relative space-y-4 shadow-2xl">
            <button onClick={() => setReviewModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-black text-slate-900">Review Project Submission</h3>
            <p className="text-xs font-bold text-slate-600">Student: {selectedSubmission.studentName} ({selectedSubmission.studentEmail || selectedSubmission.userId})</p>

            <div className="p-3.5 bg-slate-50 rounded-2xl text-xs space-y-1.5">
              <p className="font-black text-slate-900">{selectedSubmission.projectTitle}</p>
              <p className="text-slate-500 font-semibold">{selectedSubmission.courseTitle}</p>
              {selectedSubmission.githubUrl && (
                <a
                  href={selectedSubmission.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-700 hover:underline font-mono text-[11px] pt-1"
                >
                  <Github className="w-3.5 h-3.5 text-slate-700" />
                  <span>{selectedSubmission.githubUrl}</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>

            <form onSubmit={handleReviewProjectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Decision Status</label>
                <select
                  name="status"
                  defaultValue={selectedSubmission.status}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="Approved">Approved</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Needs Revision">Needs Revision</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Score (0 - 100)</label>
                <input
                  type="number"
                  name="score"
                  defaultValue={selectedSubmission.score || 95}
                  min={0}
                  max={100}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feedback / Revision Comments</label>
                <textarea
                  name="feedback"
                  rows={3}
                  defaultValue={selectedSubmission.feedback || ''}
                  placeholder="Enter feedback or revision notes for the student..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl cursor-pointer"
              >
                Submit Review Decision
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* GENERATE CERTIFICATE MODAL */}
      {/* ============================================================== */}
      {certModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 dark-bezel relative space-y-4 shadow-2xl">
            <button onClick={() => setCertModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-black text-slate-900">Generate Student Certificate</h3>

            <form onSubmit={handleGenerateCertificateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student</label>
                <select
                  value={selectedCertStudent}
                  onChange={(e) => setSelectedCertStudent(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="">Select Student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
                <select
                  value={selectedCertCourse}
                  onChange={(e) => setSelectedCertCourse(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                >
                  <option value="">Select Course...</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grade / Distinction</label>
                <input
                  type="text"
                  value={certGrade}
                  onChange={(e) => setCertGrade(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={forceCertOverride}
                  onChange={(e) => setForceCertOverride(e.target.checked)}
                  id="forceOverrideCheck"
                />
                <label htmlFor="forceOverrideCheck" className="cursor-pointer">Admin Manual Override Eligibility Check</label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl cursor-pointer"
              >
                Issue Certificate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* COURSE CREATION / EDIT MODAL */}
      {/* ============================================================== */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 dark-bezel relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setCourseModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-black text-slate-900 mb-4">
              {editingCourse ? `Edit Course: ${editingCourse.title}` : 'Publish New Course'}
            </h2>

            <form onSubmit={handleSaveCourseSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  defaultValue={editingCourse?.title || ''}
                  className="w-full px-4 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none focus:border-brand-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    name="category"
                    defaultValue={editingCourse?.category || 'Python'}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="Python">Python</option>
                    <option value="SQL">SQL</option>
                    <option value="Web Development">Web Development</option>
                    <option value="AI & Data Science">AI & Data Science</option>
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Java">Java</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={editingCourse?.status || 'published'}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Description</label>
                <textarea
                  name="shortDescription"
                  rows={2}
                  defaultValue={editingCourse?.shortDescription || ''}
                  className="w-full px-4 py-2 text-xs bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Description</label>
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={editingCourse?.description || ''}
                  className="w-full px-4 py-2 text-xs bg-slate-50 border-2 border-slate-200 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-black text-white bg-brand-900 hover:bg-brand-800 rounded-xl"
              >
                {editingCourse ? 'Save Changes' : 'Create Course'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION DELETE MODAL */}
      {deleteConfirmModal.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 dark-bezel text-center space-y-4 shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="text-base font-black text-slate-900">Are you sure?</h3>
            <p className="text-xs text-slate-600">
              Action targeting <strong>{deleteConfirmModal.title}</strong> cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmModal({ open: false, type: '', id: '', title: '' })}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-black text-white bg-rose-600 rounded-xl"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
