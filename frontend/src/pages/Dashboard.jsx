import React, { useState, useEffect } from 'react';
import { 
  Tractor, Sprout, Calendar, Droplets, TrendingUp, AlertTriangle, 
  CheckCircle2, Clock, BarChart3, PieChart as PieIcon, 
  RefreshCw, Layers, Users, ClipboardList
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const STAGE_COLORS = {
  LAND_PREPARATION: '#a3e635',
  SOWING: '#4ade80',
  GERMINATION: '#22c55e',
  VEGETATIVE_GROWTH: '#16a34a',
  FLOWERING: '#15803d',
  FRUITING: '#166534',
  MATURITY: '#854d0e',
  HARVESTING: '#eab308'
};

const RESOURCE_PALETTE = ['#0284c7', '#16a34a', '#eab308', '#f97316', '#8b5cf6', '#64748b'];

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setIsRefreshing(true);
    setError('');
    try {
      const res = await api.get('/dashboard/metrics');
      if (res.data.success) {
        setMetrics(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-80 flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
        <p className="text-sm font-medium text-slate-500">Loading real-time database metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        {error}
        <button onClick={fetchMetrics} className="ml-4 rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white">
          Retry
        </button>
      </div>
    );
  }

  const lifecycleData = metrics?.cropLifecycleDistribution
    ? Object.entries(metrics.cropLifecycleDistribution).map(([name, value]) => ({
        name: name.replace('_', ' '),
        value,
        color: STAGE_COLORS[name] || '#16a34a',
      }))
    : [];

  const taskStatusData = metrics?.taskStatusDistribution
    ? Object.entries(metrics.taskStatusDistribution).map(([name, value]) => ({
        name: name.replace('_', ' '),
        value,
      }))
    : [];

  const resourceData = metrics?.resourceConsumption
    ? Object.entries(metrics.resourceConsumption).map(([name, value]) => ({ name, value }))
    : [];

  const recentActivities = metrics?.recentActivities || [];
  const upcomingIrrigations = metrics?.upcomingIrrigationList || [];
  const recentHarvests = metrics?.recentHarvests || [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 border border-emerald-400/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Live Database Telemetry
              </span>
              <span className="text-xs text-emerald-200/80 font-medium">{user?.role?.replace('_', ' ')} View</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Welcome back, {user?.fullName}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90 max-w-2xl">
              {user?.role === 'ADMIN'
                ? 'System-wide monitoring across all registered farmers, estates, crop lifecycles, and field operations.'
                : 'Monitor farm parcels, crop phenological stages, irrigation windows, task assignments, and harvest output.'}
            </p>
          </div>
          <button
            onClick={fetchMetrics}
            disabled={isRefreshing}
            className="flex items-center gap-2 self-start rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white border border-white/20 hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Metrics'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid (All from real DB!) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <button
          onClick={() => onNavigate?.('farms')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Farms</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Tractor className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">{metrics?.totalFarms ?? 0}</div>
          <div className="mt-1 text-[11px] text-emerald-700 font-medium">
            {(metrics?.totalAreaHectares ?? 0).toFixed(1)} ha total area
          </div>
        </button>

        <button
          onClick={() => onNavigate?.('farms')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Fields</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700"><Layers className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">{metrics?.totalFields ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">Registered land parcels</div>
        </button>

        <button
          onClick={() => onNavigate?.('crops')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Active Crops</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Sprout className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">{metrics?.activeCrops ?? 0}</div>
          <div className="mt-1 text-[11px] text-emerald-700 font-medium">Active allocations</div>
        </button>

        <button
          onClick={() => onNavigate?.('activities')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Activities & Tasks</span>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-700"><ClipboardList className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">{metrics?.ongoingActivities ?? 0}</div>
          <div className="mt-1 text-[11px] text-amber-700 font-medium">
            {metrics?.pendingTasks ?? 0} pending tasks {metrics?.overdueActivities > 0 ? `• ${metrics.overdueActivities} overdue` : ''}
          </div>
        </button>

        <button
          onClick={() => onNavigate?.('schedules')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Irrigation Due</span>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-700"><Droplets className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">{metrics?.upcomingIrrigations ?? 0}</div>
          <div className="mt-1 text-[11px] text-sky-700 font-medium">Pending schedules</div>
        </button>

        <button
          onClick={() => onNavigate?.('harvests')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-purple-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Harvest</span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-700"><TrendingUp className="h-4 w-4" /></div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-800">
            {((metrics?.totalHarvestKg ?? 0) / 1000).toFixed(1)}
            <span className="ml-1 text-xs font-medium text-slate-500">tons</span>
          </div>
          <div className="mt-1 text-[11px] text-purple-700 font-medium">
            {(metrics?.totalHarvestKg ?? 0).toLocaleString()} kg recorded
          </div>
        </button>
      </div>

      {/* Admin System Health Row */}
      {user?.role === 'ADMIN' && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white"><Users className="h-5 w-5" /></div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">System User Directory</h3>
              <p className="text-xs text-slate-600">
                Total Registered Users: <strong>{metrics?.totalUsers ?? 0}</strong> • Active Accounts: <strong>{metrics?.activeUsers ?? 0}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate?.('admin-users')}
            className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Manage System Users
          </button>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Crop Lifecycle Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-700" />
              Crop Lifecycle Stage Distribution
            </h2>
            <p className="text-xs text-slate-400">Active crop allocations per growth stage</p>
          </div>
          <div className="mt-4 h-64">
            {lifecycleData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No active crop allocations found.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lifecycleData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="Allocations" radius={[6, 6, 0, 0]}>
                    {lifecycleData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Task Status Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-600" />
              Task Status Breakdown
            </h2>
            <p className="text-xs text-slate-400">Worker task assignments</p>
          </div>
          <div className="mt-4 h-64">
            {taskStatusData.every((d) => d.value === 0) ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No task assignments yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskStatusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} fontSize={11} />
                  <YAxis type="category" dataKey="name" fontSize={10} width={85} />
                  <Tooltip />
                  <Bar dataKey="value" name="Tasks" fill="#d97706" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Resource Consumption */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-sky-600" />
              Resource Usage Summary
            </h2>
            <p className="text-xs text-slate-400">Aggregated from logged activity resources</p>
          </div>
          <div className="mt-4 h-64">
            {resourceData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No resource usage logged yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={resourceData} cx="50%" cy="45%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {resourceData.map((entry, idx) => (
                      <Cell key={idx} fill={RESOURCE_PALETTE[idx % RESOURCE_PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Data Lists: Recent Activities + Upcoming Irrigations + Recent Harvests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Farm Activities */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Recent Farm Activities</h3>
            <button onClick={() => onNavigate?.('activities')} className="text-xs font-semibold text-emerald-700 hover:underline">
              View All
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No farm activities recorded.</p>
            ) : (
              recentActivities.map((act) => (
                <div key={act.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800">{act.title}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      act.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800'
                      : act.status === 'OVERDUE' ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{act.status}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {act.farmName} {act.fieldName ? `• ${act.fieldName}` : ''} • {act.scheduledDate}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Irrigation Schedules */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Upcoming Irrigations</h3>
            <button onClick={() => onNavigate?.('schedules')} className="text-xs font-semibold text-emerald-700 hover:underline">
              Manage
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {upcomingIrrigations.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No pending irrigation schedules.</p>
            ) : (
              upcomingIrrigations.map((irr) => (
                <div key={irr.id} className="rounded-xl border border-sky-100 bg-sky-50/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{irr.cropName} — {irr.fieldName}</span>
                    <span className="text-[11px] font-semibold text-sky-700">{irr.scheduledDate}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {irr.waterVolumeLitres?.toLocaleString()} L • {irr.durationMinutes} mins • {irr.irrigationMethod}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Harvest Records */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Recent Harvest Output</h3>
            <button onClick={() => onNavigate?.('harvests')} className="text-xs font-semibold text-emerald-700 hover:underline">
              Reports
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {recentHarvests.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No harvests recorded yet.</p>
            ) : (
              recentHarvests.map((hr) => (
                <div key={hr.id} className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{hr.cropName} ({hr.qualityGrade})</span>
                    <span className="text-xs font-bold text-emerald-700">{hr.quantityKg?.toLocaleString()} kg</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {hr.farmName} • {hr.harvestDate} • {hr.storageLocation}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
