import React, { useState, useEffect } from 'react';
import { Plus, UserPlus, CheckCircle2, Trash2, PackagePlus, Search } from 'lucide-react';
import api from '../services/api';

export default function ActivitiesView() {
  const [subTab, setSubTab] = useState('activities');
  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [farms, setFarms] = useState([]);
  const [fields, setFields] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const [showActivityModal, setShowActivityModal] = useState(false);
  const [formData, setFormData] = useState({
    farmId: '',
    fieldId: '',
    title: '',
    description: '',
    activityType: 'IRRIGATION',
    scheduledDate: new Date().toISOString().split('T')[0],
    priority: 2,
  });

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignActivity, setAssignActivity] = useState(null);
  const [assignForm, setAssignForm] = useState({ workerId: '', instructions: '' });

  const [showResourceModal, setShowResourceModal] = useState(false);
  const [resActivity, setResActivity] = useState(null);
  const [resForm, setResForm] = useState({ resourceType: 'WATER', quantity: '', unit: 'Litres', costPerUnit: '', notes: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [actRes, tasksRes, farmsRes, workersRes] = await Promise.all([
        api.get('/activities'),
        api.get('/activities/tasks'),
        api.get('/farms'),
        api.get('/users/workers'),
      ]);

      if (actRes.data.success) setActivities(actRes.data.data);
      if (tasksRes.data.success) setTasks(tasksRes.data.data);
      if (workersRes.data.success) setWorkers(workersRes.data.data);
      if (farmsRes.data.success) {
        setFarms(farmsRes.data.data);
        if (farmsRes.data.data.length > 0) {
          loadFieldsForFarm(farmsRes.data.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadFieldsForFarm = async (farmId) => {
    if (!farmId) { setFields([]); return; }
    try {
      const res = await api.get(`/fields/farm/${farmId}`);
      if (res.data.success) setFields(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    try {
      await api.post('/activities', {
        ...formData,
        farmId: Number(formData.farmId),
        fieldId: formData.fieldId ? Number(formData.fieldId) : null,
      });
      setShowActivityModal(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating activity');
    }
  };

  const handleActivityStatus = async (id, status) => {
    try {
      await api.patch(`/activities/${id}/status?status=${status}`);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating activity');
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!window.confirm('Delete this farm activity?')) return;
    try {
      await api.delete(`/activities/${id}`);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete activity with linked task/resource records.');
    }
  };

  const openAssignModal = (act) => {
    setAssignActivity(act);
    setAssignForm({ workerId: workers[0]?.id || '', instructions: '' });
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/activities/${assignActivity.id}/assign`, {
        workerId: Number(assignForm.workerId),
        instructions: assignForm.instructions,
      });
      setShowAssignModal(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning task');
    }
  };

  const openResourceModal = (act) => {
    setResActivity(act);
    setResForm({ resourceType: 'WATER', quantity: '', unit: 'Litres', costPerUnit: '', notes: '' });
    setShowResourceModal(true);
  };

  const handleLogResource = async (e) => {
    e.preventDefault();
    try {
      await api.post('/resources', {
        activityId: resActivity.id,
        resourceType: resForm.resourceType,
        quantity: Number(resForm.quantity),
        unit: resForm.unit,
        costPerUnit: resForm.costPerUnit ? Number(resForm.costPerUnit) : 0,
        notes: resForm.notes,
      });
      setShowResourceModal(false);
      alert('Resource consumption recorded!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error logging resource usage');
    }
  };

  const filteredActivities = activities.filter((a) => {
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchSearch = a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.farmName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Farm Operations & Task Delegation</h1>
          <p className="text-sm text-slate-500">Schedule activities, assign workers, log resource usage, and monitor completion.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-200/70 p-1">
            <button
              onClick={() => setSubTab('activities')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'activities' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              Activities ({activities.length})
            </button>
            <button
              onClick={() => setSubTab('tasks')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'tasks' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              Assigned Tasks ({tasks.length})
            </button>
          </div>
          <button
            onClick={() => {
              if (farms.length > 0 && !formData.farmId) setFormData({ ...formData, farmId: farms[0].id });
              setShowActivityModal(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> New Activity
          </button>
        </div>
      </div>

      {subTab === 'activities' && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading operations...</div>
      ) : subTab === 'activities' ? (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3.5">Activity</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredActivities.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-400">No activities found.</td></tr>
              ) : filteredActivities.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-900">{a.title}</div>
                    <div className="text-[11px] text-slate-500">{a.farmName} {a.fieldName ? `• ${a.fieldName}` : ''}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">{a.activityType}</span>
                  </td>
                  <td className="px-5 py-3.5">{a.scheduledDate}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded px-2 py-0.5 font-bold ${a.priority === 1 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                      {a.priority === 1 ? 'HIGH' : a.priority === 2 ? 'MEDIUM' : 'LOW'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      a.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : a.status === 'OVERDUE' ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{a.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                    <button onClick={() => openAssignModal(a)} title="Assign Worker" className="rounded p-1.5 text-blue-700 hover:bg-blue-50">
                      <UserPlus className="h-4 w-4 inline" />
                    </button>
                    <button onClick={() => openResourceModal(a)} title="Log Resource Usage" className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50">
                      <PackagePlus className="h-4 w-4 inline" />
                    </button>
                    {a.status !== 'COMPLETED' && (
                      <button onClick={() => handleActivityStatus(a.id, 'COMPLETED')} title="Mark Complete" className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50">
                        <CheckCircle2 className="h-4 w-4 inline" />
                      </button>
                    )}
                    <button onClick={() => handleDeleteActivity(a.id)} title="Delete" className="rounded p-1.5 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Assigned Tasks Table */
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3.5">Task / Activity</th>
                <th className="px-5 py-3.5">Assigned Worker</th>
                <th className="px-5 py-3.5">Assigned Date</th>
                <th className="px-5 py-3.5">Instructions & Worker Notes</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {tasks.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-slate-400">No tasks assigned yet.</td></tr>
              ) : tasks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-800">{t.activityTitle}</div>
                    <div className="text-[11px] text-slate-500">{t.farmName} {t.fieldName ? `• ${t.fieldName}` : ''}</div>
                  </td>
                  <td className="px-5 py-3.5 font-medium">{t.workerName}</td>
                  <td className="px-5 py-3.5">{t.assignedDate}</td>
                  <td className="px-5 py-3.5 max-w-xs">
                    <div>{t.instructions || '—'}</div>
                    {t.workerNotes && <div className="mt-1 text-emerald-700 italic">Worker note: {t.workerNotes}</div>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      t.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : t.status === 'REJECTED' ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Schedule Farm Operation</h3>
            <form onSubmit={handleCreateActivity} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm *</label>
                <select required value={formData.farmId} onChange={(e) => { setFormData({ ...formData, farmId: e.target.value, fieldId: '' }); loadFieldsForFarm(e.target.value); }}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Farm --</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Field (Optional)</label>
                <select value={formData.fieldId} onChange={(e) => setFormData({ ...formData, fieldId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Whole Farm --</option>
                  {fields.map((fld) => <option key={fld.id} value={fld.id}>{fld.fieldName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Activity Title *</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Activity Type</label>
                  <select value={formData.activityType} onChange={(e) => setFormData({ ...formData, activityType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                    <option value="IRRIGATION">Irrigation</option>
                    <option value="FERTILIZATION">Fertilization</option>
                    <option value="PESTICIDE_APPLICATION">Pesticide Application</option>
                    <option value="PLOUGHING">Ploughing</option>
                    <option value="WEEDING">Weeding</option>
                    <option value="HARVESTING">Harvesting</option>
                    <option value="EQUIPMENT_MAINTENANCE">Maintenance</option>
                    <option value="INSPECTION">Inspection</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Priority</label>
                  <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                    <option value={1}>High Priority</option>
                    <option value={2}>Medium Priority</option>
                    <option value={3}>Low Priority</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Scheduled Date *</label>
                <input type="date" required value={formData.scheduledDate} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Description</label>
                <textarea rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowActivityModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Activity</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Worker Modal */}
      {showAssignModal && assignActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Assign Task to Worker</h3>
            <p className="text-xs text-slate-500 mt-1">{assignActivity.title}</p>
            <form onSubmit={handleAssignSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Select Farm Worker *</label>
                <select required value={assignForm.workerId} onChange={(e) => setAssignForm({ ...assignForm, workerId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Worker --</option>
                  {workers.map((w) => <option key={w.id} value={w.id}>{w.fullName} ({w.email})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Instructions</label>
                <textarea rows="3" required placeholder="Specific instructions for the worker..." value={assignForm.instructions}
                  onChange={(e) => setAssignForm({ ...assignForm, instructions: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAssignModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Assign Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Resource Usage Modal */}
      {showResourceModal && resActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Log Resource Consumption</h3>
            <p className="text-xs text-slate-500 mt-1">{resActivity.title}</p>
            <form onSubmit={handleLogResource} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Resource Type *</label>
                <select value={resForm.resourceType} onChange={(e) => setResForm({ ...resForm, resourceType: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="WATER">Water</option>
                  <option value="FERTILIZER">Fertilizer</option>
                  <option value="PESTICIDE">Pesticide</option>
                  <option value="FUEL">Fuel</option>
                  <option value="SEED">Seed</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Quantity *</label>
                  <input type="number" step="0.1" min="0.1" required value={resForm.quantity} onChange={(e) => setResForm({ ...resForm, quantity: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Unit *</label>
                  <input type="text" required value={resForm.unit} onChange={(e) => setResForm({ ...resForm, unit: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Cost / Unit</label>
                  <input type="number" step="0.01" min="0" value={resForm.costPerUnit} onChange={(e) => setResForm({ ...resForm, costPerUnit: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Notes</label>
                <textarea rows="2" value={resForm.notes} onChange={(e) => setResForm({ ...resForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowResourceModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Resource Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
