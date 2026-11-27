import React, { useState } from 'react';
import { 
  Tractor, Sprout, Calendar, TrendingUp, Users, LogOut, Menu, X, Bell 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Dashboard from './Dashboard';
import FarmsView from './FarmsView';
import CropsView from './CropsView';
import ActivitiesView from './ActivitiesView';

export default function Layout() {
  const { user, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'farms', label: 'Farms & Fields', icon: Tractor },
    { id: 'crops', label: 'Crop Lifecycle', icon: Sprout },
    { id: 'activities', label: 'Farm Operations', icon: Calendar },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sprout className="h-6 w-6 text-emerald-400" />
            <span className="font-bold text-white text-lg">SmartAgri</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active 
                    ? 'bg-emerald-700 text-white shadow' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="absolute bottom-0 w-64 border-t border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <div className="overflow-hidden">
              <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
              <p className="truncate text-xs text-slate-400">{user?.role}</p>
            </div>
            <button 
              onClick={logout}
              title="Logout"
              className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500">
            <Menu className="h-6 w-6" />
          </button>
          <div className="text-sm font-semibold text-slate-700 capitalize">
            {currentTab.replace('-', ' ')}
          </div>
          <div className="flex items-center gap-4">
            <button className="relative text-slate-500 hover:text-slate-700">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] text-white">2</span>
            </button>
            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6">
          {currentTab === 'dashboard' && <Dashboard />}
          {currentTab === 'farms' && <FarmsView />}
          {currentTab === 'crops' && <CropsView />}
          {currentTab === 'activities' && <ActivitiesView />}
        </main>
      </div>
    </div>
  );
}
