import React, { useState, useEffect } from 'react';
import { Sprout, ArrowRight, Plus } from 'lucide-react';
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
  const [allocations, setAllocations] = useState([]);
  const [fields, setFields] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllocateModal, setShowAllocateModal] = useState(false);

  const [formData, setFormData] = useState({
    fieldId: '',
    cropId: '',
    allocatedDate: new Date().toISOString().split('T')[0],
    sowingDate: new Date().toISOString().split('T')[0],
    season: 'Rabi Season',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [allocRes, cropsRes, farmsRes] = await Promise.all([
        api.get('/allocations'),
        api.get('/crops'),
        api.get('/farms')
      ]);

      if (allocRes.data.success) setAllocations(allocRes.data.data);
      if (cropsRes.data.success) setCrops(cropsRes.data.data);

      if (farmsRes.data.success && farmsRes.data.data.length > 0) {
        // Fetch fields for available farms
        const allFields = [];
        for (const farm of farmsRes.data.data) {
          const fRes = await api.get(`/fields/farm/${farm.id}`);
          if (fRes.data.success) {
            allFields.push(...fRes.data.data);
          }
        }
        setFields(allFields);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStage = async (allocationId, currentStage) => {
    const currentIndex = STAGES.indexOf(currentStage);
    if (currentIndex >= STAGES.length - 1) {
      alert('Crop has already reached the final harvesting stage!');
      return;
    }
    const nextStage = STAGES[currentIndex + 1];
    try {
      await api.patch(`/allocations/${allocationId}/stage`, {
        stage: nextStage,
        startDate: new Date().toISOString().split('T')[0],
        observations: `Advanced to ${nextStage}`
      });
      const res = await api.get('/allocations');
      if (res.data.success) setAllocations(res.data.data);
    } catch (err) {
      alert('Error updating stage: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateAllocation = async (e) => {
    e.preventDefault();
    if (!formData.fieldId || !formData.cropId) {
      alert('Please select both a field and a crop');
      return;
    }
    try {
      await api.post('/allocations', formData);
      setShowAllocateModal(false);
      setFormData({
        fieldId: '',
        cropId: '',
        allocatedDate: new Date().toISOString().split('T')[0],
        sowingDate: new Date().toISOString().split('T')[0],
        season: 'Rabi Season',
        notes: ''
      });
      const res = await api.get('/allocations');
      if (res.data.success) setAllocations(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Error allocating crop');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Crop Lifecycle Management</h1>
          <p className="text-sm text-slate-500">Track 8 agricultural lifecycle growth stages from Land Preparation to Harvest.</p>
        </div>
        <button
          onClick={() => setShowAllocateModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Allocate Crop to Field
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading crop allocations...</div>
      ) : allocations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500 text-sm">No active crop allocations. Click "Allocate Crop to Field" to sow a crop.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {allocations.map((a) => {
            const currentIdx = STAGES.indexOf(a.currentStage);
            return (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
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
                      Field: <span className="font-medium text-slate-700">{a.fieldName}</span> • Farm: <span className="font-medium text-slate-700">{a.farmName}</span>
                    </p>
                    {a.notes && <p className="text-xs text-slate-600 mt-1 italic">{a.notes}</p>}
                  </div>

                  {a.status !== 'COMPLETED' && (
                    <button
                      onClick={() => handleAdvanceStage(a.id, a.currentStage)}
                      className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-emerald-800"
                    >
                      <span>Advance Stage</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Lifecycle Progress Bar */}
                <div className="mt-6">
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-center">
                    {STAGES.map((s, idx) => {
                      const isPassed = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div key={s} className="flex flex-col items-center">
                          <div 
                            className={`h-2.5 w-full rounded-full transition-colors ${
                              isCurrent 
                                ? 'bg-emerald-600 shadow-sm' 
                                : isPassed 
                                  ? 'bg-emerald-300' 
                                  : 'bg-slate-100'
                            }`} 
                          />
                          <span className={`mt-2 text-[10px] font-medium leading-tight ${
                            isCurrent ? 'font-bold text-emerald-800' : isPassed ? 'text-slate-600' : 'text-slate-400'
                          }`}>
                            {s.replace('_', ' ')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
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
                <select
                  required
                  value={formData.fieldId}
                  onChange={(e) => setFormData({ ...formData, fieldId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">-- Choose Field --</option>
                  {fields.map((fld) => (
                    <option key={fld.id} value={fld.id}>
                      {fld.fieldName} ({fld.areaHectares} ha) - {fld.farmName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Select Crop Variety *</label>
                <select
                  required
                  value={formData.cropId}
                  onChange={(e) => setFormData({ ...formData, cropId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">-- Choose Crop --</option>
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.cropName} ({c.variety}) - {c.category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Allocation Date</label>
                  <input
                    type="date"
                    required
                    value={formData.allocatedDate}
                    onChange={(e) => setFormData({ ...formData, allocatedDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Season</label>
                  <input
                    type="text"
                    value={formData.season}
                    onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Cultivation Notes</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAllocateModal(false)}
                  className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800"
                >
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
