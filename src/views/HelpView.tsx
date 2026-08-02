import React from 'react';
import { HelpCircle, QrCode, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export const HelpView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex items-center gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">SAMS Pro User Manual & Barcode Guide</h2>
          <p className="text-xs text-gray-400">Operational workflow, webcam barcode scanning rules, and student ID generation.</p>
        </div>
      </div>

      {/* Guide Cards */}
      <div className="space-y-4 text-xs">
        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-emerald-400" />
            <span>How Barcode Attendance Scanning Works</span>
          </h3>
          <p className="text-gray-300 leading-relaxed">
            SAMS uses real-time computer vision to scan student ID card barcodes. Standard 1D and Code 128 student ID formats are automatically decoded.
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 pl-1">
            <li><strong>Present Status:</strong> Student scans barcode before or at the Late Cutoff Time (e.g. 09:05 AM). Soft success chime plays.</li>
            <li><strong>Late Status:</strong> Student scans barcode after cutoff time. Double warm warning tone plays.</li>
            <li><strong>Duplicate Scan:</strong> If student scans again during the same class period, system displays <em>"⚠ Attendance Already Recorded Today"</em>.</li>
            <li><strong>Unknown Barcode:</strong> If barcode is not in the student directory, system displays <em>"❌ Student Not Found"</em>.</li>
          </ul>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-[22px] p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Testing Barcode Scans Without a Physical Card</span>
          </h3>
          <p className="text-gray-300 leading-relaxed">
            In the <strong>Mark Attendance</strong> tab:
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 pl-1">
            <li>Use the <strong>Interactive Barcode Simulator</strong> on the right to click any registered student for an instant test scan.</li>
            <li>Or type any student ID into the barcode search field and hit Enter.</li>
            <li>To print a real scannable student ID card badge, navigate to <strong>Students</strong> tab and click <strong>ID Card</strong>.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
