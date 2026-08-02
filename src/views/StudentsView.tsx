import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Search,
  UserPlus,
  FileUp,
  FileDown,
  QrCode,
  Edit2,
  Trash2,
  X,
  Filter,
  Check,
  Upload,
} from 'lucide-react';
import { Student, SchoolSettings } from '../types';
import { StudentCardModal } from '../components/StudentCardModal';
import { UserAvatar } from '../components/UserAvatar';
import { exportStudentsToExcel } from '../utils/export';

interface StudentsViewProps {
  students: Student[];
  settings: SchoolSettings;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student, oldId?: string) => void;
  onDeleteStudent: (id: string) => void;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  settings,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [selectedStudentForCard, setSelectedStudentForCard] = useState<Student | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Student>>({
    id: `S1803${Math.floor(100 + Math.random() * 900)}`,
    barcode: '',
    name: '',
    photoUrl: '',
    class: 'Class 11',
    section: 'E',
    rollNumber: '101',
    gender: 'Male',
    parentName: '',
    parentContact: '',
    email: '',
    address: '',
    admissionNumber: `ADM-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    dateOfBirth: '2008-01-01',
  });

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber.includes(search);
    const matchesClass = classFilter === 'All' || s.class === classFilter;
    return matchesSearch && matchesClass;
  });

  const handleOpenAddModal = () => {
    const newId = `S1803${Math.floor(100 + Math.random() * 900)}`;
    setFormData({
      id: newId,
      barcode: newId,
      name: '',
      photoUrl: '',
      class: 'Class 10',
      section: 'A',
      rollNumber: `${Math.floor(100 + Math.random() * 800)}`,
      gender: 'Male',
      parentName: '',
      parentContact: '',
      email: '',
      address: '',
      admissionNumber: `ADM-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      dateOfBirth: '2008-05-15',
    });
    setEditingStudent(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setFormData(student);
    setEditingStudent(student);
    setIsAddModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.id) return;

    const studentToSave: Student = {
      id: formData.id || `S${Date.now()}`,
      barcode: formData.barcode || formData.id || `S${Date.now()}`,
      name: formData.name,
      photoUrl: formData.photoUrl || '',
      class: formData.class || 'Class 10',
      section: formData.section || 'A',
      rollNumber: formData.rollNumber || '101',
      gender: formData.gender || 'Male',
      parentName: formData.parentName || '',
      parentContact: formData.parentContact || '',
      email: formData.email || (formData.name ? `${formData.name.toLowerCase().replace(/\s+/g, '.')}@csacademy.edu` : ''),
      address: formData.address || '',
      admissionNumber: formData.admissionNumber || `ADM-${Date.now().toString().slice(-6)}`,
      dateOfBirth: formData.dateOfBirth || '2008-01-01',
    };

    if (editingStudent) {
      onUpdateStudent(studentToSave, editingStudent.id);
      onNotify('success', 'Student Updated', `${studentToSave.name} record saved.`);
    } else {
      onAddStudent(studentToSave);
      onNotify('success', 'Student Enrolled', `${studentToSave.name} (${studentToSave.id}) added to roster.`);
    }

    setIsAddModalOpen(false);
  };

  const handleExportExcel = () => {
    exportStudentsToExcel(students, settings);
    onNotify('info', 'Export Successful', 'Student directory downloaded to Excel.');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Student Directory & ID Badges</h2>
            <p className="text-xs text-gray-400">Total Enrolled: {students.length} Students</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportExcel}
            className="py-2.5 px-4 bg-[#0B1220] hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-[14px] text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <FileDown className="w-4 h-4 text-emerald-400" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] p-4 rounded-[18px] border border-gray-800">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, ID barcode, or roll no..."
            className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-gray-400">Class:</span>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Classes</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>
        </div>
      </div>

      {/* Student Cards Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-12 text-center shadow-xl space-y-3">
          <div className="w-12 h-12 rounded-[16px] bg-gray-800 flex items-center justify-center text-gray-500 mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Students Registered</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            {students.length === 0
              ? 'The student directory is empty. Click "Add New Student" above to enroll students.'
              : 'No students match your active search or class filter.'}
          </p>
          {students.length === 0 && (
            <button
              onClick={handleOpenAddModal}
              className="mt-2 py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[12px] text-xs inline-flex items-center gap-2 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add First Student</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredStudents.map((s) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex flex-col justify-between relative group hover:border-emerald-500/40 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <UserAvatar
                  photoUrl={s.photoUrl}
                  name={s.name}
                  className="w-14 h-14"
                  iconClassName="w-7 h-7"
                />
                <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-md">
                  {s.id}
                </span>
              </div>

              <h3 className="text-base font-bold text-white tracking-tight">{s.name}</h3>
              <p className="text-xs text-emerald-400 font-medium">
                {s.class} ({s.section}) • Roll No: {s.rollNumber}
              </p>

              <div className="mt-3 space-y-1 text-[11px] text-gray-400 bg-[#0B1220] p-2.5 rounded-[12px] border border-gray-800">
                <p><span className="text-gray-500">Guardian:</span> {s.parentName || 'N/A'}</p>
                <p><span className="text-gray-500">Contact:</span> {s.parentContact || 'N/A'}</p>
                <p><span className="text-gray-500">Barcode:</span> <span className="font-mono text-gray-300">{s.barcode}</span></p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-800/80">
              <button
                onClick={() => setSelectedStudentForCard(s)}
                className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>ID Card</span>
              </button>

              <button
                onClick={() => handleOpenEditModal(s)}
                className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-[12px] transition-colors"
                title="Edit Student"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setStudentToDelete(s)}
                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-[12px] transition-colors"
                title="Delete Student"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      )}

      {/* ID Card Viewer Modal */}
      {selectedStudentForCard && (
        <StudentCardModal
          student={selectedStudentForCard}
          settings={settings}
          onClose={() => setSelectedStudentForCard(null)}
        />
      )}

      {/* Add / Edit Student Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative my-8"
            >
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-white mb-1">
                {editingStudent ? 'Edit Student Details' : 'Enroll New Student'}
              </h3>
              <p className="text-xs text-gray-400 mb-5">
                Register student credentials, class section, and unique barcode identifier.
              </p>

              <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Full Student Name *</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Alexander Wright"
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Student ID / Barcode *</label>
                    <input
                      type="text"
                      value={formData.id || ''}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value, barcode: e.target.value })}
                      placeholder="e.g. S1001"
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Class</label>
                    <select
                      value={formData.class || 'Class 11'}
                      onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Class 10">Class 10</option>
                      <option value="Class 11">Class 11</option>
                      <option value="Class 12">Class 12</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Section</label>
                    <select
                      value={formData.section || 'E'}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500 font-medium"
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
                    <label className="block text-gray-300 font-semibold mb-1">Roll Number</label>
                    <input
                      type="text"
                      value={formData.rollNumber || ''}
                      onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                      placeholder="e.g. 101"
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Gender</label>
                    <select
                      value={formData.gender || 'Male'}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'Male' | 'Female' | 'Other' })}
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Parent / Guardian Name</label>
                    <input
                      type="text"
                      value={formData.parentName || ''}
                      onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                      placeholder="Parent/Guardian Full Name"
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Parent Contact Number</label>
                    <input
                      type="text"
                      value={formData.parentContact || ''}
                      onChange={(e) => setFormData({ ...formData, parentContact: e.target.value })}
                      placeholder="Phone Number"
                      className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Photo Image URL</label>
                  <input
                    type="text"
                    value={formData.photoUrl || ''}
                    onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                    placeholder="Optional photo URL (leave blank for default person icon)..."
                    className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="py-2.5 px-4 bg-gray-800 text-gray-300 rounded-[12px] hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 px-5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[12px]"
                  >
                    {editingStudent ? 'Save Changes' : 'Enroll Student'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {studentToDelete && (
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
                <h3 className="text-lg font-bold text-white">Delete Student Record?</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Are you sure you want to remove <span className="text-white font-semibold">{studentToDelete.name}</span> ({studentToDelete.id}) from the student directory?
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStudentToDelete(null)}
                  className="py-2.5 px-5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold rounded-[12px] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteStudent(studentToDelete.id);
                    onNotify('warning', 'Student Removed', `${studentToDelete.name} deleted.`);
                    setStudentToDelete(null);
                  }}
                  className="py-2.5 px-5 bg-red-500 hover:bg-red-400 text-white text-xs font-bold rounded-[12px] shadow-lg shadow-red-500/20 transition-all"
                >
                  Yes, Delete Student
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
