import React from 'react';
import { Menu, Bell, ShieldCheck, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Academic Dashboard';
    if (path.startsWith('/students/')) return 'Student Profile';
    if (path === '/students') return 'Student Directory';
    if (path === '/attendance') return 'Attendance Management';
    if (path === '/subjects') return 'Course & Subject Management';
    if (path === '/analytics') return 'Learning Analytics & Prediction';
    if (path === '/at-risk') return 'At-Risk Academic Intervention';
    if (path === '/reports') return 'Institutional Reports & Export';
    if (path === '/assignment-qa') return 'Assignment Question & Answer';
    if (path === '/settings') return 'System Settings';
    return 'RollCall';
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
            {getPageTitle()}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            RollCall &bull; Academic Year 2024–2025
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>System Active</span>
        </div>

        {/* User badge */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 text-sm">
            FC
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold text-slate-800">Faculty Coordinator</p>
            <p className="text-[11px] text-slate-500">Dept. of Computer Science</p>
          </div>
        </div>
      </div>
    </header>
  );
};
