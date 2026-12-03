import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, Plus, Download, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function HarvestReportsView() {
  const [subTab, setSubTab] = useState('harvests');
  const [harvests, setHarvests] = useState([]);
  const [resources, setResources] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [showHarvestModal, setShowHarvestModal] = useState(false);
  const [harvestForm, setHarvestForm] = useState({
    allocationId: '',
    harvestDate: new Date().toISOString().split('T')[0],
    quantityKg: '',
    qualityGrade: 'GRADE_A',
    storageLocation: '',
    marketPricePerKg: '',
    notes: '',
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [hRes, rRes, aRes] = await Promise.all([
        api.get('/harvests'),
        api.get('/resources'),
        api.get('/allocations'),
      ]);
      if (hRes.data.success) setHarvests(hRes.data.data);
      if (rRes.data.success) setResources(rRes.data.data);
      if (aRes.data.success) setAllocations(aRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHarvest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/harvests', {
        ...harvestForm,
        allocationId: Number(harvestForm.allocationId),
        quantityKg: Number(harvestForm.quantityKg),
        marketPricePerKg: harvestForm.marketPricePerKg ? Number(harvestForm.marketPricePerKg) : null,
      });
      setShowHarvestModal(false);
      setHarvestForm({ allocationId: '', harvestDate: new Date().toISOString().split('T')[0], quantityKg: '', qualityGrade: 'GRADE_A', storageLocation: '', marketPricePerKg: '', notes: '' });
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording harvest');
    }
  };

  const handleDeleteHarvest = async (id) => {
    if (!window.confirm('Delete this harvest record?')) return;
    try {
      await api.delete(`/harvests/${id}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting harvest');
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource usage entry?')) return;
    try {
      await api.delete(`/resources/${id}`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting resource');
    }
  };

  const filteredHarvests = harvests.filter((h) => {
    if (fromDate && h.harvestDate < fromDate) return false;
    if (toDate && h.harvestDate > toDate) return false;
    return true;
  });

  const exportCsv = () => {
    const rows = subTab === 'harvests'
      ? [
          ['Date', 'Crop', 'Variety', 'Farm', 'Field', 'Quantity (kg)', 'Grade', 'Value', 'Storage'],
          ...filteredHarvests.map((h) => [
            h.harvestDate, h.cropName, h.cropVariety || '', h.farmName, h.fieldName,
            h.quantityKg, h.qualityGrade, h.totalValue || 0, h.storageLocation || ''
          ])
        ]
      : [
          ['Resource Type', 'Activity', 'Farm', 'Quantity', 'Unit', 'Cost/Unit', 'Total Cost'],
          ...resources.map((r) => [
            r.resourceType, r.activityTitle, r.farmName, r.quantity, r.unit, r.costPerUnit || 0, r.totalCost || 0
          ])
        ];
    const csv = rows.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smartagri_${subTab}_report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalHarvestKg = filteredHarvests.reduce((s, h) => s + (h.quantityKg || 0), 0);
  const totalHarvestVal = filteredHarvests.reduce((s, h) => s + (h.totalValue || 0), 0);
  const totalResourceCost = resources.reduce((s, r) => s + (r.totalCost || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Harvest Records & Resource Reports</h1>
          <p className="text-sm text-slate-500">Analyze production output, filter by date range, monitor input costs, and export CSV reports.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-200/70 p-1">
            <button
              onClick={() => setSubTab('harvests')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'harvests' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <TrendingUp className="h-3.5 w-3.5" /> Harvests ({filteredHarvests.length})
            </button>
            <button
              onClick={() => setSubTab('resources')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${subTab === 'resources' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Package className="h-3.5 w-3.5" /> Resources ({resources.length})
            </button>
          </div>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          {subTab === 'harvests' && (
            <button
              onClick={() => {
                setHarvestForm({ ...harvestForm, allocationId: allocations[0]?.id || '' });
                setShowHarvestModal(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" /> Record Harvest
            </button>
          )}
        </div>
      </div>

      {subTab === 'harvests' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="font-semibold text-slate-600">Date Filter:</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5" />
            <span className="text-slate-400">to</span>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5" />
            {(fromDate || toDate) && (
              <button onClick={() => { setFromDate(''); setToDate(''); }} className="text-emerald-700 font-semibold hover:underline">Clear</button>
            )}
          </div>
          <div className="flex items-center gap-6 text-xs">
            <div><span className="text-slate-400">Total Yield:</span> <strong className="text-emerald-700">{totalHarvestKg.toLocaleString()} kg</strong></div>
            <div><span className="text-slate-400">Est. Revenue:</span> <strong className="text-slate-800">₹{totalHarvestVal.toLocaleString()}</strong></div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading reports...</div>
      ) : subTab === 'harvests' ? (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Crop & Location</th>
                <th className="px-5 py-3">Quantity</th>
                <th className="px-5 py-3">Grade</th>
                <th className="px-5 py-3">Est. Value</th>
                <th className="px-5 py-3">Storage</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredHarvests.length === 0 ? (
                <tr><td colSpan="7" className="px-5 py-8 text-center text-slate-400">No harvest records found.</td></tr>
              ) : filteredHarvests.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-medium">{h.harvestDate}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-800">{h.cropName} ({h.cropVariety})</div>
                    <div className="text-[11px] text-slate-500">{h.farmName} • {h.fieldName}</div>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-emerald-700">{h.quantityKg?.toLocaleString()} kg</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">{h.qualityGrade}</span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold">₹{(h.totalValue || 0).toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-slate-500">{h.storageLocation || '—'}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleDeleteHarvest(h.id)} className="rounded p-1 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">Total Logged Resource Cost:</span>
            <span className="text-lg font-bold text-emerald-700">₹{totalResourceCost.toLocaleString()}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-5 py-3">Resource</th>
                  <th className="px-5 py-3">Activity & Farm</th>
                  <th className="px-5 py-3">Quantity</th>
                  <th className="px-5 py-3">Total Cost</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {resources.length === 0 ? (
                  <tr><td colSpan="5" className="px-5 py-8 text-center text-slate-400">No resource usage entries yet. Log usage from Farm Operations.</td></tr>
                ) : resources.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5"><span className="rounded bg-slate-100 px-2 py-0.5 font-bold">{r.resourceType}</span></td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{r.activityTitle}</div>
                      <div className="text-[11px] text-slate-500">{r.farmName}</div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold">{r.quantity?.toLocaleString()} {r.unit}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-800">₹{(r.totalCost || 0).toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => handleDeleteResource(r.id)} className="rounded p-1 text-slate-400 hover:text-red-600">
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

      {/* Harvest Modal */}
      {showHarvestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Record Crop Harvest</h3>
            <form onSubmit={handleCreateHarvest} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Crop Allocation *</label>
                <select required value={harvestForm.allocationId} onChange={(e) => setHarvestForm({ ...harvestForm, allocationId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                  <option value="">-- Choose Crop Allocation --</option>
                  {allocations.map((a) => <option key={a.id} value={a.id}>{a.cropName} — {a.fieldName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Harvest Date *</label>
                  <input type="date" required value={harvestForm.harvestDate} onChange={(e) => setHarvestForm({ ...harvestForm, harvestDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Quantity (kg) *</label>
                  <input type="number" step="0.1" min="1" required value={harvestForm.quantityKg} onChange={(e) => setHarvestForm({ ...harvestForm, quantityKg: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Quality Grade</label>
                  <select value={harvestForm.qualityGrade} onChange={(e) => setHarvestForm({ ...harvestForm, qualityGrade: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm">
                    <option value="GRADE_A">GRADE A</option>
                    <option value="GRADE_B">GRADE B</option>
                    <option value="GRADE_C">GRADE C</option>
                    <option value="POOR">POOR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Price / kg (₹)</label>
                  <input type="number" step="0.1" min="0" value={harvestForm.marketPricePerKg} onChange={(e) => setHarvestForm({ ...harvestForm, marketPricePerKg: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Storage Location</label>
                <input type="text" placeholder="e.g. Silo Bay #2" value={harvestForm.storageLocation} onChange={(e) => setHarvestForm({ ...harvestForm, storageLocation: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Notes</label>
                <textarea rows="2" value={harvestForm.notes} onChange={(e) => setHarvestForm({ ...harvestForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowHarvestModal(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Save Harvest</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
