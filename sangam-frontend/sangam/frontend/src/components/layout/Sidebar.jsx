import React from 'react';
import { LayoutDashboard, AlertTriangle, Map, BarChart3, LogOut, Moon, Sun, Bell, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export function Sidebar({ 
  currentPath, 
  onNavigate, 
  collapsed, 
  onToggleCollapse, 
  user = { name: 'Officer Priya K.', role: 'Ward Officer' }, 
  onLogout, 
  onThemeToggle, 
  theme, 
  onCommandPalette, 
  onNotifications,
  notificationCount = 0 
}) {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: AlertTriangle, label: 'Incidents', path: '/dashboard/incidents' },
    { icon: Map, label: 'Map View', path: '/dashboard/map' },
    { icon: BarChart3, label: 'Analytics', path: '/dashboard/analytics' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 240 }}
        className={`hidden md:flex flex-col h-screen fixed left-0 top-0 transition-all duration-300 z-40
          ${theme === 'dark' 
            ? 'bg-slate-900/80 backdrop-blur-md border-r border-slate-700/50 text-white' 
            : 'bg-white border-r border-slate-200 text-slate-900 shadow-sm'
          }`}
      >
        <div className="flex items-center justify-between p-4 h-16 border-b border-inherit">
          {!collapsed && (
            <span className="font-bold text-xl tracking-tight text-green-500 truncate">SANGAM</span>
          )}
          <div className="flex items-center space-x-2">
            <button onClick={onCommandPalette} className="p-2 rounded-lg hover:bg-slate-500/10 transition-colors" title="Search (Ctrl+K)">
              <Search size={18} />
            </button>
            <button onClick={onToggleCollapse} className="p-2 rounded-lg hover:bg-slate-500/10 transition-colors hidden md:block">
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 relative">
          {navItems.map((item) => {
            const isActive = currentPath === item.path || (currentPath && currentPath.startsWith(item.path) && item.path !== '/dashboard');
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`w-full flex items-center p-3 rounded-xl transition-colors relative group ${isActive ? 'text-green-500' : 'hover:bg-slate-500/10'}`}
                title={collapsed ? item.label : undefined}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-indicator"
                    className="absolute inset-0 bg-green-500/10 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon size={22} className="shrink-0 relative z-10" />
                {!collapsed && (
                  <span className="ml-3 font-medium whitespace-nowrap relative z-10">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-inherit">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} mb-4`}>
            {!collapsed && (
              <div className="flex flex-col truncate pr-2">
                <span className="font-semibold text-sm truncate">{user.name}</span>
                <span className="text-xs opacity-70 truncate">{user.role}</span>
              </div>
            )}
            <div className={`flex ${collapsed ? 'flex-col space-y-2' : 'space-x-1'}`}>
               <button onClick={onThemeToggle} className="p-2 rounded-lg hover:bg-slate-500/10 transition-colors">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={onNotifications} className="p-2 rounded-lg hover:bg-slate-500/10 transition-colors relative" title="Notifications">
                <Bell size={18} />
                {notificationCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                )}
              </button>
            </div>
          </div>
          <button
            onClick={onLogout}
            className={`w-full flex items-center p-3 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-colors ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut size={22} className="shrink-0" />
            {!collapsed && <span className="ml-3 font-medium whitespace-nowrap">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Bottom Nav */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around z-40 
          ${theme === 'dark' 
            ? 'bg-slate-900/90 backdrop-blur-md border-t border-slate-700/50 text-white' 
            : 'bg-white border-t border-slate-200 text-slate-900 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]'
          }`}
      >
        {navItems.map((item) => {
          const isActive = currentPath === item.path || (currentPath && currentPath.startsWith(item.path) && item.path !== '/dashboard');
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`flex flex-col items-center justify-center w-full h-full p-1 relative ${isActive ? 'text-green-500' : 'opacity-70 hover:opacity-100'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute inset-0 bg-green-500/10"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon size={20} className="relative z-10 mb-1" />
              <span className="text-[10px] font-medium relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default Sidebar;
