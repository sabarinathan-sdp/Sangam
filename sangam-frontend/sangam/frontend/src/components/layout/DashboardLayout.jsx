import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Sidebar } from './Sidebar';
import { CommandPalette } from '@/components/CommandPalette';
import { NotificationCenter } from '@/components/NotificationCenter';
import { CustomCursor } from '@/components/CustomCursor';

export function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={`min-h-screen font-sans ${theme === 'dark' ? 'bg-[#050a12] text-white' : 'bg-slate-50 text-slate-900'}`}>
      <CustomCursor />

      <Sidebar
        currentPath={location.pathname}
        onNavigate={(path) => navigate(path)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        user={user}
        onLogout={logout}
        theme={theme}
        onThemeToggle={toggleTheme}
        onCommandPalette={() => setCmdOpen(true)}
        onNotifications={() => setNotificationsOpen(true)}
        notificationCount={notificationCount}
      />

      <main
        className={`transition-all duration-300 min-h-screen pb-20 md:pb-0 
          ${collapsed ? 'md:ml-[80px]' : 'md:ml-[240px]'}`}
      >
        <div className="max-w-7xl mx-auto w-full p-4 md:p-8">
          <div className="flex justify-end mb-4 md:hidden">
            <button onClick={() => setNotificationsOpen(true)} className="p-2 bg-slate-800 rounded-lg relative">
              <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            </button>
          </div>
          {children}
        </div>
      </main>

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNotifications={() => { setCmdOpen(false); setNotificationsOpen(true); }}
      />

      <NotificationCenter
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
}

export default DashboardLayout;
