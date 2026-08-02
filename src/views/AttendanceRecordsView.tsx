import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileSpreadsheet,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Edit3,
  Trash2,
  Printer,
  Download,
  X,
  Calendar,
} from 'lucide-react';
import { AttendanceRecord, SchoolSettings, TeacherProfile } from '../types';
import { UserAvatar } from '../components/UserAvatar';
import { exportToExcel, generatePdfReport } from '../utils/export';

interface AttendanceRecordsViewProps {
  records: AttendanceRecord[];
  settings: SchoolSettings;
  teacher: TeacherProfile;
  onUpdateRecord: (record: AttendanceRecord) => void;
  onDeleteRecord: (id: string) => void;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const AttendanceRecordsView: React.FC<AttendanceRecordsViewProps> = ({
  records,
  settings,
  teacher,
  onUpdateRecord,
  onDeleteRecord,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  // Editing & Deleting record state
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<AttendanceRecord | null>(null);
  const [newStatus, setNewStatus] = useState<'Present' | 'Late' | 'Absent'>('Present');
  const [noteText, setNoteText] = useState('');

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.studentName.toLowerCase().includes(search.toLowerCase()) ||
      r.studentId.toLowerCase().includes(search.toLowerCase()) ||
      r.subject.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesClass = classFilter === 'All' || r.class === classFilter;
    const matchesDate = !dateFilter || r.date === dateFilter;

    return matchesSearch && matchesStatus && matchesClass && matchesDate;
  });

  const handleOpenEdit = (rec: AttendanceRecord) => {
    setEditingRecord(rec);
    setNewStatus(rec.status);
    setNoteText(rec.note || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    const updated: AttendanceRecord = {
      ...editingRecord,
      status: newStatus,
      note: noteText,
    };

    onUpdateRecord(updated);
    onNotify('success', 'Status Updated', `${updated.studentName} status updated to ${newStatus}`);
    setEditingRecord(null);
  };

  const handleExportPdf = () => {
    generatePdfReport(filteredRecords, 'Attendance Logs Ledger', settings, teacher);
    onNotify('info', 'Export Complete', 'PDF Attendance Ledger generated.');
  };

  const handleExportExcel = () => {
    exportToExcel(filteredRecords, 'SAMS_Attendance_Records', settings, teacher);
    onNotify('info', 'Export Complete', 'Excel workbook generated.');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Attendance Audit Logs</h2>
            <p className="text-xs text-gray-400">Total Recorded Entries: {records.length}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportPdf}
            className="py-2.5 px-4 bg-[#0B1220] hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-[14px] text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Print PDF Report</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] text-xs flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Multi-parameter Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#111827] p-4 rounded-[18px] border border-gray-800 text-xs">
        <div className="relative col-span-1 sm:col-span-2 md:col-span-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, ID, subject..."
            className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>
        </div>

        <div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Classes</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>
        </div>

        <div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Attendance Logs Data Table */}
      <div className="bg-[#111827] border border-gray-800 rounded-[24px] shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B1220] text-gray-400 font-semibold uppercase tracking-wider border-b border-gray-800">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">ID / Roll</th>
                <th className="p-4">Class & Section</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Subject / Period</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-gray-500 italic">
                    No matching attendance records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#0B1220]/60 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          photoUrl={rec.photoUrl}
                          name={rec.studentName}
                          className="w-9 h-9"
                          iconClassName="w-4.5 h-4.5"
                        />
                        <div>
                          <p className="font-bold text-white">{rec.studentName}</p>
                          {rec.note && <p className="text-[10px] text-amber-400 italic">{rec.note}</p>}
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-mono">
                      <span className="text-emerald-400 font-semibold">{rec.studentId}</span>
                      <span className="text-gray-500 block text-[10px]">Roll: {rec.rollNumber}</span>
                    </td>

                    <td className="p-4">
                      {rec.class} <span className="text-emerald-400 font-semibold">({rec.section})</span>
                    </td>

                    <td className="p-4">
                      <div className="font-mono text-[11px] text-gray-200">{rec.date}</div>
                      <div className="text-[10px] text-gray-500">{rec.time}</div>
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-white">{rec.subject}</div>
                      <div className="text-[10px] text-gray-400">{rec.period}</div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold ${
                          rec.status === 'Present'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : rec.status === 'Late'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {rec.status === 'Present' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {rec.status === 'Late' && <AlertTriangle className="w-3.5 h-3.5" />}
                        {rec.status === 'Absent' && <XCircle className="w-3.5 h-3.5" />}
                        <span>{rec.status}</span>
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(rec)}
                          className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-[10px] transition-colors"
                          title="Edit Status"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setRecordToDelete(rec)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-[10px] transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Status Modal */}
      <AnimatePresence>
        {editingRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setEditingRecord(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-bold text-white mb-1">Edit Attendance Record</h3>
              <p className="text-xs text-gray-400 mb-4">
                Modify status for {editingRecord.studentName} ({editingRecord.studentId})
              </p>

              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Attendance Status</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Present', 'Late', 'Absent'] as const).map((st) => (
                      <button
                        type="button"
                        key={st}
                        onClick={() => setNewStatus(st)}
                        className={`py-2 px-3 rounded-[12px] font-bold border text-center transition-all ${
                          newStatus === st
                            ? st === 'Present'
                              ? 'bg-emerald-500 text-[#0B1220] border-emerald-500'
                              : st === 'Late'
                              ? 'bg-amber-500 text-[#0B1220] border-amber-500'
                              : 'bg-red-500 text-white border-red-500'
                            : 'bg-[#0B1220] text-gray-400 border-gray-800'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Reason / Note (Optional)</label>
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="e.g. Medical excuse / Traffic delay..."
                    className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => setEditingRecord(null)}
                    className="py-2 px-4 bg-gray-800 text-gray-300 rounded-[12px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[12px]"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Record Modal */}
      <AnimatePresence>
        {recordToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">Delete Attendance Record?</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Are you sure you want to delete the attendance log for <span className="text-white font-semibold">{recordToDelete.studentName}</span> ({recordToDelete.date})?
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRecordToDelete(null)}
                  className="py-2.5 px-5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold rounded-[12px] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteRecord(recordToDelete.id);
                    onNotify('warning', 'Record Deleted', 'Attendance log removed.');
                    setRecordToDelete(null);
                  }}
                  className="py-2.5 px-5 bg-red-500 hover:bg-red-400 text-white text-xs font-bold rounded-[12px] shadow-lg shadow-red-500/20 transition-all"
                >
                  Yes, Delete Log
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
