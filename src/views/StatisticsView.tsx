import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Award, Sparkles, TrendingUp, Calendar, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student, AttendanceRecord } from '../types';
import { UserAvatar } from '../components/UserAvatar';

interface StatisticsViewProps {
  students: Student[];
  records: AttendanceRecord[];
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ students, records }) => {
  const [selectedClass, setSelectedClass] = useState('All');

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const studentStats = students
    .filter(s => selectedClass === 'All' || s.class === selectedClass)
    .map(s => {
      const studentRecs = records.filter(r => r.studentId === s.id);
      const presentDays = studentRecs.filter(r => r.status === 'Present').length;
      const lateDays = studentRecs.filter(r => r.status === 'Late').length;
      const absentDays = studentRecs.filter(r => r.status === 'Absent').length;
      const totalSessions = studentRecs.length || 1;
      const percentage = Math.round(((presentDays + lateDays) / totalSessions) * 100);
      const isPerfect = percentage === 100 && presentDays > 0;

      return {
        student: s,
        presentDays,
        lateDays,
        absentDays,
        totalSessions,
        percentage,
        isPerfect,
      };
    });

  const perfectCount = studentStats.filter(s => s.isPerfect).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Institutional Monthly Statistics & Badges</h2>
            <p className="text-xs text-gray-400">Student performance ratios, attendance rates, and honor rolls.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-400">Filter Class:</span>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Classes</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>

          <button
            onClick={triggerConfetti}
            className="py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-[12px] font-bold flex items-center gap-1.5 transition-all"
          >
            <Award className="w-4 h-4" />
            <span>Celebrate Honor Roll</span>
          </button>
        </div>
      </div>

      {/* Perfect Attendance Recognition Banner */}
      {perfectCount > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-[#111827] to-emerald-500/10 border border-amber-500/30 rounded-[24px] p-6 shadow-2xl relative overflow-hidden flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[18px] bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
              <Award className="w-7 h-7 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                ★ PERFECT ATTENDANCE CLUB
              </span>
              <h3 className="text-lg font-extrabold text-white">
                {perfectCount} Student{perfectCount > 1 ? 's' : ''} Achieved 100% Attendance
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Flawless attendance record for the current academic session.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Student Monthly Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {studentStats.map(({ student, presentDays, lateDays, absentDays, percentage, isPerfect }) => (
          <motion.div
            key={student.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-[#111827] border rounded-[22px] p-5 shadow-xl flex flex-col justify-between relative overflow-hidden transition-all ${
              isPerfect ? 'border-amber-500/60 shadow-amber-500/10' : 'border-gray-800'
            }`}
          >
            {isPerfect && (
              <span className="absolute top-3 right-3 bg-amber-500 text-[#0B1220] text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow">
                <Sparkles className="w-3 h-3" />
                <span>Perfect 100%</span>
              </span>
            )}

            <div>
              <div className="flex items-center gap-3 mb-3">
                <UserAvatar
                  photoUrl={student.photoUrl}
                  name={student.name}
                  className="w-12 h-12"
                  iconClassName="w-6 h-6"
                />
                <div>
                  <h4 className="text-sm font-bold text-white">{student.name}</h4>
                  <p className="text-xs text-emerald-400 font-mono">
                    ID: {student.id} • {student.class} ({student.section})
                  </p>
                </div>
              </div>

              {/* Attendance Bar Indicator */}
              <div className="space-y-1.5 my-3">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-400">Monthly Rate</span>
                  <span className={percentage >= 90 ? 'text-emerald-400' : 'text-amber-400'}>
                    {percentage}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#0B1220] rounded-full overflow-hidden p-0.5 border border-gray-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      percentage >= 90 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* Metrics Pill Matrix */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs mt-4 pt-3 border-t border-gray-800/80">
                <div className="bg-[#0B1220] p-2 rounded-[12px] border border-gray-800">
                  <span className="text-[10px] text-gray-500 block uppercase">Present</span>
                  <span className="font-bold text-emerald-400">{presentDays} Days</span>
                </div>
                <div className="bg-[#0B1220] p-2 rounded-[12px] border border-gray-800">
                  <span className="text-[10px] text-gray-500 block uppercase">Late</span>
                  <span className="font-bold text-amber-400">{lateDays} Days</span>
                </div>
                <div className="bg-[#0B1220] p-2 rounded-[12px] border border-gray-800">
                  <span className="text-[10px] text-gray-500 block uppercase">Absent</span>
                  <span className="font-bold text-red-400">{absentDays} Days</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
