export type AttendanceStatus = 'Present' | 'Late' | 'Absent';

export interface Student {
  id: string;             // e.g. "S1803155"
  barcode: string;        // e.g. "S1803155"
  name: string;
  photoUrl: string;
  class: string;          // e.g. "Class 10"
  section: string;        // e.g. "A"
  rollNumber: string;     // e.g. "101"
  gender: 'Male' | 'Female' | 'Other';
  parentName: string;
  parentContact: string;
  email: string;
  address: string;
  admissionNumber: string;
  dateOfBirth: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  rollNumber: string;
  photoUrl: string;
  date: string;          // YYYY-MM-DD
  time: string;          // HH:MM:SS AM/PM
  status: AttendanceStatus;
  subject: string;
  period: string;
  timestamp: number;
  note?: string;
}

export interface SubjectPeriodConfig {
  className: string;
  section: string;
  subject: string;
  period: string;
  startTime: string;    // e.g. "08:50"
  endTime: string;      // e.g. "09:05"
}

export interface SchoolSettings {
  schoolName: string;
  schoolLogo: string;
  attendanceStartTime: string; // e.g. "08:50"
  lateThresholdTime: string;   // e.g. "09:05"
  theme: 'dark' | 'light';
  autoBackup: boolean;
  soundEnabled: boolean;
  cameraDeviceId: string;
  academicYear: string;
}

export type UserRole = 'Administrator' | 'Faculty Teacher' | 'Department Head' | 'Auditor';

export interface TeacherProfile {
  name: string;
  role: UserRole;
  department: string;
  photoUrl: string;
  email: string;
  authProvider?: 'google' | 'password';
  status?: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface NotificationItem {
  id: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
