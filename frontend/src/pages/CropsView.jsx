import React, { useState, useEffect } from 'react';
import { Sprout, ArrowRight, Plus, History, CheckCircle2, Trash2, BookOpen } from 'lucide-react';
import api from '../services/api';

const STAGES = [
  'LAND_PREPARATION',
  'SOWING',
  'GERMINATION',
  'VEGETATIVE_GROWTH',
  'FLOWERING',
  'FRUITING',
  'MATURITY',
  'HARVESTING'
];

export default function CropsView() {
  const [subTab, setSubTab] = useState('allocations');
  const [allocations, setAllocations] = useState([]);
  const [fields, setFields] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [allocForm, setAllocForm] = useState({
    fieldId: '',
    cropId: '',
    allocatedDate: new Date().toISOString().split('T')[0],
    sowingDate: new Date().toISOString().split('T')[0],
    season: 'Rabi Season',
    notes: ''
  });

  const [showStageModal, setShowStageModal] = useState(false);
  const [stageTarget, setStageTarget] = useState(null);
  const [stageForm, setStageForm] = useState({
    stage: 'SOWING',
    startDate: new Date().toISOString().split('T')[0],
    observations: ''
  });

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyTitle, setHistoryTitle] = useState('');

  const [showCropModal, setShowCropModal] = useState(false);
  const [cropForm, setCropForm] = useState({
    cropName: '',
    variety: '',
    category: 'Cereal',
    typicalGrowthDurationDays: 100,
    description: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [allocRes, cropsRes, fieldsRes] = await Promise.all([
        api.get('/allocations'),
        api.get('/crops'),
        api.get('/fields')
      ]);
      if (allocRes.data.success) setAllocations(allocRes.data.data);
      if (cropsRes.data.success) setCrops(cropsRes.data.data);
      if (fieldsRes.data.success) setFields(fieldsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAdvanceStage = (alloc) => {
    const currentIndex = STAGES.indexOf(alloc.currentStage);
    const nextStage = currentIndex < STAGES.length - 1 ? STAGES[currentIndex + 1] : STAGES[currentIndex];
    setStageTarget(alloc);
    setStageForm({
      stage: nextStage,
      startDate: new Date().toISOString().split('T')[0],
      observations: ''
    });
    setShowStageModal(true);
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/allocations/${stageTarget.id}/stage`, stageForm);
      setShowStageModal(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stage');
    }
  };

  const openHistory = async (alloc) => {
    try {
      const res = await api.get(`/allocations/${alloc.id}/lifecycle`);
      if (res.data.success) {
        setHistoryRecords(res.data.data);
        setHistoryTitle(`${alloc.cropName} — ${alloc.fieldName}`);
        setShowHistoryModal(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load lifecycle history');
    }
  };

  const handleCreateAllocation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/allocations', allocForm);
      setShowAllocateModal(false);
      setAllocForm({
        fieldId: '',
        cropId: '',
        allocatedDate: new Date().toISOString().split('T')[0],
        sowingDate: new Date().toISOString().split('T')[0],
        season: 'Rabi Season',
        notes: ''
      });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error allocating crop');
    }
  };

  const handleDeleteAllocation = async (id) => {
    if (!window.confirm('Delete this crop allocation and its lifecycle records?')) return;
    try {
      await api.delete(`/allocations/${id}`);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete allocation (it may have harvest or schedule records).');
    }
  };

  const handleCreateCrop = async (e) => {
    e.preventDefault();
    try {
      await api.post('/crops', {
        ...cropForm,
        typicalGrowthDurationDays: Number(cropForm.typicalGrowthDurationDays)
      });
      setShowCropModal(false);
      setCropForm({ cropName: '', variety: '', category: 'Cereal', typicalGrowthDurationDays: 100, description: '' });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error registering crop');
    }
  };

  const handleDeleteCrop = async (id) => {
    if (!window.confirm('Delete this crop variety from catalog?')) return;
    try {
      await api.delete(`/crops/${id}`);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete crop currently allocated to fields.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Crop Lifecycle & Catalog</h1>
          <p className="text-sm text-slate-500">Allocate crops to fields, record stage observations, and manage crop varieties.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-200/70 p-1">
            <button
              onClick={() => setSubTab('allocations')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'allocations' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              Field Allocations ({allocations.length})
            </button>
            <button
              onClick={() => setSubTab('catalog')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'catalog' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              Crop Catalog ({crops.length})
            </button>
          </div>
          {subTab === 'allocations' ? (
            <button
              onClick={() => setShowAllocateModal(true)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" /> Allocate Crop
            </button>
          ) : (
            <button
              onClick={() => setShowCropModal(true)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" /> Register Crop Type
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading crops...</div>
      ) : subTab === 'allocations' ? (
        allocations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
            <p className="text-slate-500 text-sm">No crop allocations yet. Click "Allocate Crop" to begin cultivation.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allocations.map((a) => {
              const currentIdx = STAGES.indexOf(a.currentStage);
              return (
                <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-800 text-base">{a.cropName} ({a.cropVariety || 'Standard'})</span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {a.season || 'Annual'}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          a.status === 'COMPLETED' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {a.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Field: <strong className="text-slate-700">{a.fieldName}</strong> • Farm: <strong className="text-slate-700">{a.farmName}</strong>
                        {a.expectedHarvestDate ? ` • Est. Harvest: ${a.expectedHarvestDate}` : ''}
                      </p>
                      {a.notes && <p className="text-xs text-slate-600 mt-1 italic">{a.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => openHistory(a)}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <History className="h-3.5 w-3.5" /> Stage Log
                      </button>
                      {a.status !== 'COMPLETED' && (
                        <button
                          onClick={() => openAdvanceStage(a)}
                          className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-emerald-800"
                        >
                          <span>Update Stage</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAllocation(a.id)}
                        title="Delete Allocation"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 8-Stage Progress Bar */}
                  <div className="mt-5 grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-center">
                    {STAGES.map((s, idx) => {
                      const isPassed = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div key={s} className="flex flex-col items-center">
                          <div className={`h-2.5 w-full rounded-full ${
                            isCurrent ? 'bg-emerald-600 shadow-sm' : isPassed ? 'bg-emerald-300' : 'bg-slate-100'
                          }`} />
                          <span className={`mt-1.5 text-[10px] leading-tight ${
                            isCurrent ? 'font-bold text-emerald-800' : isPassed ? 'text-slate-600' : 'text-slate-400'
                          }`}>
                            {s.replace('_', ' ')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Crop Catalog View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {crops.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700"><BookOpen className="h-4 w-4" /></div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{c.cropName}</h3>
                    <span className="text-xs text-slate-500">{c.variety}</span>
                  </div>
                </div>
                <button onClick={() => handleDeleteCrop(c.id)} className="rounded p-1 text-slate-400 hover:text-red-600">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs border-t border-slate-100 pt-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{c.category}</span>
                <span className="font-semibold text-emerald-700">{c.typicalGrowthDurationDays} days cycle</span>
              </div>
              {c.description && <p className="mt-2 text-xs text-slate-500">{c.description}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Allocate Modal */}
      {showAllocateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Allocate Crop to Field</h3>
            <form onSubmit={handleCreateAllocation} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Select Field Parcel *</label>
                <select required value={allocForm.fieldId} onChange={(e) => setAllocForm({ ...allocForm, fieldId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none">
                  <option value="">-- Choose Field --</option>
                  {fields.map((fld) => (
                    <option key={fld.id} value={fld.id}>{fld.fieldName} ({fld.areaHectares} ha) — {fld.farmName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Select Crop Variety *</label>
                <select required value={allocForm.cropId} onChange={(e) => setAllocForm({ ...allocForm, cropId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none">
                  <option value="">-- Choose Crop --</option>
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>{c.cropName} ({c.variety}) - {c.category}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Allocation Date *</label>
                  <input type="date" required value={allocForm.allocatedDate} onChange={(e) => setAllocForm({ ...allocForm, allocatedDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Season</label>
                  <input type="text" value={allocForm.season} onChange={(e) => setAllocForm({ ...allocForm, season: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Cultivation Notes</label>
                <textarea rows="2" value={allocForm.notes} onChange={(e) => setAllocForm({ ...allocForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAllocateModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800">Confirm Allocation</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Stage Modal */}
      {showStageModal && stageTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Update Growth Stage</h3>
            <p className="text-xs text-slate-500 mt-1">{stageTarget.cropName} on {stageTarget.fieldName}</p>
            <form onSubmit={handleStageSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Target Stage *</label>
                <select value={stageForm.stage} onChange={(e) => setStageForm({ ...stageForm, stage: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none">
                  {STAGES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Transition Date *</label>
                <input type="date" required value={stageForm.startDate} onChange={(e) => setStageForm({ ...stageForm, startDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Agronomist Observations & Crop Health Notes</label>
                <textarea rows="3" placeholder="e.g. Uniform germination, soil moisture optimal, zero pest pressure..." value={stageForm.observations}
                  onChange={(e) => setStageForm({ ...stageForm, observations: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowStageModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800">Save Stage Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stage History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800">Lifecycle Stage History</h3>
                <p className="text-xs text-slate-500">{historyTitle}</p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">Close</button>
            </div>
            <div className="mt-4 space-y-3">
              {historyRecords.map((rec) => (
                <div key={rec.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800">{rec.stage.replace('_', ' ')}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${rec.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {rec.completed ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Start: {rec.startDate} {rec.actualEndDate ? `• Ended: ${rec.actualEndDate}` : ''}
                  </p>
                  {rec.observations && <p className="mt-1.5 text-xs text-slate-700">{rec.observations}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Register Crop Type Modal */}
      {showCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Register New Crop Variety</h3>
            <form onSubmit={handleCreateCrop} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Crop Name *</label>
                <input type="text" required value={cropForm.cropName} onChange={(e) => setCropForm({ ...cropForm, cropName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Variety</label>
                  <input type="text" value={cropForm.variety} onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Category</label>
                  <select value={cropForm.category} onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none">
                    <option value="Cereal">Cereal</option>
                    <option value="Vegetable">Vegetable</option>
                    <option value="Fruit">Fruit</option>
                    <option value="Horticulture">Horticulture</option>
                    <option value="Pulse/Oilseed">Pulse/Oilseed</option>
                    <option value="Cash Crop">Cash Crop</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Typical Growth Duration (days)</label>
                <input type="number" min="1" required value={cropForm.typicalGrowthDurationDays} onChange={(e) => setCropForm({ ...cropForm, typicalGrowthDurationDays: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Description</label>
                <textarea rows="2" value={cropForm.description} onChange={(e) => setCropForm({ ...cropForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowCropModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800">Save Crop</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
