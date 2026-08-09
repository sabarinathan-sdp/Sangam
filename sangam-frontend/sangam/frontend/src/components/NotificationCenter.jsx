import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, GitMerge, TrendingUp, Activity, Bell, Check } from 'lucide-react';

export function NotificationCenter({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'hazard', title: 'New Hazard Detected', message: 'Open manhole reported near Bus Stand, North Zone', time: '2 min ago', read: false },
    { id: 2, type: 'consolidation', title: 'Tickets Consolidated', message: '3 new citizen reports merged into incident INC-001', time: '15 min ago', read: false },
    { id: 3, type: 'score', title: 'Priority Score Updated', message: 'Water Supply incident score increased to 12.7', time: '1 hour ago', read: true },
    { id: 4, type: 'system', title: 'System Status', message: 'All ward monitoring systems operational', time: '3 hours ago', read: true },
    { id: 5, type: 'alert', title: 'Citizen Report Spike', message: 'Unusual spike in sewage complaints from South Zone', time: '5 hours ago', read: false }
  ]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getIcon = (type) => {
    switch(type) {
      case 'hazard': return <AlertTriangle size={18} className="text-amber-500" />;
      case 'consolidation': return <GitMerge size={18} className="text-blue-500" />;
      case 'score': return <TrendingUp size={18} className="text-purple-500" />;
      case 'system': return <Activity size={18} className="text-green-500" />;
      case 'alert': return <Bell size={18} className="text-red-500" />;
      default: return <Bell size={18} className="text-slate-400" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-card/95 backdrop-blur-xl border-l border-border shadow-2xl z-50 flex flex-col text-foreground"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-semibold">Notifications</h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <button onClick={onClose} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-2 border-b border-border flex justify-end">
              <button onClick={markAllRead} disabled={unreadCount === 0} className="flex items-center text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1 disabled:opacity-50 disabled:cursor-not-allowed">
                <Check size={14} className="mr-1" /> Mark all read
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className={`relative p-4 rounded-xl bg-muted/50 border transition-all hover:bg-muted ${
                    notif.read ? 'border-transparent opacity-70' : 'border-border'
                  }`}
                >
                  {!notif.read && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                  )}
                  <div className="flex items-start">
                    <div className={`mt-0.5 p-2 rounded-lg bg-card ${!notif.read ? 'ring-1 ring-border' : ''}`}>
                      {getIcon(notif.type)}
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[10px] text-muted-foreground">{notif.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default NotificationCenter;
