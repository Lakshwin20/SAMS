import React, { useState, useEffect, useRef } from 'react';
import {
  Student,
  AttendanceRecord,
  SubjectPeriodConfig,
  SchoolSettings,
  TeacherProfile,
  NotificationItem,
} from './types';
import {
  INITIAL_TEACHER,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_ATTENDANCE,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
} from './utils/initialData';
import { LoginModal } from './components/LoginModal';
import { TopBar } from './components/TopBar';
import { Sidebar, NavTab } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';

// Views
import { DashboardView } from './views/DashboardView';
import { MarkAttendanceView } from './views/MarkAttendanceView';
import { StudentsView } from './views/StudentsView';
import { AttendanceRecordsView } from './views/AttendanceRecordsView';
import { StatisticsView } from './views/StatisticsView';
import { ReportsView } from './views/ReportsView';
import { ExportView } from './views/ExportView';
import { SettingsView } from './views/SettingsView';
import { HelpView } from './views/HelpView';

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sams_logged_in') === 'true';
  });

  const [teacher, setTeacher] = useState<TeacherProfile>(() => {
    const saved = localStorage.getItem('sams_active_user');
    return saved ? JSON.parse(saved) : INITIAL_TEACHER;
  });

  const [allUsers, setAllUsers] = useState<TeacherProfile[]>(() => {
    const saved = localStorage.getItem('sams_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const clean = parsed.filter((u: TeacherProfile) => !u.email.includes('jenkins') && !u.email.includes('vance'));
        if (clean.length > 0) return clean;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_USERS;
  });
  const [settings, setSettings] = useState<SchoolSettings>(() => {
    const saved = localStorage.getItem('sams_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.schoolName === 'St. Jude International Academy') {
          parsed.schoolName = 'CS ACADEMY';
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_SCHOOL_SETTINGS;
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Session Config
  const [sessionConfig, setSessionConfig] = useState<SubjectPeriodConfig>({
    className: 'Class 11',
    section: 'E',
    subject: 'Computer Science',
    period: 'Period 1',
    startTime: '08:50',
    endTime: '09:05',
  });

  // Core Databases
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('sams_students');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((s: Student) => s.id === 'S1803155' || s.id === 'S1803156' || s.id === 'S1803157')) {
          localStorage.removeItem('sams_students');
          return [];
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_STUDENTS;
  });

  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('sams_attendance');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((r: AttendanceRecord) => r.studentId === 'S1803155' || r.id === 'att-101' || r.id === 'att-102')) {
          localStorage.removeItem('sams_attendance');
          return [];
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_ATTENDANCE;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const isInitialLoadedRef = useRef(false);

  // Fetch initial data from Server Backend database on mount
  useEffect(() => {
    Promise.all([
      fetch('/api/students').then((res) => res.json()).catch(() => null),
      fetch('/api/attendance').then((res) => res.json()).catch(() => null),
      fetch('/api/settings').then((res) => res.json()).catch(() => null),
      fetch('/api/users').then((res) => res.json()).catch(() => null),
    ]).then(([sData, aData, settsData, uData]) => {
      if (Array.isArray(sData)) setStudents(sData);
      if (Array.isArray(aData)) setRecords(aData);
      if (settsData && typeof settsData === 'object' && settsData.schoolName) setSettings(settsData);
      if (Array.isArray(uData) && uData.length > 0) setAllUsers(uData);

      // Enable backend auto-sync after initial load has finished
      setTimeout(() => {
        isInitialLoadedRef.current = true;
      }, 500);
    });
  }, []);

  // Sync state to local storage & backend database API
  useEffect(() => {
    localStorage.setItem('sams_students', JSON.stringify(students));
    if (!isInitialLoadedRef.current) return;
    fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(students),
    }).catch((err) => console.warn('Failed to sync students to backend:', err));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('sams_attendance', JSON.stringify(records));
    if (!isInitialLoadedRef.current) return;
    fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(records),
    }).catch((err) => console.warn('Failed to sync attendance to backend:', err));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('sams_settings', JSON.stringify(settings));
    if (!isInitialLoadedRef.current) return;
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    }).catch((err) => console.warn('Failed to sync settings to backend:', err));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('sams_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('sams_users', JSON.stringify(allUsers));
    if (!isInitialLoadedRef.current) return;
    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(allUsers),
    }).catch((err) => console.warn('Failed to sync users to backend:', err));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('sams_active_user', JSON.stringify(teacher));
  }, [teacher]);

  // Notification Helper
  const addToastNotification = (
    type: 'success' | 'warning' | 'danger' | 'info',
    title: string,
    message: string
  ) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random()}`,
      type,
      title,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev.slice(0, 15)]);
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Student CRUD
  const handleAddStudent = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleUpdateStudent = (updatedStudent: Student, oldId?: string) => {
    const targetId = oldId || updatedStudent.id;
    setStudents((prev) => prev.map((s) => (s.id === targetId ? updatedStudent : s)));

    // Update attendance records if the student ID or details changed
    setRecords((prev) =>
      prev.map((r) =>
        r.studentId === targetId
          ? {
              ...r,
              studentId: updatedStudent.id,
              studentName: updatedStudent.name,
              barcode: updatedStudent.barcode,
              photoUrl: updatedStudent.photoUrl,
            }
          : r
      )
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  // Attendance CRUD
  const handleRecordAttendance = (newRecord: AttendanceRecord) => {
    setRecords((prev) => [newRecord, ...prev]);
  };

  const handleUpdateRecord = (updatedRecord: AttendanceRecord) => {
    setRecords((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  // User Control CRUD
  const handleAddUser = (newUser: TeacherProfile) => {
    setAllUsers((prev) => [...prev.filter((u) => u.email !== newUser.email), newUser]);
  };

  const handleUpdateUser = (updatedUser: TeacherProfile) => {
    setAllUsers((prev) => prev.map((u) => (u.email === updatedUser.email ? updatedUser : u)));
    if (teacher.email === updatedUser.email) {
      setTeacher(updatedUser);
    }
  };

  const handleDeleteUser = (userEmail: string) => {
    setAllUsers((prev) => prev.filter((u) => u.email !== userEmail));
  };

  const handleSwitchUser = (selectedUser: TeacherProfile) => {
    setTeacher(selectedUser);
    addToastNotification('info', 'Active User Switched', `Logged in as ${selectedUser.name} (${selectedUser.role}).`);
  };

  // Login / Logout Handlers
  const handleLoginSuccess = (
    username: string,
    email?: string,
    role?: 'Administrator' | 'Faculty Teacher' | 'Department Head' | 'Auditor',
    authProvider?: 'google' | 'password'
  ) => {
    const userEmail = email || (username.includes('@') ? username : `${username}@csacademy.edu`);
    const userRole = role || (username.toLowerCase() === 'admin' ? 'Administrator' : 'Faculty Teacher');
    const authType = authProvider || 'password';

    const activeProfile: TeacherProfile = {
      name: userRole === 'Administrator' ? 'System Administrator' : username,
      role: userRole,
      department: userRole === 'Administrator' ? 'Administration & IT' : 'Computer Science',
      photoUrl: '',
      email: userEmail,
      authProvider: authType,
      status: 'Active',
      lastLogin: 'Active Now',
    };

    setTeacher(activeProfile);
    setAllUsers((prev) => {
      const exists = prev.some((u) => u.email === userEmail);
      if (!exists) return [activeProfile, ...prev];
      return prev.map((u) => (u.email === userEmail ? activeProfile : u));
    });

    setIsLoggedIn(true);
    addToastNotification('success', 'Authenticated Successfully', `Welcome to SAMS Pro, ${activeProfile.name}!`);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('sams_logged_in');
  };

  const handleResetData = () => {
    setStudents(INITIAL_STUDENTS);
    setRecords(INITIAL_ATTENDANCE);
    setSettings(INITIAL_SCHOOL_SETTINGS);
    localStorage.removeItem('sams_students');
    localStorage.removeItem('sams_attendance');
    localStorage.removeItem('sams_settings');
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-gray-100 font-sans antialiased flex flex-col selection:bg-emerald-500 selection:text-[#0B1220]">
      {/* Toast Notifications Overlay */}
      <ToastContainer
        notifications={notifications}
        onDismiss={handleDismissNotification}
      />

      {/* Login Modal Overlay if not logged in */}
      {!isLoggedIn ? (
        <LoginModal settings={settings} onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div className="flex flex-1 min-h-screen">
          {/* Left Sidebar Navigation */}
          <Sidebar
            currentTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            onLogout={handleLogout}
            settings={settings}
          />

          {/* Main Content Workspace Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <TopBar
              teacher={teacher}
              settings={settings}
              activeSubject={sessionConfig.subject}
              activeClass={`${sessionConfig.className} ${sessionConfig.section}`}
              notifications={notifications}
              onOpenSettings={() => setActiveTab('settings')}
              onClearNotifications={() => setNotifications([])}
              onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
            />

            <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto">
              {activeTab === 'dashboard' && (
                <DashboardView
                  students={students}
                  attendanceRecords={records}
                  teacher={teacher}
                  onNavigate={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'mark_attendance' && (
                <MarkAttendanceView
                  config={sessionConfig}
                  onChangeConfig={(cfg) => setSessionConfig(cfg)}
                  students={students}
                  attendanceRecords={records}
                  settings={settings}
                  onRecordAttendance={handleRecordAttendance}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'students' && (
                <StudentsView
                  students={students}
                  settings={settings}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'attendance_records' && (
                <AttendanceRecordsView
                  records={records}
                  settings={settings}
                  teacher={teacher}
                  onUpdateRecord={handleUpdateRecord}
                  onDeleteRecord={handleDeleteRecord}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'statistics' && (
                <StatisticsView students={students} records={records} />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  records={records}
                  students={students}
                  settings={settings}
                  teacher={teacher}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'export' && (
                <ExportView
                  records={records}
                  students={students}
                  settings={settings}
                  teacher={teacher}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  teacher={teacher}
                  onSaveSettings={(s) => setSettings(s)}
                  onResetData={handleResetData}
                  onNotify={addToastNotification}
                />
              )}

              {activeTab === 'help' && <HelpView />}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
