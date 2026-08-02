import React, { useState, useEffect } from 'react';
import { Bell, Settings as SettingsIcon, Clock, Calendar, CheckCheck, Trash2, X } from 'lucide-react';
import { TeacherProfile, SchoolSettings, NotificationItem } from '../types';
import { UserAvatar } from './UserAvatar';

interface TopBarProps {
  teacher: TeacherProfile;
  settings: SchoolSettings;
  activeSubject: string;
  activeClass: string;
  notifications: NotificationItem[];
  onOpenSettings: () => void;
  onClearNotifications: () => void;
  onMarkAllRead: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  teacher,
  settings,
  activeSubject,
  activeClass,
  notifications,
  onOpenSettings,
  onClearNotifications,
  onMarkAllRead,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setDateStr(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 bg-[#111827]/90 border-b border-gray-800/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
      {/* Left: Active Subject & Class Badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-1.5 text-xs text-gray-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-white">{activeSubject}</span>
          <span className="text-gray-500">|</span>
          <span className="text-emerald-400 font-mono font-medium">{activeClass}</span>
        </div>
      </div>

      {/* Center: Live Date & Clock Display */}
      <div className="hidden md:flex items-center gap-4 bg-[#0B1220] border border-gray-800/80 px-4 py-1.5 rounded-[14px]">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
          <span>{dateStr}</span>
        </div>
        <span className="text-gray-700">|</span>
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono font-semibold tracking-wider">
          <Clock className="w-3.5 h-3.5" />
          <span>{timeStr}</span>
        </div>
      </div>

      {/* Right: Teacher Profile, Notifications, Settings */}
      <div className="flex items-center gap-3 relative">
        {/* Notifications Icon & Drawer */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-[12px] bg-[#0B1220] border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 transition-all relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-[#0B1220] font-bold text-[10px] rounded-full flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#111827] border border-gray-800 shadow-2xl rounded-[18px] p-4 z-50 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full text-[10px]">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <button
                    onClick={onMarkAllRead}
                    className="hover:text-emerald-400 transition-colors p-1"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={onClearNotifications}
                    className="hover:text-red-400 transition-colors p-1"
                    title="Clear notifications"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsNotifOpen(false)}
                    className="hover:text-white transition-colors p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 py-2">
                {notifications.length === 0 ? (
                  <p className="text-gray-500 text-center py-6 italic">No notifications yet</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-[12px] border ${
                        n.read
                          ? 'bg-[#0B1220]/40 border-gray-800/50 text-gray-400'
                          : 'bg-[#0B1220] border-emerald-500/30 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold text-xs mb-1">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-gray-500 font-normal">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-gray-400">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick Settings Icon */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-[12px] bg-[#0B1220] border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 transition-all"
          title="Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>

        {/* Teacher / Admin Avatar & Info */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-gray-800">
          <div className="relative">
            <UserAvatar
              photoUrl={teacher.photoUrl}
              name={teacher.name}
              className="w-9 h-9"
              iconClassName="w-4 h-4"
            />
            {teacher.role === 'Administrator' && (
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-amber-400 text-[#0B1220] rounded-full flex items-center justify-center font-bold text-[8px]" title="Primary Admin">
                ★
              </span>
            )}
          </div>
          <div className="hidden sm:block text-left">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-semibold text-white leading-tight">{teacher.name}</h4>
              {teacher.role === 'Administrator' && (
                <span className="text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold px-1.5 py-0.2 rounded uppercase">
                  ADMIN
                </span>
              )}
            </div>
            <span className="text-[10px] text-emerald-400 font-medium block leading-tight">{teacher.email}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
