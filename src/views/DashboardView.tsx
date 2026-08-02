import React from 'react';
import { motion } from 'motion/react';
import {
  UserCheck,
  Clock,
  UserX,
  Percent,
  TrendingUp,
  Users,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Student, AttendanceRecord, TeacherProfile } from '../types';

interface DashboardViewProps {
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  teacher: TeacherProfile;
  onNavigate: (tab: 'mark_attendance' | 'students' | 'attendance_records') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  attendanceRecords,
  teacher,
  onNavigate,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = attendanceRecords.filter(r => r.date === todayStr);

  const totalStudentsCount = students.length;
  const presentCount = todayRecords.filter(r => r.status === 'Present').length;
  const lateCount = todayRecords.filter(r => r.status === 'Late').length;
  const absentCount = Math.max(0, totalStudentsCount - (presentCount + lateCount));
  const attendanceRate = totalStudentsCount > 0 ? Math.round(((presentCount + lateCount) / totalStudentsCount) * 100) : 0;

  // Calculate historical overall average rate
  const totalAllRecords = attendanceRecords.length;
  const totalAttendedRecords = attendanceRecords.filter(r => r.status === 'Present' || r.status === 'Late').length;
  const overallAvgRate = totalAllRecords > 0 
    ? Math.round((totalAttendedRecords / totalAllRecords) * 100) 
    : attendanceRate;

  // Pie Chart Data
  const pieData = [
    { name: 'Present', value: presentCount, color: '#22C55E' },
    { name: 'Late', value: lateCount, color: '#F59E0B' },
    { name: 'Absent', value: absentCount, color: '#EF4444' },
  ];

  // Dynamic Weekly Line Chart Data (Last 5 Days)
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const lineData = Array.from({ length: 5 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (4 - idx));
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = daysOfWeek[d.getDay()];

    const dayRecords = attendanceRecords.filter(r => r.date === dateStr);
    let rate = 0;
    if (dayRecords.length > 0) {
      const dayAttended = dayRecords.filter(r => r.status === 'Present' || r.status === 'Late').length;
      rate = Math.round((dayAttended / dayRecords.length) * 100);
    } else if (dateStr === todayStr) {
      rate = attendanceRate;
    }

    return {
      day: dayLabel,
      rate,
    };
  });

  const statCards = [
    {
      title: 'Present Today',
      value: presentCount,
      subtext: `${totalStudentsCount > 0 ? Math.round((presentCount / totalStudentsCount) * 100) : 0}% On Time`,
      icon: UserCheck,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/30',
    },
    {
      title: 'Late Arrivals',
      value: lateCount,
      subtext: 'Scan after cutoff time',
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/30',
    },
    {
      title: 'Absent',
      value: absentCount,
      subtext: 'Unmarked / Missing',
      icon: UserX,
      color: 'text-red-400',
      bg: 'bg-red-500/10 border-red-500/30',
    },
    {
      title: 'Attendance %',
      value: `${attendanceRate}%`,
      subtext: 'Today Rate',
      icon: Percent,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/30',
    },
    {
      title: 'Avg. Attendance',
      value: `${overallAvgRate}%`,
      subtext: 'Overall Average',
      icon: TrendingUp,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/30',
    },
    {
      title: 'Total Students',
      value: totalStudentsCount,
      subtext: 'Active Roster',
      icon: Users,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10 border-teal-500/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#111827] via-[#111827] to-[#0B1220] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative overflow-hidden flex flex-wrap items-center justify-between gap-4">
        <div className="relative z-10">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full inline-flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3 h-3" />
            <span>FACULTY DASHBOARD OVERVIEW</span>
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Welcome back, {teacher.name}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time barcode scanning & institutional attendance monitoring portal.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={() => onNavigate('mark_attendance')}
            className="py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
          >
            <span>Open Scanner Feed</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 6 Statistic Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="bg-[#111827] border border-gray-800 rounded-[20px] p-4 shadow-xl flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-gray-400">{card.title}</span>
                <div className={`p-2 rounded-[12px] border ${card.bg} ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight">{card.value}</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">{card.subtext}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section: Pie Chart & Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart: Today's Distribution */}
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-1">Today's Distribution</h3>
          <p className="text-xs text-gray-400 mb-4">Live Breakdown (Present / Late / Absent)</p>

          <div className="h-56 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold text-white">{attendanceRate}%</span>
              <span className="text-[10px] text-gray-400">Total Rate</span>
            </div>
          </div>

          <div className="flex justify-around pt-3 border-t border-gray-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-gray-300">Present ({presentCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-gray-300">Late ({lateCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-gray-300">Absent ({absentCount})</span>
            </div>
          </div>
        </div>

        {/* Line Chart: Weekly Attendance Trend */}
        <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-[24px] p-5 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Weekly Attendance Trend</h3>
            <p className="text-xs text-gray-400 mb-4">Overall institutional attendance % over time</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="day" stroke="#9CA3AF" fontSize={11} />
                  <YAxis stroke="#9CA3AF" fontSize={11} domain={[70, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="rate" stroke="#22C55E" strokeWidth={3} dot={{ fill: '#22C55E', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
