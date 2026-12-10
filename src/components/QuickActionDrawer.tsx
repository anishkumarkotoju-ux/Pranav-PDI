import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Info, X, Wrench } from 'lucide-react';
import { QUICK_MODULE_SPECS, type QuickModuleSpec } from '../data/pdiCatalog.ts';
import type { MaintenanceRecord, Vehicle } from '../types/autopdi.ts';

interface QuickActionDrawerProps {
  moduleId: QuickModuleSpec['id'] | null;
  vehicles: Vehicle[];
  selectedVehicleId: number | null;
  existingRecords: MaintenanceRecord[];
  onClose: () => void;
  onSaveItem: (payload: {
    vehicleId: number;
    moduleType: QuickModuleSpec['id'];
    componentName: string;
    status: 'Good' | 'Needs Attention' | 'Critical';
    serviceDate: string;
    odometerKm: number;
    costEstimate: string;
    notes: string;
    recommendation: string;
  }) => Promise<void>;
}

export function QuickActionDrawer({
  moduleId,
  vehicles,
  selectedVehicleId,
  existingRecords,
  onClose,
  onSaveItem,
}: QuickActionDrawerProps) {
  const [activeVehicleId, setActiveVehicleId] = useState<number>(
    selectedVehicleId || vehicles[0]?.id || 0
  );
  const [statuses, setStatuses] = useState<Record<string, 'Good' | 'Needs Attention' | 'Critical'>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [savingItem, setSavingItem] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!moduleId) return null;

  const spec = QUICK_MODULE_SPECS[moduleId];
  const vehicle = vehicles.find((v) => v.id === activeVehicleId) || vehicles[0];

  const getLatestForComponent = (componentName: string) =>
    existingRecords.find(
      (r) =>
        r.vehicleId === (vehicle?.id ?? -1) &&
        r.moduleType === moduleId &&
        r.componentName.toLowerCase() === componentName.toLowerCase()
    );

  const handleSave = async (itemName: string, defaultRec: string, estimatedCost?: string) => {
    if (!vehicle) {
      setError('Please add a vehicle first in My Vehicles.');
      return;
    }
    setSavingItem(itemName);
    setError(null);
    setSavedNotice(null);

    const existing = getLatestForComponent(itemName);
    const chosenStatus = statuses[itemName] || (existing?.status as 'Good' | 'Needs Attention' | 'Critical') || 'Good';
    const note = notesMap[itemName] ?? existing?.notes ?? '';

    try {
      await onSaveItem({
        vehicleId: vehicle.id,
        moduleType: moduleId,
        componentName: itemName,
        status: chosenStatus,
        serviceDate: new Date().toISOString().slice(0, 10),
        odometerKm: vehicle.odometerKm,
        costEstimate: estimatedCost || existing?.costEstimate || 'Standard check',
        notes: note,
        recommendation: defaultRec,
      });
      setSavedNotice(`${itemName} saved for ${vehicle.manufacturer} ${vehicle.model}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save record.');
    } finally {
      setSavingItem(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[1px] flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0B1F3A] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-200 font-medium">
              <Wrench className="w-3.5 h-3.5" />
              <span>Quick Inspection Module</span>
            </div>
            <h2 className="font-display text-xl font-bold mt-1">{spec.title}</h2>
            <p className="text-xs text-blue-100/85 mt-1">{spec.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close module"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 flex-1">
          {/* Vehicle Selector */}
          <div className="bg-[#F4F8FC] border border-[#DCE6F2] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block">
                Selected Vehicle
              </label>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates will be logged to your vehicle’s maintenance history.
              </p>
            </div>
            {vehicles.length > 0 ? (
              <select
                value={vehicle?.id || ''}
                onChange={(e) => setActiveVehicleId(Number(e.target.value))}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-900 min-w-[220px]"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.manufacturingYear} {v.manufacturer} {v.model} ({v.registrationNumber})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-amber-700 font-medium">
                No vehicles found. Add one in My Vehicles.
              </span>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* Component Checklist Items */}
          <div className="space-y-3">
            {spec.items.map((item) => {
              const latest = getLatestForComponent(item.name);
              const currentStatus =
                statuses[item.name] ||
                (latest?.status as 'Good' | 'Needs Attention' | 'Critical') ||
                'Good';
              const currentNotes = notesMap[item.name] ?? latest?.notes ?? '';

              return (
                <div
                  key={item.name}
                  className="border border-slate-200 rounded-xl p-4 bg-white space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">{item.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                        {item.interval && (
                          <>
                            <span>Interval: {item.interval}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        {item.estimatedCost && (
                          <span className="tabular-nums">Est. cost: {item.estimatedCost}</span>
                        )}
                        {latest && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Last checked: {latest.serviceDate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Status Segmented Control */}
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                      {(['Good', 'Needs Attention', 'Critical'] as const).map((statusOption) => {
                        const active = currentStatus === statusOption;
                        const activeClasses =
                          statusOption === 'Good'
                            ? 'bg-emerald-600 text-white'
                            : statusOption === 'Needs Attention'
                              ? 'bg-amber-600 text-white'
                              : 'bg-red-600 text-white';

                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() =>
                              setStatuses((prev) => ({ ...prev, [item.name]: statusOption }))
                            }
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active ? activeClasses : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{item.checkGuidance}</span>
                  </p>

                  <div className="bg-[#F4F8FC] rounded-lg px-3 py-2 text-xs text-slate-700 flex items-start gap-2">
                    {currentStatus === 'Critical' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong className="font-semibold">Recommendation:</strong>{' '}
                      {item.defaultRecommendation}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={currentNotes}
                      onChange={(e) =>
                        setNotesMap((prev) => ({ ...prev, [item.name]: e.target.value }))
                      }
                      placeholder="Add observation notes (e.g., tread 4.5mm, fluid topped up)..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                    <button
                      type="button"
                      disabled={savingItem === item.name || !vehicle}
                      onClick={() =>
                        handleSave(item.name, item.defaultRecommendation, item.estimatedCost)
                      }
                      className="px-4 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#132E54] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                    >
                      {savingItem === item.name ? 'Saving...' : 'Save Check'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
