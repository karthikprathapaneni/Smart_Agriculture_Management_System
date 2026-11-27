import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Grid, Layers } from 'lucide-react';
import api from '../services/api';

export default function FarmsView() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);

  const [farmForm, setFarmForm] = useState({
    name: '',
    location: '',
    totalAreaHectares: '',
    farmType: 'Organic Crop Farm',
    description: '',
  });

  const [fieldForm, setFieldForm] = useState({
    fieldName: '',
    areaHectares: '',
    soilType: 'Loamy Soil',
    irrigationType: 'Drip Irrigation',
  });

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    try {
      const res = await api.get('/farms');
      if (res.data.success) {
        setFarms(res.data.data);
        if (res.data.data.length > 0 && !selectedFarm) {
          selectFarm(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectFarm = async (farm) => {
    setSelectedFarm(farm);
    try {
      const res = await api.get(`/fields/farm/${farm.id}`);
      if (res.data.success) {
        setFields(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/farms', farmForm);
      setShowFarmModal(false);
      setFarmForm({ name: '', location: '', totalAreaHectares: '', farmType: 'Organic Crop Farm', description: '' });
      await loadFarms();
      if (res.data.data) selectFarm(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating farm');
    }
  };

  const handleCreateField = async (e) => {
    e.preventDefault();
    if (!selectedFarm) return;
    try {
      await api.post('/fields', { ...fieldForm, farmId: selectedFarm.id });
      setShowFieldModal(false);
      setFieldForm({ fieldName: '', areaHectares: '', soilType: 'Loamy Soil', irrigationType: 'Drip Irrigation' });
      selectFarm(selectedFarm);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating field');
    }
  };

  const handleDeleteFarm = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this farm and its associated fields?')) return;
    try {
      await api.delete(`/farms/${id}`);
      setSelectedFarm(null);
      setFields([]);
      loadFarms();
    } catch (err) {
      alert('Error deleting farm');
    }
  };

  const handleDeleteField = async (id) => {
    if (!window.confirm('Delete this field?')) return;
    try {
      await api.delete(`/fields/${id}`);
      selectFarm(selectedFarm);
    } catch (err) {
      alert('Error deleting field');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Farm & Field Parcels</h1>
          <p className="text-sm text-slate-500">Register farms and partition land into monitored fields.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFarmModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> New Farm Profile
          </button>
          {selectedFarm && (
            <button
              onClick={() => setShowFieldModal(true)}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Plus className="h-4 w-4" /> Add Field to {selectedFarm.name}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading estate information...</div>
      ) : farms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500 text-sm">No farms registered. Click "New Farm Profile" to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Farm List */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Farms ({farms.length})</h2>
            {farms.map((f) => {
              const active = selectedFarm?.id === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => selectFarm(f)}
                  className={`cursor-pointer rounded-xl border p-4 transition shadow-sm ${
                    active ? 'border-emerald-600 bg-emerald-50/50' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{f.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <MapPin className="h-3 w-3 text-emerald-600" />
                        <span className="truncate">{f.location || 'Location not specified'}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteFarm(f.id, e)}
                      className="rounded p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-600">
                    <span>{f.farmType}</span>
                    <span className="font-semibold text-emerald-700">{f.totalAreaHectares} ha</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fields in Selected Farm */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Registered Fields in {selectedFarm?.name || 'Selected Farm'} ({fields.length})
              </h2>
            </div>

            {fields.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center bg-white">
                <p className="text-sm text-slate-500">No fields partitioned for this farm yet.</p>
                <button
                  onClick={() => setShowFieldModal(true)}
                  className="mt-3 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  + Add First Field Parcel
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.map((fld) => (
                  <div key={fld.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-emerald-100 p-2 text-emerald-800">
                          <Grid className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{fld.fieldName}</h4>
                          <span className="text-[11px] text-slate-400">{fld.areaHectares} hectares</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteField(fld.id)}
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-2 text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Soil Type</span>
                        <span className="font-medium">{fld.soilType || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Irrigation</span>
                        <span className="font-medium">{fld.irrigationType || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Farm Modal */}
      {showFarmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">New Farm Profile</h3>
            <form onSubmit={handleCreateFarm} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm Name *</label>
                <input
                  type="text"
                  required
                  value={farmForm.name}
                  onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Location</label>
                <input
                  type="text"
                  value={farmForm.location}
                  onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Total Area (ha) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={farmForm.totalAreaHectares}
                    onChange={(e) => setFarmForm({ ...farmForm, totalAreaHectares: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Farm Type</label>
                  <input
                    type="text"
                    value={farmForm.farmType}
                    onChange={(e) => setFarmForm({ ...farmForm, farmType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Description</label>
                <textarea
                  rows="2"
                  value={farmForm.description}
                  onChange={(e) => setFarmForm({ ...farmForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowFarmModal(false)}
                  className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800"
                >
                  Create Farm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Field Modal */}
      {showFieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Add Field to {selectedFarm?.name}</h3>
            <form onSubmit={handleCreateField} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Field / Parcel Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Block C - North Field"
                  value={fieldForm.fieldName}
                  onChange={(e) => setFieldForm({ ...fieldForm, fieldName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Area (hectares) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={fieldForm.areaHectares}
                  onChange={(e) => setFieldForm({ ...fieldForm, areaHectares: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Soil Type</label>
                  <input
                    type="text"
                    value={fieldForm.soilType}
                    onChange={(e) => setFieldForm({ ...fieldForm, soilType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Irrigation Type</label>
                  <input
                    type="text"
                    value={fieldForm.irrigationType}
                    onChange={(e) => setFieldForm({ ...fieldForm, irrigationType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowFieldModal(false)}
                  className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800"
                >
                  Save Field
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
