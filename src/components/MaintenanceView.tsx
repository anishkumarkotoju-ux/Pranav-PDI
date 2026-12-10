import { useMemo, useState } from 'react';
import { Plus, Trash2, Wrench } from 'lucide-react';
import type { QuickModuleSpec } from '../data/pdiCatalog.ts';
import type { MaintenanceRecord, Vehicle } from '../types/autopdi.ts';

interface MaintenanceViewProps {
  records: MaintenanceRecord[];
  vehicles: Vehicle[];
  onOpenModule: (moduleId: QuickModuleSpec['id']) => void;
  onAddRecord: (payload: {
    vehicleId: number;
    moduleType: string;
    componentName: string;
    status: 'Good' | 'Needs Attention' | 'Critical';
    serviceDate: string;
    odometerKm: number;
    costEstimate: string;
    notes: string;
    recommendation: string;
  }) => Promise<void>;
  onDeleteRecord: (id: number) => Promise<void>;
}

export function MaintenanceView({
  records,
  vehicles,
  onOpenModule,
  onAddRecord,
  onDeleteRecord,
}: MaintenanceViewProps) {
  const [filterModule, setFilterModule] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [vehicleId, setVehicleId] = useState<number>(vehicles[0]?.id || 0);
  const [componentName, setComponentName] = useState('');
  const [moduleType, setModuleType] = useState<string>('maintenance');
  const [status, setStatus] = useState<'Good' | 'Needs Attention' | 'Critical'>('Good');
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [odometerKm, setOdometerKm] = useState(vehicles[0]?.odometerKm ?? 0);
  const [costEstimate, setCostEstimate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () =>
      records.filter((r) => {
        if (filterModule !== 'all' && r.moduleType !== filterModule) return false;
        if (filterStatus !== 'all' && r.status !== filterStatus) return false;
        return true;
      }),
    [records, filterModule, filterStatus]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !componentName.trim()) return;
    setSaving(true);
    try {
      await onAddRecord({
        vehicleId,
        moduleType,
        componentName: componentName.trim(),
        status,
        serviceDate,
        odometerKm,
        costEstimate,
        notes,
        recommendation:
          status === 'Critical'
            ? 'Immediate workshop servicing recommended.'
            : status === 'Needs Attention'
              ? 'Schedule inspection at next service interval.'
              : 'Maintain regular check schedule.',
      });
      setComponentName('');
      setNotes('');
      setCostEstimate('');
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Maintenance Records</h2>
          <p className="text-sm text-slate-600 mt-1">
            Track fluids, filters, wipers, accessories, and lighting service logs across your fleet.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenModule('maintenance')}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            Run Component Check
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="px-4 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Service Entry</span>
          </button>
        </div>
      </div>

      {/* Inline Add Entry Form */}
      {showAdd && vehicles.length > 0 && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-slate-900">
            New Maintenance Entry
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Vehicle</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.manufacturer} {v.model} ({v.registrationNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Module</label>
              <select
                value={moduleType}
                onChange={(e) => setModuleType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="maintenance">Vehicle Maintenance</option>
                <option value="filters">Vehicle Filters</option>
                <option value="windscreen">Windscreen Cleaning</option>
                <option value="accessories">Accessories</option>
                <option value="lighting">Lighting System</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Component *
              </label>
              <input
                required
                type="text"
                value={componentName}
                onChange={(e) => setComponentName(e.target.value)}
                placeholder="e.g., Engine oil, Brake pads..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'Good' | 'Needs Attention' | 'Critical')
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Good">Good</option>
                <option value="Needs Attention">Needs Attention</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Date</label>
              <input
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Odometer (km)
              </label>
              <input
                type="number"
                min={0}
                value={odometerKm}
                onChange={(e) => setOdometerKm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Cost / Estimate
              </label>
              <input
                type="text"
                value={costEstimate}
                onChange={(e) => setCostEstimate(e.target.value)}
                placeholder="e.g., ₹2,500"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Service notes or part number..."
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
          {[
            { id: 'all', label: 'All Modules' },
            { id: 'maintenance', label: 'Maintenance' },
            { id: 'filters', label: 'Filters' },
            { id: 'windscreen', label: 'Windscreen' },
            { id: 'accessories', label: 'Accessories' },
            { id: 'lighting', label: 'Lighting' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterModule(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                filterModule === tab.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="Good">Good</option>
          <option value="Needs Attention">Needs Attention</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Wrench className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800 mt-3">No matching maintenance records</p>
          <p className="text-xs text-slate-500 mt-1">
            Use the Quick Inspection Modules or click Log Service Entry above.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-[#F4F8FC]">
                <th className="py-3 px-4">Component</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date & Odometer</th>
                <th className="py-3 px-4">Cost</th>
                <th className="py-3 px-4">Notes / Recommendation</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((rec) => {
                const veh = vehicles.find((v) => v.id === rec.vehicleId);
                const statusColor =
                  rec.status === 'Critical'
                    ? 'text-red-600'
                    : rec.status === 'Needs Attention'
                      ? 'text-amber-700'
                      : 'text-emerald-700';

                return (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{rec.componentName}</p>
                      <p className="text-slate-500 capitalize">{rec.moduleType}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {veh ? `${veh.manufacturer} ${veh.model}` : `#${rec.vehicleId}`}
                    </td>
                    <td className={`py-3 px-4 font-bold ${statusColor}`}>{rec.status}</td>
                    <td className="py-3 px-4 tabular-nums text-slate-600">
                      <div>{rec.serviceDate}</div>
                      <div className="text-slate-400">{rec.odometerKm.toLocaleString()} km</div>
                    </td>
                    <td className="py-3 px-4 tabular-nums text-slate-700">
                      {rec.costEstimate || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs">
                      {rec.notes && <p className="text-slate-800">{rec.notes}</p>}
                      {rec.recommendation && (
                        <p className="text-slate-500 mt-0.5">{rec.recommendation}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label="Delete maintenance record"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
