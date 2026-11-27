import React, { useState, useEffect } from 'react';
import { Calendar, Plus, CheckCircle2, Clock, UserPlus } from 'lucide-react';
import api from '../services/api';

export default function ActivitiesView() {
  const [activities, setActivities] = useState([]);
  const [farms, setFarms] = useState([]);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [actRes, farmsRes] = await Promise.all([
        api.get('/activities'),
        api.get('/farms')
      ]);

      if (actRes.data.success) setActivities(actRes.data.data);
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
      await api.post('/activities', formData);
      setShowActivityModal(false);
      setFormData({
        farmId: farms[0]?.id || '',
        fieldId: '',
        title: '',
        description: '',
        activityType: 'IRRIGATION',
        scheduledDate: new Date().toISOString().split('T')[0],
        priority: 2,
      });
      const res = await api.get('/activities');
      if (res.data.success) setActivities(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating activity');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Farm Operations & Activities</h1>
          <p className="text-sm text-slate-500">Plan operations, schedule tasks, and track activity completion.</p>
        </div>
        <button
          onClick={() => {
            if (farms.length > 0 && !formData.farmId) {
              setFormData({ ...formData, farmId: farms[0].id });
            }
            setShowActivityModal(true);
          }}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Schedule New Activity
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading scheduled operations...</div>
      ) : activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500 text-sm">No scheduled activities found. Click "Schedule New Activity" to plan tasks.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Activity</th>
                <th className="px-6 py-3.5">Operation Type</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Priority</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {activities.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{a.title}</div>
                    {a.description && <div className="text-xs text-slate-500 mt-0.5">{a.description}</div>}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-700">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                      {a.activityType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">{a.scheduledDate}</td>
                  <td className="px-6 py-4 text-xs">
                    <span className={`rounded px-2 py-0.5 font-bold ${
                      a.priority === 1 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {a.priority === 1 ? 'HIGH' : a.priority === 2 ? 'MEDIUM' : 'LOW'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
                      a.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {a.status}
                    </span>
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
                <select
                  required
                  value={formData.farmId}
                  onChange={(e) => {
                    setFormData({ ...formData, farmId: e.target.value });
                    loadFieldsForFarm(e.target.value);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">-- Choose Farm --</option>
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Field (Optional)</label>
                <select
                  value={formData.fieldId}
                  onChange={(e) => setFormData({ ...formData, fieldId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">-- Across Whole Farm --</option>
                  {fields.map((fld) => (
                    <option key={fld.id} value={fld.id}>{fld.fieldName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Activity Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pest Spraying in South Parcel"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Activity Type</label>
                  <select
                    value={formData.activityType}
                    onChange={(e) => setFormData({ ...formData, activityType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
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
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    <option value={1}>High Priority</option>
                    <option value={2}>Medium Priority</option>
                    <option value={3}>Low Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Scheduled Date</label>
                <input
                  type="date"
                  required
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Operational Notes</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowActivityModal(false)}
                  className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800"
                >
                  Save Operation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
