import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from './Navbar';
import {
  LayoutDashboard,
  Users,
  Award,
  HelpCircle,
  Calendar,
  CheckCircle2,
  FileText,
  Clock,
  Menu,
  X,
  UserCheck,
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'ADMIN':
        return [
          { name: 'Dashboard', to: '/admin', icon: LayoutDashboard },
          { name: 'Candidates & KYC', to: '/admin/candidates', icon: Users },
          { name: 'Certifications', to: '/admin/certifications', icon: Award },
          { name: 'Question Bank', to: '/admin/questions', icon: HelpCircle },
          { name: 'Exam Sessions', to: '/admin/sessions', icon: Calendar },
          { name: 'Evaluations', to: '/admin/evaluations', icon: CheckCircle2 },
        ];
      case 'EXAMINER':
        return [
          { name: 'Dashboard', to: '/examiner', icon: LayoutDashboard },
          { name: 'My Sessions', to: '/examiner/sessions', icon: Clock },
        ];
      case 'CANDIDATE':
        return [
          { name: 'Dashboard', to: '/candidate', icon: LayoutDashboard },
          { name: 'KYC & Documents', to: '/candidate/profile', icon: UserCheck },
          { name: 'Enroll & Take Exam', to: '/candidate/exams', icon: FileText },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Mobile menu toggle */}
        <div className="md:hidden p-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } md:block w-64 shrink-0 border-r border-slate-200 bg-white/70 backdrop-blur-md p-4 min-h-[calc(100vh-4rem)]`}
        >
          <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {user?.role} Portal
          </div>
          <nav className="mt-2 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin' || item.to === '/examiner' || item.to === '/candidate'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
