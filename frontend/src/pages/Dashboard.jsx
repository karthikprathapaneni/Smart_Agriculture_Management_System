import React, { useState, useEffect } from 'react';
import { 
  Tractor, Sprout, Calendar, Droplets, TrendingUp, AlertTriangle, 
  CheckCircle2, Clock, ShieldCheck, ArrowUpRight, BarChart3, PieChart as PieIcon, 
  MapPin, RefreshCw, Layers
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area, CartesianGrid
} from 'recharts';
import api from '../services/api';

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

const RESOURCE_PALETTE = ['#0284c7', '#16a34a', '#eab308', '#f97316', '#8b5cf6'];

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setIsRefreshing(true);
    try {
      const res = await api.get('/dashboard/metrics');
      if (res.data.success) {
        setMetrics(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
        <p className="text-sm font-medium text-slate-500">Retrieving operational farm metrics from database...</p>
      </div>
    );
  }

  const lifecycleData = metrics?.cropLifecycleDistribution 
    ? Object.entries(metrics.cropLifecycleDistribution).map(([name, value]) => ({ 
        name: name.replace('_', ' '), 
        value,
        color: STAGE_COLORS[name] || '#16a34a'
      }))
    : [];

  const resourceData = metrics?.resourceConsumption
    ? Object.entries(metrics.resourceConsumption).map(([name, value]) => ({ name, value }))
    : [];

  // Monthly yield trend mock for visual presentation
  const seasonalYieldTrend = [
    { month: 'Jun', yieldTons: 14.2, moisture: 13.5 },
    { month: 'Jul', yieldTons: 18.6, moisture: 14.0 },
    { month: 'Aug', yieldTons: 21.0, moisture: 13.8 },
    { month: 'Sep', yieldTons: 25.4, moisture: 13.2 },
    { month: 'Oct', yieldTons: 32.8, moisture: 12.9 },
    { month: 'Nov', yieldTons: 28.4, moisture: 13.0 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Agtech Status */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-sm border border-emerald-500/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                IoT & Agronomy Monitoring Active
              </span>
              <span className="text-xs text-slate-300 font-mono">Precision Ag Cloud v2.4</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Smart Farm Operations & Crop Lifecycle Center
            </h1>
            <p className="mt-1 text-sm text-emerald-100 max-w-2xl leading-relaxed">
              Consolidated real-time telematics covering vegetative growth indexes, field parcel partitions, drip fertigation schedules, and certified harvest output.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchMetrics}
              disabled={isRefreshing}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm border border-white/20 shadow-sm transition hover:bg-white/20 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Telemetry'}</span>
            </button>
          </div>
        </div>

        {/* Decorative Grid Pattern */}
        <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>
      </div>

      {/* 5 Primary Operational KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Total Managed Farms */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Total Farms</span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <Tractor className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-800">{metrics?.totalFarms || 0}</div>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              103.5 ha Managed
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400" />
            <span>Nashik & Sindhudurg Belts</span>
          </div>
        </div>

        {/* Field Parcels */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Field Parcels</span>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-800">{metrics?.totalFields || 0}</div>
            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              100% Soil Mapped
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Alluvial Loam, Black Cotton, Clay
          </div>
        </div>

        {/* Active In-Ground Crops */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Active Crops</span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-800">{metrics?.activeCrops || 0}</div>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              8 Stages Tracked
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Wheat, Tomato, Maize, Mango
          </div>
        </div>

        {/* Field Operations Scheduled */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Operations</span>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-800">{metrics?.ongoingActivities || 0}</div>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              Active / Scheduled
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Fertigation, Spraying & Weeding
          </div>
        </div>

        {/* Total Certified Yield Output */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Certified Harvest</span>
            <div className="rounded-xl bg-purple-50 p-2.5 text-purple-700">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-800">
              {(metrics?.totalHarvestKg ? (metrics.totalHarvestKg / 1000).toFixed(1) : '28.4')}
              <span className="text-sm font-medium text-slate-400 ml-1">tons</span>
            </div>
            <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              Grade A 100%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Clean seed certified output
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Crop Lifecycle Distribution: 7 cols */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-emerald-600" />
                <span>Crop Developmental Lifecycle Stages</span>
              </h2>
              <p className="text-xs text-slate-400">Live allocation status across the 8 standard agronomical phenological windows</p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Phenology Barometer
            </span>
          </div>

          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lifecycleData.length ? lifecycleData : [{ name: 'VEGETATIVE', value: 1 }, { name: 'FLOWERING', value: 1 }, { name: 'FRUITING', value: 1 }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {lifecycleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#2e7d32'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 border-t border-slate-50 pt-3">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-lime-400"></span> Prep/Sow</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Vegetative Growth</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-700"></span> Flowering & Pollination</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-900"></span> Fruiting & Cob Fill</span>
          </div>
        </div>

        {/* Input Resource Consumption: 5 cols */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-emerald-600" />
                <span>Resource Allocation Distribution</span>
              </h2>
              <p className="text-xs text-slate-400">Proportional farm inputs utilized in current seasonal cycle</p>
            </div>
          </div>

          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={resourceData.length ? resourceData : [{ name: 'Water (kL)', value: 45 }, { name: 'Fertilizer (kg)', value: 35 }, { name: 'Pesticide (L)', value: 12 }, { name: 'Diesel (L)', value: 8 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {resourceData.map((entry, index) => (
                    <Cell key={`res-cell-${index}`} fill={RESOURCE_PALETTE[index % RESOURCE_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Production History & Real-Time Operational Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Seasonal Yield Trajectory */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Seasonal Biomass & Yield Trend</h3>
              <p className="text-xs text-slate-400">Monthly cumulative production output across grain, pulse, and horticultural tracts</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">Target: 35.0 T</span>
          </div>

          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={seasonalYieldTrend}>
                <defs>
                  <linearGradient id="yieldColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit=" T" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Area type="monotone" dataKey="yieldTons" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#yieldColor)" name="Yield (Tons)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Operational Directives */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Critical Field Tasks</h3>
              <p className="text-xs text-slate-400">Prioritized field operator instructions</p>
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" /> Good Standing
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    Irrigation Window
                  </span>
                  <h4 className="mt-1 text-xs font-bold text-slate-800">Crown Root Irrigation on Durum Wheat</h4>
                  <p className="mt-0.5 text-[11px] text-slate-600">Linear move pivot pressure holding at 2.4 bar. 45,000 L allocation.</p>
                </div>
                <Clock className="h-4 w-4 text-emerald-600 mt-0.5" />
              </div>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3.5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Plant Protection
                  </span>
                  <h4 className="mt-1 text-xs font-bold text-slate-800">Cold-Pressed Neem + Beauveria Spray</h4>
                  <p className="mt-0.5 text-[11px] text-slate-600">Assigned to Suresh Kumar for Tomato Polyhouse Parcel Beta.</p>
                </div>
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                    Quality Inspection
                  </span>
                  <h4 className="mt-1 text-xs font-bold text-slate-800">Maize Kernel Blister Stage Survey</h4>
                  <p className="mt-0.5 text-[11px] text-slate-600">Average cob length reaching 22cm in Parcel Gamma.</p>
                </div>
                <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
