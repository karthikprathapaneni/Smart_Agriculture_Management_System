import React, { useState, useEffect } from 'react';
import { 
  Tractor, Sprout, Calendar, TrendingUp, Users, LogOut, Menu, X, Bell,
  Droplets, Wrench, FileBarChart2, ClipboardCheck, Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Dashboard from './Dashboard';
import FarmsView from './FarmsView';
import CropsView from './CropsView';
import SchedulesView from './SchedulesView';
import ActivitiesView from './ActivitiesView';
import LabourEquipmentView from './LabourEquipmentView';
import HarvestReportsView from './HarvestReportsView';
import WorkerTasksView from './WorkerTasksView';
import AdminUsersView from './AdminUsersView';

export default function Layout() {
  const { user, logout } = useAuth();
  const isWorker = user?.role === 'FARM_WORKER';
  const isAdmin = user?.role === 'ADMIN';

  const [currentTab, setCurrentTab] = useState(isWorker ? 'worker-tasks' : 'dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, [currentTab]);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) setNotifications(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      loadNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      loadNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = isWorker
    ? [
        { id: 'worker-tasks', label: 'My Tasks', icon: ClipboardCheck },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
        { id: 'farms', label: 'Farms & Fields', icon: Tractor },
        { id: 'crops', label: 'Crop Lifecycle', icon: Sprout },
        { id: 'schedules', label: 'Irrigation & Fertilizer', icon: Droplets },
        { id: 'activities', label: 'Farm Operations', icon: Calendar },
        { id: 'labour-equipment', label: 'Labour & Equipment', icon: Wrench },
        { id: 'harvests', label: 'Harvest & Reports', icon: FileBarChart2 },
        ...(isAdmin ? [{ id: 'admin-users', label: 'User Management', icon: Users }] : []),
      ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transition-transform lg:static lg:translate-x-0 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <Sprout className="h-6 w-6 text-emerald-400" />
            <span className="font-bold text-white text-lg tracking-tight">SmartAgri</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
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
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="overflow-hidden">
              <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
              <p className="truncate text-xs text-emerald-400 font-semibold">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500">
              <Menu className="h-6 w-6" />
            </button>
            <div className="text-sm font-bold text-slate-700 capitalize">
              {navItems.find((i) => i.id === currentTab)?.label || 'Dashboard'}
            </div>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Notification Bell */}
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="text-xs font-bold text-slate-800">Notifications ({unreadCount} unread)</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-[11px] font-semibold text-emerald-700 hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">No notifications.</div>
                  ) : notifications.map((n) => (
                    <div key={n.id} className={`p-3 text-xs ${n.read ? 'bg-white text-slate-500' : 'bg-emerald-50/50 text-slate-800'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold">{n.title}</span>
                        {!n.read && (
                          <button onClick={() => markRead(n.id)} title="Mark read" className="text-emerald-700 hover:text-emerald-900">
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6">
          {currentTab === 'dashboard' && <Dashboard onNavigate={setCurrentTab} />}
          {currentTab === 'farms' && <FarmsView />}
          {currentTab === 'crops' && <CropsView />}
          {currentTab === 'schedules' && <SchedulesView />}
          {currentTab === 'activities' && <ActivitiesView />}
          {currentTab === 'labour-equipment' && <LabourEquipmentView />}
          {currentTab === 'harvests' && <HarvestReportsView />}
          {currentTab === 'worker-tasks' && <WorkerTasksView />}
          {currentTab === 'admin-users' && <AdminUsersView />}
        </main>
      </div>
    </div>
  );
}
