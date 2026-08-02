import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer, FileCode, CheckCircle2 } from 'lucide-react';
import { AttendanceRecord, Student, SchoolSettings, TeacherProfile } from '../types';
import { exportToExcel, exportToCSV, generatePdfReport } from '../utils/export';

interface ExportViewProps {
  records: AttendanceRecord[];
  students: Student[];
  settings: SchoolSettings;
  teacher: TeacherProfile;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const ExportView: React.FC<ExportViewProps> = ({
  records,
  students,
  settings,
  teacher,
  onNotify,
}) => {
  const handleExcelExport = () => {
    exportToExcel(records, 'SAMS_Full_Attendance_Ledger', settings, teacher);
    onNotify('success', 'Excel Exported', 'Full attendance ledger downloaded as XLSX.');
  };

  const handleCsvExport = () => {
    exportToCSV(records, 'SAMS_Attendance_Data');
    onNotify('info', 'CSV Exported', 'Attendance dataset saved as CSV.');
  };

  const handlePdfExport = () => {
    generatePdfReport(records, 'Complete Institutional Attendance Ledger', settings, teacher);
    onNotify('success', 'PDF Report Exported', 'Formal PDF ledger generated.');
  };

  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex items-center gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Download className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Central Data Export Hub</h2>
          <p className="text-xs text-gray-400">Export attendance databases and student records in standard commercial formats.</p>
        </div>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Excel Export Card */}
        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 transition-all">
          <div>
            <div className="w-12 h-12 rounded-[16px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Excel Workbook (.xlsx)</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Full structured spreadsheet containing school metadata, teacher details, and complete attendance logs.
            </p>
          </div>
          <button
            onClick={handleExcelExport}
            className="mt-6 w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold text-xs rounded-[12px] transition-all"
          >
            Export to Excel
          </button>
        </div>

        {/* PDF Export Card */}
        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 transition-all">
          <div>
            <div className="w-12 h-12 rounded-[16px] bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Formatted PDF Document</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Publication-ready document styled with institutional headers, summary metrics, and color-coded status badges.
            </p>
          </div>
          <button
            onClick={handlePdfExport}
            className="mt-6 w-full py-2.5 px-4 bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs rounded-[12px] transition-all"
          >
            Generate PDF
          </button>
        </div>

        {/* CSV Export Card */}
        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 transition-all">
          <div>
            <div className="w-12 h-12 rounded-[16px] bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4">
              <FileCode className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Raw CSV Dataset</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Standard comma-separated dataset for integration with third-party school information management systems.
            </p>
          </div>
          <button
            onClick={handleCsvExport}
            className="mt-6 w-full py-2.5 px-4 bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs rounded-[12px] transition-all"
          >
            Export CSV
          </button>
        </div>

        {/* Print Card */}
        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 transition-all">
          <div>
            <div className="w-12 h-12 rounded-[16px] bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
              <Printer className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Direct Browser Print</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Sends active view directly to connected local network printers with custom print stylesheets.
            </p>
          </div>
          <button
            onClick={handleBrowserPrint}
            className="mt-6 w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-[#0B1220] font-bold text-xs rounded-[12px] transition-all"
          >
            Print Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
