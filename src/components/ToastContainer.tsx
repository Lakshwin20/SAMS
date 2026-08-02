import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { NotificationItem } from '../types';

interface ToastContainerProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ notifications, onDismiss }) => {
  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => {
          const bgMap = {
            success: 'bg-[#111827]/95 border-[#22C55E]/40 text-[#22C55E]',
            warning: 'bg-[#111827]/95 border-[#F59E0B]/40 text-[#F59E0B]',
            danger: 'bg-[#111827]/95 border-[#EF4444]/40 text-[#EF4444]',
            info: 'bg-[#111827]/95 border-[#3B82F6]/40 text-[#3B82F6]',
          };

          const IconMap = {
            success: CheckCircle2,
            warning: AlertTriangle,
            danger: XCircle,
            info: Info,
          };

          const Icon = IconMap[n.type];

          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-[16px] border shadow-2xl backdrop-blur-md ${bgMap[n.type]}`}
            >
              <Icon className="w-6 h-6 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white leading-snug">{n.title}</h4>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed">{n.message}</p>
                <span className="text-[10px] text-gray-500 mt-1 block">{n.timestamp}</span>
              </div>
              <button
                onClick={() => onDismiss(n.id)}
                className="text-gray-400 hover:text-white transition-colors p-1"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
