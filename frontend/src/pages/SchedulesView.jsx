import React, { useState, useEffect } from 'react';
import { Droplets, FlaskConical, Plus, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function SchedulesView() {
  const [subTab, setSubTab] = useState('irrigation');
  const [irrigations, setIrrigations] = useState([]);
  const [fertilizers, setFertilizers] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [showIrrModal, setShowIrrModal] = useState(false);
  const [irrForm, setIrrForm] = useState({
    allocationId: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    durationMinutes: 90,
    waterVolumeLitres: 20000,
    irrigationMethod: 'Automated Drip',
    notes: '',
  });

  const [showFertModal, setShowFertModal] = useState(false);
  const [fertForm, setFertForm] = useState({
    allocationId: '',
    fertilizerName: '',
    fertilizerType: 'Water-Soluble NPK',
    quantityKg: 50,
    applicationMethod: 'Venturi Drip Fertigation',
    scheduledDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [irrRes, fertRes, allocRes] = await Promise.all([
        api.get('/schedules/irrigation'),
        api.get('/schedules/fertilizer'),
        api.get('/allocations'),
      ]);
      if (irrRes.data.success) setIrrigations(irrRes.data.data);
      if (fertRes.data.success) setFertilizers(fertRes.data.data);
      if (allocRes.data.success) setAllocations(allocRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIrrigation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/schedules/irrigation', {
        ...irrForm,
        allocationId: Number(irrForm.allocationId),
        durationMinutes: Number(irrForm.durationMinutes),
        waterVolumeLitres: Number(irrForm.waterVolumeLitres),
      });
      setShowIrrModal(false);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating irrigation schedule');
    }
  };

  const handleCreateFertilizer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/schedules/fertilizer', {
        ...fertForm,
        allocationId: Number(fertForm.allocationId),
        quantityKg: Number(fertForm.quantityKg),
      });
      setShowFertModal(false);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating fertilizer schedule');
    }
  };

  const updateStatus = async (type, id, status) => {
    try {
      await api.patch(`/schedules/${type}/${id}/status?status=${status}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating schedule status');
    }
  };

  const deleteSchedule = async (type, id) => {
    if (!window.confirm('Delete this schedule record?')) return;
    try {
      await api.delete(`/schedules/${type}/${id}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting schedule');
    }
  };

  const filteredIrr = irrigations.filter((i) => statusFilter === 'ALL' || i.status === statusFilter);
  const filteredFert = fertilizers.filter((f) => statusFilter === 'ALL' || f.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Irrigation & Fertilizer Schedules</h1>
          <p className="text-sm text-slate-500">Plan water delivery and nutrient applications across active crop allocations.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-200/70 p-1">
            <button
              onClick={() => setSubTab('irrigation')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'irrigation' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Droplets className="h-3.5 w-3.5" /> Irrigation ({irrigations.length})
            </button>
            <button
              onClick={() => setSubTab('fertilizer')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'fertilizer' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <FlaskConical className="h-3.5 w-3.5" /> Fertilizer ({fertilizers.length})
            </button>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="MISSED">Missed</option>
          </select>
          <button
            onClick={() => (subTab === 'irrigation' ? setShowIrrModal(true) : setShowFertModal(true))}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Schedule {subTab === 'irrigation' ? 'Irrigation' : 'Fertilizer'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading schedules...</div>
      ) : subTab === 'irrigation' ? (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3">Crop & Field</th>
                <th className="px-5 py-3">Scheduled Date</th>
                <th className="px-5 py-3">Volume & Duration</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredIrr.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-400">No irrigation schedules match your filter.</td></tr>
              ) : filteredIrr.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-800">{i.cropName}</div>
                    <div className="text-[11px] text-slate-500">{i.fieldName} • {i.farmName}</div>
                  </td>
                  <td className="px-5 py-3.5 font-medium">{i.scheduledDate}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-sky-700">{i.waterVolumeLitres?.toLocaleString()} L</span>
                    <span className="text-slate-400"> ({i.durationMinutes} min)</span>
                  </td>
                  <td className="px-5 py-3.5">{i.irrigationMethod}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      i.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : i.status === 'MISSED' ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{i.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    {i.status === 'PENDING' && (
                      <>
                        <button onClick={() => updateStatus('irrigation', i.id, 'COMPLETED')} title="Mark Completed" className="rounded p-1 text-emerald-700 hover:bg-emerald-50">
                          <CheckCircle2 className="h-4 w-4 inline" />
                        </button>
                        <button onClick={() => updateStatus('irrigation', i.id, 'MISSED')} title="Mark Missed" className="rounded p-1 text-amber-600 hover:bg-amber-50">
                          <XCircle className="h-4 w-4 inline" />
                        </button>
                      </>
                    )}
                    <button onClick={() => deleteSchedule('irrigation', i.id)} title="Delete" className="rounded p-1 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3">Crop & Field</th>
                <th className="px-5 py-3">Fertilizer</th>
                <th className="px-5 py-3">Quantity & Method</th>
                <th className="px-5 py-3">Scheduled Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredFert.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-400">No fertilizer schedules match your filter.</td></tr>
              ) : filteredFert.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-800">{f.cropName}</div>
                    <div className="text-[11px] text-slate-500">{f.fieldName} • {f.farmName}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-800">{f.fertilizerName}</div>
                    <div className="text-[11px] text-slate-500">{f.fertilizerType}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-emerald-700">{f.quantityKg} kg</span>
                    <span className="text-slate-400"> • {f.applicationMethod}</span>
                  </td>
                  <td className="px-5 py-3.5 font-medium">{f.scheduledDate}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      f.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : f.status === 'MISSED' ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{f.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    {f.status === 'PENDING' && (
                      <>
                        <button onClick={() => updateStatus('fertilizer', f.id, 'COMPLETED')} title="Mark Completed" className="rounded p-1 text-emerald-700 hover:bg-emerald-50">
                          <CheckCircle2 className="h-4 w-4 inline" />
                        </button>
                        <button onClick={() => updateStatus('fertilizer', f.id, 'MISSED')} title="Mark Missed" className="rounded p-1 text-amber-600 hover:bg-amber-50">
                          <XCircle className="h-4 w-4 inline" />
                        </button>
                      </>
                    )}
                    <button onClick={() => deleteSchedule('fertilizer', f.id)} title="Delete" className="rounded p-1 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Irrigation Modal */}
      {showIrrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Schedule Irrigation</h3>
            <form onSubmit={handleCreateIrrigation} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Crop Allocation *</label>
                <select required value={irrForm.allocationId} onChange={(e) => setIrrForm({ ...irrForm, allocationId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Active Crop --</option>
                  {allocations.map((a) => <option key={a.id} value={a.id}>{a.cropName} — {a.fieldName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Scheduled Date *</label>
                  <input type="date" required value={irrForm.scheduledDate} onChange={(e) => setIrrForm({ ...irrForm, scheduledDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Duration (mins)</label>
                  <input type="number" min="1" required value={irrForm.durationMinutes} onChange={(e) => setIrrForm({ ...irrForm, durationMinutes: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Water Volume (Litres) *</label>
                  <input type="number" min="1" required value={irrForm.waterVolumeLitres} onChange={(e) => setIrrForm({ ...irrForm, waterVolumeLitres: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Method</label>
                  <input type="text" value={irrForm.irrigationMethod} onChange={(e) => setIrrForm({ ...irrForm, irrigationMethod: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Notes</label>
                <textarea rows="2" value={irrForm.notes} onChange={(e) => setIrrForm({ ...irrForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowIrrModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fertilizer Modal */}
      {showFertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Schedule Fertilizer Application</h3>
            <form onSubmit={handleCreateFertilizer} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Crop Allocation *</label>
                <select required value={fertForm.allocationId} onChange={(e) => setFertForm({ ...fertForm, allocationId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Active Crop --</option>
                  {allocations.map((a) => <option key={a.id} value={a.id}>{a.cropName} — {a.fieldName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Fertilizer Name *</label>
                <input type="text" required placeholder="e.g. NPK 19:19:19 + Micronutrients" value={fertForm.fertilizerName} onChange={(e) => setFertForm({ ...fertForm, fertilizerName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Type</label>
                  <input type="text" value={fertForm.fertilizerType} onChange={(e) => setFertForm({ ...fertForm, fertilizerType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Quantity (kg) *</label>
                  <input type="number" step="0.5" min="0.5" required value={fertForm.quantityKg} onChange={(e) => setFertForm({ ...fertForm, quantityKg: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Scheduled Date *</label>
                  <input type="date" required value={fertForm.scheduledDate} onChange={(e) => setFertForm({ ...fertForm, scheduledDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Method</label>
                  <input type="text" value={fertForm.applicationMethod} onChange={(e) => setFertForm({ ...fertForm, applicationMethod: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowFertModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
