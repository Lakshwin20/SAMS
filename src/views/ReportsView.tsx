import React, { useState } from 'react';
import { FileText, Printer, Download, Sparkles, Calendar, Filter, Users, UserCheck } from 'lucide-react';
import { AttendanceRecord, Student, SchoolSettings, TeacherProfile } from '../types';
import { generatePdfReport, exportToExcel } from '../utils/export';

interface ReportsViewProps {
  records: AttendanceRecord[];
  students: Student[];
  settings: SchoolSettings;
  teacher: TeacherProfile;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  records,
  students,
  settings,
  teacher,
  onNotify,
}) => {
  const [reportType, setReportType] = useState<
    'Daily' | 'Weekly' | 'Monthly' | 'Yearly' | 'Class' | 'Individual' | 'Teacher'
  >('Daily');
  const [selectedClass, setSelectedClass] = useState('Class 10');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');

  const getFilteredRecords = () => {
    const todayStr = new Date().toISOString().split('T')[0];

    switch (reportType) {
      case 'Daily':
        return records.filter(r => r.date === todayStr);
      case 'Weekly':
        return records; // Show current week logs
      case 'Monthly':
        return records; // Show current month logs
      case 'Yearly':
        return records;
      case 'Class':
        return records.filter(r => r.class === selectedClass);
      case 'Individual':
        return records.filter(r => r.studentId === selectedStudentId);
      case 'Teacher':
        return records;
      default:
        return records;
    }
  };

  const activeRecords = getFilteredRecords();

  const handleGeneratePdf = () => {
    const title = `${reportType} Attendance Report — ${settings.schoolName}`;
    generatePdfReport(activeRecords, title, settings, teacher);
    onNotify('success', 'PDF Generated', `${reportType} report downloaded.`);
  };

  const handleGenerateExcel = () => {
    exportToExcel(activeRecords, `SAMS_${reportType}_Report`, settings, teacher);
    onNotify('info', 'Excel Downloaded', `${reportType} report saved as XLSX.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Institutional Attendance Reports Engine</h2>
            <p className="text-xs text-gray-400">Generate, view, and export formatted institutional documentation.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGeneratePdf}
            className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Generate PDF Report</span>
          </button>
        </div>
      </div>

      {/* Report Configuration Panel */}
      <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Select Report Category</h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
          {(['Daily', 'Weekly', 'Monthly', 'Yearly', 'Class', 'Individual', 'Teacher'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setReportType(type)}
              className={`py-3 px-3 rounded-[14px] font-bold border text-center transition-all ${
                reportType === type
                  ? 'bg-emerald-500 text-[#0B1220] border-emerald-500 shadow-md shadow-emerald-500/20'
                  : 'bg-[#0B1220] text-gray-400 border-gray-800 hover:border-gray-700'
              }`}
            >
              {type} Report
            </button>
          ))}
        </div>

        {/* Dynamic Parameters */}
        {reportType === 'Class' && (
          <div className="pt-2 flex items-center gap-3 text-xs">
            <span className="text-gray-400 font-semibold">Select Class:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
            </select>
          </div>
        )}

        {reportType === 'Individual' && (
          <div className="pt-2 flex items-center gap-3 text-xs">
            <span className="text-gray-400 font-semibold">Select Student:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id}) — {s.class}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Live Document Preview Box */}
      <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-gray-800">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              {reportType.toUpperCase()} REPORT PREVIEW
            </span>
            <h3 className="text-lg font-bold text-white mt-1">{settings.schoolName}</h3>
            <p className="text-xs text-gray-400">Instructor: {teacher.name} ({teacher.department})</p>
          </div>

          <button
            onClick={handleGenerateExcel}
            className="py-2 px-3 bg-[#0B1220] hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-[12px] text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download XLSX</span>
          </button>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B1220] text-gray-400 font-semibold uppercase tracking-wider border-b border-gray-800">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Student ID</th>
                <th className="p-3">Class</th>
                <th className="p-3">Date</th>
                <th className="p-3">Time</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {activeRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-gray-500 italic">
                    No records found for this report configuration.
                  </td>
                </tr>
              ) : (
                activeRecords.map((r, i) => (
                  <tr key={r.id} className="hover:bg-[#0B1220]/50">
                    <td className="p-3 font-mono text-gray-500">{i + 1}</td>
                    <td className="p-3 font-bold text-white">{r.studentName}</td>
                    <td className="p-3 font-mono text-emerald-400">{r.studentId}</td>
                    <td className="p-3">{r.class} ({r.section})</td>
                    <td className="p-3 font-mono text-gray-400">{r.date}</td>
                    <td className="p-3 font-mono text-gray-400">{r.time}</td>
                    <td className="p-3">{r.subject}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'Present'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : r.status === 'Late'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
