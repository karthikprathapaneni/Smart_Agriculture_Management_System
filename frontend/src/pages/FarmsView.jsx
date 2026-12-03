import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Grid, Pencil, Search } from 'lucide-react';
import api from '../services/api';

export default function FarmsView() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const [showFarmModal, setShowFarmModal] = useState(false);
  const [editingFarmId, setEditingFarmId] = useState(null);
  const [farmForm, setFarmForm] = useState({
    name: '',
    location: '',
    totalAreaHectares: '',
    farmType: 'Precision Multi-Crop Farm',
    description: '',
    establishedDate: '',
  });

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [fieldForm, setFieldForm] = useState({
    fieldName: '',
    areaHectares: '',
    soilType: 'Alluvial Loam',
    irrigationType: 'Drip Irrigation',
    gpsLatitude: '',
    gpsLongitude: '',
  });

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    setError('');
    try {
      const res = await api.get('/farms');
      if (res.data.success) {
        setFarms(res.data.data);
        if (res.data.data.length > 0) {
          const target = selectedFarm
            ? res.data.data.find((f) => f.id === selectedFarm.id) || res.data.data[0]
            : res.data.data[0];
          selectFarm(target);
        } else {
          setSelectedFarm(null);
          setFields([]);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load farms');
    } finally {
      setLoading(false);
    }
  };

  const selectFarm = async (farm) => {
    setSelectedFarm(farm);
    try {
      const res = await api.get(`/fields/farm/${farm.id}`);
      if (res.data.success) setFields(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const openNewFarmModal = () => {
    setEditingFarmId(null);
    setFarmForm({ name: '', location: '', totalAreaHectares: '', farmType: 'Precision Multi-Crop Farm', description: '', establishedDate: '' });
    setShowFarmModal(true);
  };

  const openEditFarmModal = (farm, e) => {
    e.stopPropagation();
    setEditingFarmId(farm.id);
    setFarmForm({
      name: farm.name || '',
      location: farm.location || '',
      totalAreaHectares: farm.totalAreaHectares || '',
      farmType: farm.farmType || '',
      description: farm.description || '',
      establishedDate: farm.establishedDate || '',
    });
    setShowFarmModal(true);
  };

  const handleSaveFarm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...farmForm,
        totalAreaHectares: Number(farmForm.totalAreaHectares),
        establishedDate: farmForm.establishedDate || null,
      };
      if (editingFarmId) {
        await api.put(`/farms/${editingFarmId}`, payload);
      } else {
        await api.post('/farms', payload);
      }
      setShowFarmModal(false);
      await loadFarms();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving farm');
    }
  };

  const handleDeleteFarm = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this farm? Farms with active fields/activities cannot be deleted until child records are removed.')) return;
    try {
      await api.delete(`/farms/${id}`);
      setSelectedFarm(null);
      await loadFarms();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting farm');
    }
  };

  const openNewFieldModal = () => {
    setEditingFieldId(null);
    setFieldForm({ fieldName: '', areaHectares: '', soilType: 'Alluvial Loam', irrigationType: 'Drip Irrigation', gpsLatitude: '', gpsLongitude: '' });
    setShowFieldModal(true);
  };

  const openEditFieldModal = (fld) => {
    setEditingFieldId(fld.id);
    setFieldForm({
      fieldName: fld.fieldName || '',
      areaHectares: fld.areaHectares || '',
      soilType: fld.soilType || '',
      irrigationType: fld.irrigationType || '',
      gpsLatitude: fld.gpsLatitude ?? '',
      gpsLongitude: fld.gpsLongitude ?? '',
    });
    setShowFieldModal(true);
  };

  const handleSaveField = async (e) => {
    e.preventDefault();
    if (!selectedFarm) return;
    try {
      const payload = {
        farmId: selectedFarm.id,
        fieldName: fieldForm.fieldName,
        areaHectares: Number(fieldForm.areaHectares),
        soilType: fieldForm.soilType,
        irrigationType: fieldForm.irrigationType,
        gpsLatitude: fieldForm.gpsLatitude !== '' ? Number(fieldForm.gpsLatitude) : null,
        gpsLongitude: fieldForm.gpsLongitude !== '' ? Number(fieldForm.gpsLongitude) : null,
      };
      if (editingFieldId) {
        await api.put(`/fields/${editingFieldId}`, payload);
      } else {
        await api.post('/fields', payload);
      }
      setShowFieldModal(false);
      selectFarm(selectedFarm);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving field');
    }
  };

  const handleDeleteField = async (id) => {
    if (!window.confirm('Delete this field parcel?')) return;
    try {
      await api.delete(`/fields/${id}`);
      selectFarm(selectedFarm);
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting field');
    }
  };

  const filteredFarms = farms.filter((f) =>
    f.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Farm & Field Parcels</h1>
          <p className="text-sm text-slate-500">Create, edit, and partition agricultural estates into soil-mapped fields.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search farms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <button
            onClick={openNewFarmModal}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> New Farm
          </button>
          {selectedFarm && (
            <button
              onClick={openNewFieldModal}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Plus className="h-4 w-4" /> Add Field
            </button>
          )}
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}

      {loading ? (
        <div className="text-sm text-slate-500">Loading estate information...</div>
      ) : filteredFarms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500 text-sm">No matching farms found. Click "New Farm" to register an estate.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Farm List */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Farms ({filteredFarms.length})</h2>
            {filteredFarms.map((f) => {
              const active = selectedFarm?.id === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => selectFarm(f)}
                  className={`cursor-pointer rounded-xl border p-4 transition shadow-sm ${
                    active ? 'border-emerald-600 bg-emerald-50/60' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-800 text-sm truncate">{f.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <MapPin className="h-3 w-3 shrink-0 text-emerald-600" />
                        <span className="truncate">{f.location || 'Location not specified'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={(e) => openEditFarmModal(f, e)} title="Edit Farm" className="rounded p-1 text-slate-400 hover:text-emerald-700">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={(e) => handleDeleteFarm(f.id, e)} title="Delete Farm" className="rounded p-1 text-slate-400 hover:text-red-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-600">
                    <span className="truncate">{f.farmType}</span>
                    <span className="font-semibold text-emerald-700 shrink-0">{f.totalAreaHectares} ha</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fields in Selected Farm */}
          <div className="lg:col-span-2 space-y-4">
            {selectedFarm && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-800">{selectedFarm.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedFarm.description || 'No description provided.'}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Owner: {selectedFarm.ownerName}
                  </span>
                </div>
              </div>
            )}

            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Field Parcels ({fields.length})
            </h2>

            {fields.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center bg-white">
                <p className="text-sm text-slate-500">No fields partitioned for this farm yet.</p>
                <button onClick={openNewFieldModal} className="mt-3 text-xs font-semibold text-emerald-700 hover:underline">
                  + Add First Field Parcel
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.map((fld) => (
                  <div key={fld.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="rounded-lg bg-emerald-100 p-2 text-emerald-800">
                          <Grid className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{fld.fieldName}</h4>
                          <span className="text-[11px] text-emerald-700 font-semibold">{fld.areaHectares} hectares</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEditFieldModal(fld)} title="Edit Field" className="rounded p-1 text-slate-400 hover:text-emerald-700">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDeleteField(fld.id)} title="Delete Field" className="rounded p-1 text-slate-400 hover:text-red-600">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-2.5 text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Soil Type</span>
                        <span className="font-medium">{fld.soilType || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Irrigation</span>
                        <span className="font-medium">{fld.irrigationType || 'N/A'}</span>
                      </div>
                    </div>
                    {(fld.gpsLatitude != null && fld.gpsLongitude != null) && (
                      <div className="mt-2 text-[10px] font-mono text-slate-400">
                        GPS: {fld.gpsLatitude}, {fld.gpsLongitude}
                      </div>
                    )}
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
            <h3 className="text-lg font-bold text-slate-800">{editingFarmId ? 'Edit Farm Profile' : 'New Farm Profile'}</h3>
            <form onSubmit={handleSaveFarm} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm Name *</label>
                <input type="text" required value={farmForm.name} onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Location</label>
                <input type="text" value={farmForm.location} onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Total Area (ha) *</label>
                  <input type="number" step="0.1" min="0.1" required value={farmForm.totalAreaHectares} onChange={(e) => setFarmForm({ ...farmForm, totalAreaHectares: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Established Date</label>
                  <input type="date" value={farmForm.establishedDate} onChange={(e) => setFarmForm({ ...farmForm, establishedDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Farm Type</label>
                <input type="text" value={farmForm.farmType} onChange={(e) => setFarmForm({ ...farmForm, farmType: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Description</label>
                <textarea rows="2" value={farmForm.description} onChange={(e) => setFarmForm({ ...farmForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowFarmModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800">
                  {editingFarmId ? 'Update Farm' : 'Create Farm'}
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
            <h3 className="text-lg font-bold text-slate-800">{editingFieldId ? 'Edit Field Parcel' : `Add Field to ${selectedFarm?.name}`}</h3>
            <form onSubmit={handleSaveField} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Field / Parcel Name *</label>
                <input type="text" required placeholder="e.g. Block C - North Field" value={fieldForm.fieldName} onChange={(e) => setFieldForm({ ...fieldForm, fieldName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Area (hectares) *</label>
                <input type="number" step="0.1" min="0.1" required value={fieldForm.areaHectares} onChange={(e) => setFieldForm({ ...fieldForm, areaHectares: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Soil Type</label>
                  <input type="text" value={fieldForm.soilType} onChange={(e) => setFieldForm({ ...fieldForm, soilType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Irrigation Type</label>
                  <input type="text" value={fieldForm.irrigationType} onChange={(e) => setFieldForm({ ...fieldForm, irrigationType: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">GPS Latitude</label>
                  <input type="number" step="0.0001" value={fieldForm.gpsLatitude} onChange={(e) => setFieldForm({ ...fieldForm, gpsLatitude: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">GPS Longitude</label>
                  <input type="number" step="0.0001" value={fieldForm.gpsLongitude} onChange={(e) => setFieldForm({ ...fieldForm, gpsLongitude: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-emerald-600 focus:outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowFieldModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800">
                  {editingFieldId ? 'Update Field' : 'Save Field'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
