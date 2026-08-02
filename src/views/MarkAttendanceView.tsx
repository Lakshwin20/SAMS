import React from 'react';
import { SubjectPeriodConfig, Student, AttendanceRecord, SchoolSettings } from '../types';
import { ScannerOverlay } from '../components/ScannerOverlay';
import { BookOpen, Calendar, Clock, Layers } from 'lucide-react';

interface MarkAttendanceViewProps {
  config: SubjectPeriodConfig;
  onChangeConfig: (config: SubjectPeriodConfig) => void;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  settings: SchoolSettings;
  onRecordAttendance: (record: AttendanceRecord) => void;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const MarkAttendanceView: React.FC<MarkAttendanceViewProps> = ({
  config,
  onChangeConfig,
  students,
  attendanceRecords,
  settings,
  onRecordAttendance,
  onNotify,
}) => {
  return (
    <div className="space-y-6">
      {/* Session Configuration Bar */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <span>Attendance Session Settings</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-[10px] text-gray-400 font-semibold uppercase mb-1">Class</label>
            <select
              value={config.className}
              onChange={(e) => onChangeConfig({ ...config, className: e.target.value })}
              className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 font-semibold uppercase mb-1">Section</label>
            <select
              value={config.section}
              onChange={(e) => onChangeConfig({ ...config, section: e.target.value })}
              className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
              <option value="E">E</option>
              <option value="F">F</option>
              <option value="G">G</option>
              <option value="H">H</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 font-semibold uppercase mb-1">Subject</label>
            <select
              value={config.subject}
              onChange={(e) => onChangeConfig({ ...config, subject: e.target.value })}
              className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Physics">Physics</option>
              <option value="Mathematics">Mathematics</option>
              <option value="English">English</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 font-semibold uppercase mb-1">Period</label>
            <select
              value={config.period}
              onChange={(e) => onChangeConfig({ ...config, period: e.target.value })}
              className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Period 1">Period 1 (08:50 - 09:35)</option>
              <option value="Period 2">Period 2 (09:40 - 10:25)</option>
              <option value="Period 3">Period 3 (10:30 - 11:15)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 font-semibold uppercase mb-1">Late Cutoff Time</label>
            <input
              type="time"
              value={config.endTime}
              onChange={(e) => onChangeConfig({ ...config, endTime: e.target.value })}
              className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Flagship Scanner Overlay Component */}
      <ScannerOverlay
        students={students}
        attendanceRecords={attendanceRecords}
        config={config}
        settings={settings}
        onRecordAttendance={onRecordAttendance}
        onNotify={onNotify}
      />
    </div>
  );
};
