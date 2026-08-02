import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Shield, Volume2, Camera, Clock, Save, RotateCcw, AlertTriangle } from 'lucide-react';
import { SchoolSettings, TeacherProfile } from '../types';

interface SettingsViewProps {
  settings: SchoolSettings;
  teacher: TeacherProfile;
  onSaveSettings: (settings: SchoolSettings) => void;
  onResetData: () => void;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  teacher,
  onSaveSettings,
  onResetData,
  onNotify,
}) => {
  const [formState, setFormState] = React.useState<SchoolSettings>(settings);
  const [showResetModal, setShowResetModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formState);
    onNotify('success', 'Settings Saved', 'System preferences updated successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex items-center gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">System Settings & Configuration</h2>
          <p className="text-xs text-gray-400">Institutional branding, barcode timing thresholds, audio FX, and camera parameters.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* School Branding */}
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Institutional Branding</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">School Name</label>
              <input
                type="text"
                value={formState.schoolName}
                onChange={(e) => setFormState({ ...formState, schoolName: e.target.value })}
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">Academic Year</label>
              <input
                type="text"
                value={formState.academicYear}
                onChange={(e) => setFormState({ ...formState, academicYear: e.target.value })}
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Attendance Cutoff Rules */}
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Barcode Attendance Timings & Cutoffs</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Session Start Time</label>
              <input
                type="time"
                value={formState.attendanceStartTime}
                onChange={(e) => setFormState({ ...formState, attendanceStartTime: e.target.value })}
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">Late Entry Threshold</label>
              <input
                type="time"
                value={formState.lateThresholdTime}
                onChange={(e) => setFormState({ ...formState, lateThresholdTime: e.target.value })}
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] p-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Audio & Camera Preferences */}
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>Audio & Webcam Options</span>
          </h3>

          <div className="flex items-center justify-between p-3.5 bg-[#0B1220] rounded-[14px] border border-gray-800">
            <div>
              <h4 className="font-semibold text-white">Synthesizer Sound Effects</h4>
              <p className="text-[11px] text-gray-400">Play web audio chimes on barcode scan success/warning.</p>
            </div>
            <input
              type="checkbox"
              checked={formState.soundEnabled}
              onChange={(e) => setFormState({ ...formState, soundEnabled: e.target.checked })}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-[#0B1220] rounded-[14px] border border-gray-800">
            <div>
              <h4 className="font-semibold text-white">Auto Local Database Backup</h4>
              <p className="text-[11px] text-gray-400">Persist student roster & attendance history in local state.</p>
            </div>
            <input
              type="checkbox"
              checked={formState.autoBackup}
              onChange={(e) => setFormState({ ...formState, autoBackup: e.target.checked })}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="py-3 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-[14px] text-xs font-bold flex items-center gap-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Roster Database</span>
          </button>

          <button
            type="submit"
            className="py-3 px-6 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold text-xs rounded-[14px] shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">Reset Database Roster?</h3>
                <p className="text-xs text-gray-400 mt-1">
                  This action will clear custom modifications and restore the initial student roster and attendance logs.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="py-2.5 px-5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold rounded-[12px] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    onNotify('warning', 'Database Reset', 'Student roster reset to clean state.');
                    setShowResetModal(false);
                  }}
                  className="py-2.5 px-5 bg-red-500 hover:bg-red-400 text-white text-xs font-bold rounded-[12px] shadow-lg shadow-red-500/20 transition-all"
                >
                  Yes, Reset Dataset
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
