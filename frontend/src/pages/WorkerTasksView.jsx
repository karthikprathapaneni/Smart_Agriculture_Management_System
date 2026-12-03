import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, XCircle, ClipboardCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function WorkerTasksView() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const [activeTask, setActiveTask] = useState(null);
  const [notes, setNotes] = useState('');
  const [actionStatus, setActionStatus] = useState('COMPLETED');

  useEffect(() => {
    loadMyTasks();
  }, []);

  const loadMyTasks = async () => {
    try {
      const res = await api.get('/activities/tasks/my-tasks');
      if (res.data.success) setTasks(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const quickUpdate = async (taskId, status) => {
    try {
      await api.patch(`/activities/tasks/${taskId}/status?status=${status}`);
      await loadMyTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating task status');
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/activities/tasks/${activeTask.id}/status?status=${actionStatus}&notes=${encodeURIComponent(notes)}`);
      setActiveTask(null);
      setNotes('');
      await loadMyTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating task');
    }
  };

  const filtered = tasks.filter((t) => filter === 'ALL' || t.status === filter);
  const assignedCount = tasks.filter((t) => t.status === 'ASSIGNED').length;
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900 to-slate-900 p-6 text-white shadow-md">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Farm Worker Portal</span>
        <h1 className="mt-1 text-2xl font-bold">Welcome, {user?.fullName}</h1>
        <p className="mt-1 text-sm text-emerald-100/90">View your assigned agricultural tasks, start fieldwork, and submit completion notes.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-slate-400">New Assigned</span>
          <div className="mt-1 text-2xl font-bold text-blue-700">{assignedCount}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-slate-400">In Progress</span>
          <div className="mt-1 text-2xl font-bold text-amber-600">{inProgressCount}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-slate-400">Completed Tasks</span>
          <div className="mt-1 text-2xl font-bold text-emerald-700">{completedCount}</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-emerald-700" /> My Task Assignments
        </h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
        >
          <option value="ALL">All Tasks</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading your tasks...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No tasks match the selected status.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-800 text-base">{t.activityTitle}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      t.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : t.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800'
                      : t.status === 'REJECTED' ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-800'
                    }`}>{t.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Farm: <strong>{t.farmName}</strong> {t.fieldName ? `• Field: ${t.fieldName}` : ''} • Scheduled: {t.scheduledDate}
                  </p>
                  {t.instructions && (
                    <div className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 border border-slate-100">
                      <strong>Instructions:</strong> {t.instructions}
                    </div>
                  )}
                  {t.workerNotes && (
                    <p className="mt-2 text-xs text-emerald-700 italic">Your notes: {t.workerNotes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {t.status === 'ASSIGNED' && (
                    <button
                      onClick={() => quickUpdate(t.id, 'IN_PROGRESS')}
                      className="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                      <Play className="h-3.5 w-3.5" /> Start Work
                    </button>
                  )}
                  {(t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS') && (
                    <>
                      <button
                        onClick={() => { setActiveTask(t); setActionStatus('COMPLETED'); setNotes(''); }}
                        className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
                      </button>
                      <button
                        onClick={() => { setActiveTask(t); setActionStatus('REJECTED'); setNotes(''); }}
                        className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">
              {actionStatus === 'COMPLETED' ? 'Complete Task' : 'Reject Task'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{activeTask.activityTitle}</p>
            <form onSubmit={handleModalSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {actionStatus === 'COMPLETED' ? 'Work Completion Notes *' : 'Reason for Rejection *'}
                </label>
                <textarea rows="3" required value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter details for the farmer..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setActiveTask(null)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${actionStatus === 'COMPLETED' ? 'bg-emerald-700' : 'bg-red-600'}`}>
                  Confirm {actionStatus === 'COMPLETED' ? 'Completion' : 'Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
