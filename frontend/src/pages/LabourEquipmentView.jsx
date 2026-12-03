import React, { useState, useEffect } from 'react';
import { Wrench, Users, Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../services/api';

export default function LabourEquipmentView() {
  const [subTab, setSubTab] = useState('equipment');
  const [equipment, setEquipment] = useState([]);
  const [labour, setLabour] = useState([]);
  const [farms, setFarms] = useState([]);
  const [activities, setActivities] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showEqModal, setShowEqModal] = useState(false);
  const [eqForm, setEqForm] = useState({
    farmId: '',
    equipmentName: '',
    equipmentType: 'Tractor / Implement',
    modelNumber: '',
    purchaseDate: '',
    conditionState: 'EXCELLENT',
    available: true,
    notes: '',
  });

  const [showLabModal, setShowLabModal] = useState(false);
  const [labForm, setLabForm] = useState({
    workerId: '',
    activityId: '',
    workDate: new Date().toISOString().split('T')[0],
    hoursWorked: 8,
    wageRatePerHour: 220,
    notes: '',
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [eqRes, labRes, farmsRes, actRes, workRes] = await Promise.all([
        api.get('/equipment'),
        api.get('/labour'),
        api.get('/farms'),
        api.get('/activities'),
        api.get('/users/workers'),
      ]);
      if (eqRes.data.success) setEquipment(eqRes.data.data);
      if (labRes.data.success) setLabour(labRes.data.data);
      if (farmsRes.data.success) setFarms(farmsRes.data.data);
      if (actRes.data.success) setActivities(actRes.data.data);
      if (workRes.data.success) setWorkers(workRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEquipment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/equipment', {
        ...eqForm,
        farmId: Number(eqForm.farmId),
        purchaseDate: eqForm.purchaseDate || null,
      });
      setShowEqModal(false);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding equipment');
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await api.patch(`/equipment/${id}/toggle-availability`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating availability');
    }
  };

  const deleteEquipment = async (id) => {
    if (!window.confirm('Remove this equipment from inventory?')) return;
    try {
      await api.delete(`/equipment/${id}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting equipment');
    }
  };

  const handleCreateLabour = async (e) => {
    e.preventDefault();
    try {
      await api.post('/labour', {
        ...labForm,
        workerId: Number(labForm.workerId),
        activityId: Number(labForm.activityId),
        hoursWorked: Number(labForm.hoursWorked),
        wageRatePerHour: Number(labForm.wageRatePerHour),
      });
      setShowLabModal(false);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording labour hours');
    }
  };

  const deleteLabour = async (id) => {
    if (!window.confirm('Delete this labour record?')) return;
    try {
      await api.delete(`/labour/${id}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting record');
    }
  };

  const totalHours = labour.reduce((sum, l) => sum + (l.hoursWorked || 0), 0);
  const totalWages = labour.reduce((sum, l) => sum + (l.totalWage || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Labour & Machinery Management</h1>
          <p className="text-sm text-slate-500">Track farm machinery availability, maintenance condition, and worker hours/wages.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-200/70 p-1">
            <button
              onClick={() => setSubTab('equipment')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'equipment' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Wrench className="h-3.5 w-3.5" /> Equipment ({equipment.length})
            </button>
            <button
              onClick={() => setSubTab('labour')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'labour' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Users className="h-3.5 w-3.5" /> Labour Logs ({labour.length})
            </button>
          </div>
          <button
            onClick={() => {
              if (subTab === 'equipment') {
                setEqForm({ ...eqForm, farmId: farms[0]?.id || '' });
                setShowEqModal(true);
              } else {
                setLabForm({ ...labForm, workerId: workers[0]?.id || '', activityId: activities[0]?.id || '' });
                setShowLabModal(true);
              }
            }}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> {subTab === 'equipment' ? 'Add Equipment' : 'Log Labour Hours'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading records...</div>
      ) : subTab === 'equipment' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipment.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 p-10 text-center bg-white text-sm text-slate-500">
              No farm equipment registered yet.
            </div>
          ) : equipment.map((eq) => (
            <div key={eq.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">{eq.equipmentName}</h3>
                  <p className="text-xs text-slate-500">{eq.equipmentType} • {eq.modelNumber || 'N/A'}</p>
                </div>
                <button onClick={() => deleteEquipment(eq.id)} className="rounded p-1 text-slate-400 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 text-xs text-slate-600">
                <span className="text-slate-400">Assigned Farm:</span> <strong>{eq.farmName}</strong>
              </div>
              {eq.notes && <p className="mt-2 text-xs text-slate-500">{eq.notes}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  Condition: {eq.conditionState}
                </span>
                <button
                  onClick={() => toggleAvailability(eq.id)}
                  className={`flex items-center gap-1 text-xs font-semibold ${eq.available ? 'text-emerald-700' : 'text-amber-700'}`}
                >
                  {eq.available ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                  {eq.available ? 'Available' : 'In Use'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Shifts Logged</span>
              <div className="mt-1 text-2xl font-bold text-slate-800">{labour.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Hours Worked</span>
              <div className="mt-1 text-2xl font-bold text-emerald-700">{totalHours.toFixed(1)} hrs</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Wage Expenditure</span>
              <div className="mt-1 text-2xl font-bold text-slate-800">₹{totalWages.toLocaleString()}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-5 py-3">Worker</th>
                  <th className="px-5 py-3">Activity & Farm</th>
                  <th className="px-5 py-3">Work Date</th>
                  <th className="px-5 py-3">Hours</th>
                  <th className="px-5 py-3">Total Wage</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {labour.length === 0 ? (
                  <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-400">No labour records logged yet.</td></tr>
                ) : labour.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-bold text-slate-800">{l.workerName}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{l.activityTitle}</div>
                      <div className="text-[11px] text-slate-500">{l.farmName}</div>
                    </td>
                    <td className="px-5 py-3.5">{l.workDate}</td>
                    <td className="px-5 py-3.5 font-semibold">{l.hoursWorked} hrs</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">
                      ₹{(l.totalWage || 0).toLocaleString()}
                      <span className="text-[10px] font-normal text-slate-400"> (₹{l.wageRatePerHour}/hr)</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => deleteLabour(l.id)} className="rounded p-1 text-slate-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Equipment Modal */}
      {showEqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Register Farm Equipment</h3>
            <form onSubmit={handleCreateEquipment} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm *</label>
                <select required value={eqForm.farmId} onChange={(e) => setEqForm({ ...eqForm, farmId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Farm --</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Equipment Name *</label>
                <input type="text" required value={eqForm.equipmentName} onChange={(e) => setEqForm({ ...eqForm, equipmentName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Type</label>
                  <input type="text" value={eqForm.equipmentType} onChange={(e) => setEqForm({ ...eqForm, equipmentType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Model Number</label>
                  <input type="text" value={eqForm.modelNumber} onChange={(e) => setEqForm({ ...eqForm, modelNumber: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Condition</label>
                  <select value={eqForm.conditionState} onChange={(e) => setEqForm({ ...eqForm, conditionState: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                    <option value="EXCELLENT">EXCELLENT</option>
                    <option value="GOOD">GOOD</option>
                    <option value="FAIR">FAIR</option>
                    <option value="NEEDS_REPAIR">NEEDS REPAIR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Purchase Date</label>
                  <input type="date" value={eqForm.purchaseDate} onChange={(e) => setEqForm({ ...eqForm, purchaseDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Notes</label>
                <textarea rows="2" value={eqForm.notes} onChange={(e) => setEqForm({ ...eqForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowEqModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Equipment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Labour Modal */}
      {showLabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Log Worker Labour Hours</h3>
            <form onSubmit={handleCreateLabour} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm Worker *</label>
                <select required value={labForm.workerId} onChange={(e) => setLabForm({ ...labForm, workerId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Worker --</option>
                  {workers.map((w) => <option key={w.id} value={w.id}>{w.fullName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Activity *</label>
                <select required value={labForm.activityId} onChange={(e) => setLabForm({ ...labForm, activityId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Activity --</option>
                  {activities.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.farmName})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Date *</label>
                  <input type="date" required value={labForm.workDate} onChange={(e) => setLabForm({ ...labForm, workDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Hours *</label>
                  <input type="number" step="0.5" min="0.5" required value={labForm.hoursWorked} onChange={(e) => setLabForm({ ...labForm, hoursWorked: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Rate (₹/hr)</label>
                  <input type="number" min="1" required value={labForm.wageRatePerHour} onChange={(e) => setLabForm({ ...labForm, wageRatePerHour: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Notes</label>
                <textarea rows="2" value={labForm.notes} onChange={(e) => setLabForm({ ...labForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowLabModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
