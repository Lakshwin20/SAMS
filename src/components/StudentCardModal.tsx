import React from 'react';
import { motion } from 'motion/react';
import { X, Printer, Download, ShieldCheck, QrCode } from 'lucide-react';
import { Student, SchoolSettings } from '../types';
import { Barcode } from './Barcode';
import { UserAvatar } from './UserAvatar';

interface StudentCardModalProps {
  student: Student;
  settings: SchoolSettings;
  onClose: () => void;
}

export const StudentCardModal: React.FC<StudentCardModalProps> = ({
  student,
  settings,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-gray-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <h3 className="text-lg font-bold text-white">Student ID Card</h3>
          <p className="text-xs text-gray-400">Official Institutional Smart Badge</p>
        </div>

        {/* Physical Badge Render Box */}
        <div id="printable-student-badge" className="bg-gradient-to-b from-[#0B1220] to-[#111827] border-2 border-emerald-500/40 rounded-[20px] p-6 shadow-2xl relative text-white text-center">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-4">
            <div className="flex items-center gap-2 text-left">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-white tracking-wide uppercase">{settings.schoolName}</h4>
                <p className="text-[9px] text-emerald-400 font-semibold">STUDENT IDENTIFICATION</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-gray-400 bg-gray-800 px-2 py-0.5 rounded-md">
              {student.id}
            </span>
          </div>

          {/* Student Photo */}
          <div className="relative inline-block mb-3">
            <UserAvatar
              photoUrl={student.photoUrl}
              name={student.name}
              className="w-24 h-24 mx-auto"
              iconClassName="w-12 h-12"
            />
            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-[#0B1220] p-1 rounded-full shadow">
              <QrCode className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Student Info */}
          <h2 className="text-lg font-bold text-white">{student.name}</h2>
          <p className="text-xs text-emerald-400 font-semibold mb-3">
            {student.class} — Section {student.section} | Roll No: {student.rollNumber}
          </p>

          <div className="grid grid-cols-2 gap-2 text-left bg-[#0B1220]/80 p-3 rounded-[14px] border border-gray-800 text-[11px] mb-4">
            <div>
              <span className="text-gray-500 block text-[9px] uppercase">Admission No</span>
              <span className="font-semibold text-gray-200">{student.admissionNumber}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[9px] uppercase">Gender</span>
              <span className="font-semibold text-gray-200">{student.gender}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[9px] uppercase">Guardian</span>
              <span className="font-semibold text-gray-200 truncate block">{student.parentName}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[9px] uppercase">Emergency</span>
              <span className="font-semibold text-gray-200">{student.parentContact}</span>
            </div>
          </div>

          {/* Scannable SVG Barcode (Code128 Standard) */}
          <div className="bg-white p-2.5 rounded-[12px] flex flex-col items-center justify-center w-full shadow-inner overflow-hidden">
            <Barcode value={student.barcode} height={40} width={2} className="mx-auto max-w-full" />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center gap-3 mt-5">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] text-xs flex items-center justify-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Student Card</span>
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold rounded-[14px] text-xs"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
