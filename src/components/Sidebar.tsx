import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  QrCode,
  Users,
  FileSpreadsheet,
  FileText,
  BarChart3,
  Download,
  Settings,
  HelpCircle,
  LogOut,
  Shield,
} from 'lucide-react';
import { SchoolSettings } from '../types';

export type NavTab =
  | 'dashboard'
  | 'mark_attendance'
  | 'students'
  | 'attendance_records'
  | 'reports'
  | 'statistics'
  | 'export'
  | 'settings'
  | 'help';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onLogout: () => void;
  settings: SchoolSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  onLogout,
  settings,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'mark_attendance', label: 'Mark Attendance', icon: QrCode, badge: 'LIVE' },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'attendance_records', label: 'Attendance Records', icon: FileSpreadsheet },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'statistics', label: 'Statistics', icon: BarChart3 },
    { id: 'export', label: 'Export Data', icon: Download },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Docs', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 bg-[#111827] border-r border-gray-800/80 flex flex-col justify-between shrink-0 h-screen sticky top-0 z-40 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-gray-800/80 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-lg shadow-emerald-500/10">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-white tracking-tight truncate">SAMS Pro</h2>
            <p className="text-[10px] text-gray-400 font-medium truncate">{settings.schoolName}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.02, x: 3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[14px] text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-emerald-500 text-[#0B1220] shadow-lg shadow-emerald-500/20 font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-[#0B1220]/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-[#0B1220]' : 'text-gray-400 group-hover:text-emerald-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-[#0B1220] text-emerald-400'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Logout Footer */}
      <div className="p-3 border-t border-gray-800/80">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </motion.button>
      </div>
    </aside>
  );
};
