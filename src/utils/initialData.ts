import { Student, AttendanceRecord, SchoolSettings, TeacherProfile, NotificationItem } from '../types';

export const INITIAL_TEACHER: TeacherProfile = {
  name: "System Administrator",
  role: "Administrator",
  department: "Administration & IT",
  photoUrl: "",
  email: "admin@csacademy.edu",
  authProvider: "password",
  status: "Active",
  lastLogin: "Active Now",
};

export const INITIAL_USERS: TeacherProfile[] = [
  INITIAL_TEACHER,
];

export const INITIAL_SCHOOL_SETTINGS: SchoolSettings = {
  schoolName: "CS ACADEMY",
  schoolLogo: "",
  attendanceStartTime: "08:50",
  lateThresholdTime: "09:05",
  theme: "dark",
  autoBackup: true,
  soundEnabled: true,
  cameraDeviceId: "default",
  academicYear: "2025-2026",
};

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    type: "info",
    title: "System Ready",
    message: "Smart Attendance Management System initialized with clean student directory.",
    timestamp: "Just now",
    read: false,
  },
  {
    id: "notif-2",
    type: "info",
    title: "Camera Stream Active",
    message: "Ready for live barcode ID card scanning.",
    timestamp: "5 mins ago",
    read: false,
  },
];
