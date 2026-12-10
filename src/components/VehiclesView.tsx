import { useMemo, useState } from 'react';
import {
  Car,
  Check,
  ClipboardList,
  Edit3,
  Search,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  INDIAN_MANUFACTURERS_BY_CATEGORY,
  INDIAN_VEHICLES_CATALOG,
  type IndianVehicleCatalogItem,
} from '../data/indianVehiclesCatalog.ts';
import type { InspectionReport, MaintenanceRecord, Vehicle } from '../types/autopdi.ts';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  selectedVehicleId?: number | null;
  inspections: InspectionReport[];
  maintenanceRecords: MaintenanceRecord[];
  onSelectVehicle?: (vehicleId: number) => void;
  onAddVehicle: (payload: Omit<Vehicle, 'id' | 'userId' | 'healthStatus' | 'createdAt'>) => Promise<void>;
  onUpdateVehicle: (
    id: number,
    payload: Partial<Omit<Vehicle, 'id' | 'userId' | 'createdAt'>>
  ) => Promise<void>;
  onDeleteVehicle: (id: number) => Promise<void>;
  onStartInspectionForVehicle: (vehicleId: number) => void;
}

const DEFAULT_CATALOG_ITEM = INDIAN_VEHICLES_CATALOG[4]; // Maruti Suzuki Swift

const YEARS = Array.from({ length: 27 }, (_, idx) => new Date().getFullYear() - idx);

function buildInitialForm(item: IndianVehicleCatalogItem = DEFAULT_CATALOG_ITEM) {
  return {
    manufacturer: item.manufacturer,
    model: item.model,
    variant: item.variants[0] || '',
    manufacturingYear: new Date().getFullYear(),
    registrationNumber: '',
    vin: '',
    engineNumber: '',
    fuelType: item.fuelTypes[0] || 'Petrol',
    odometerKm: 0,
  };
}

export function VehiclesView({
  vehicles,
  selectedVehicleId,
  inspections,
  maintenanceRecords,
  onSelectVehicle,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onStartInspectionForVehicle,
}: VehiclesViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [customEntryMode, setCustomEntryMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'cars' | 'twoWheelers'>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [form, setForm] = useState(() => buildInitialForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedVehicleId, setExpandedVehicleId] = useState<number | null>(
    vehicles[0]?.id ?? null
  );

  const availableManufacturers = INDIAN_MANUFACTURERS_BY_CATEGORY[categoryFilter];

  const modelsForSelectedBrand = useMemo(() => {
    return INDIAN_VEHICLES_CATALOG.filter((item) => {
      const catMatch =
        categoryFilter === 'all' ||
        (categoryFilter === 'cars' && item.category === 'Car & SUV') ||
        (categoryFilter === 'twoWheelers' && item.category === 'Two-Wheeler');
      return catMatch && item.manufacturer === form.manufacturer;
    });
  }, [categoryFilter, form.manufacturer]);

  const activeCatalogModel = useMemo(() => {
    return (
      INDIAN_VEHICLES_CATALOG.find(
        (item) => item.manufacturer === form.manufacturer && item.model === form.model
      ) || modelsForSelectedBrand[0]
    );
  }, [form.manufacturer, form.model, modelsForSelectedBrand]);

  const searchMatches = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return [];
    return INDIAN_VEHICLES_CATALOG.filter((item) => {
      const catMatch =
        categoryFilter === 'all' ||
        (categoryFilter === 'cars' && item.category === 'Car & SUV') ||
        (categoryFilter === 'twoWheelers' && item.category === 'Two-Wheeler');
      if (!catMatch) return false;
      return (
        item.manufacturer.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        `${item.manufacturer} ${item.model}`.toLowerCase().includes(q) ||
        item.fuelTypes.some((f) => f.toLowerCase().includes(q))
      );
    }).slice(0, 8);
  }, [catalogSearch, categoryFilter]);

  const applyCatalogSelection = (item: IndianVehicleCatalogItem) => {
    setForm((prev) => ({
      ...prev,
      manufacturer: item.manufacturer,
      model: item.model,
      variant: item.variants[0] || '',
      fuelType: item.fuelTypes[0] || 'Petrol',
    }));
    setCatalogSearch('');
  };

  const handleCategoryChange = (nextCategory: 'all' | 'cars' | 'twoWheelers') => {
    setCategoryFilter(nextCategory);
    const firstMatch = INDIAN_VEHICLES_CATALOG.find(
      (item) =>
        nextCategory === 'all' ||
        (nextCategory === 'cars' && item.category === 'Car & SUV') ||
        (nextCategory === 'twoWheelers' && item.category === 'Two-Wheeler')
    );
    if (firstMatch) {
      applyCatalogSelection(firstMatch);
    }
  };

  const handleBrandChange = (brand: string) => {
    const firstModel = INDIAN_VEHICLES_CATALOG.find((item) => item.manufacturer === brand);
    if (firstModel) {
      applyCatalogSelection(firstModel);
    } else {
      setForm((prev) => ({ ...prev, manufacturer: brand, model: '', variant: '' }));
    }
  };

  const handleModelChange = (modelName: string) => {
    const match = INDIAN_VEHICLES_CATALOG.find(
      (item) => item.manufacturer === form.manufacturer && item.model === modelName
    );
    if (match) {
      applyCatalogSelection(match);
    } else {
      setForm((prev) => ({ ...prev, model: modelName }));
    }
  };

  const openSelectModal = () => {
    setEditingId(null);
    setCustomEntryMode(false);
    setCategoryFilter('all');
    setCatalogSearch('');
    setForm(buildInitialForm());
    setError(null);
    setShowForm(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setCustomEntryMode(true);
    setCatalogSearch('');
    setForm({
      manufacturer: v.manufacturer,
      model: v.model,
      variant: v.variant,
      manufacturingYear: v.manufacturingYear,
      registrationNumber: v.registrationNumber === 'NEW-PDI' ? '' : v.registrationNumber,
      vin: v.vin === 'PENDING-VIN' ? '' : v.vin,
      engineNumber: v.engineNumber,
      fuelType: v.fuelType,
      odometerKm: v.odometerKm,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      ...form,
      registrationNumber: form.registrationNumber.trim().toUpperCase() || 'NEW-PDI',
      vin: form.vin.trim().toUpperCase() || 'PENDING-VIN',
    };
    try {
      if (editingId) {
        await onUpdateVehicle(editingId, payload);
      } else {
        await onAddVehicle(payload);
      }
      setShowForm(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save selected vehicle.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">My Vehicles</h2>
          <p className="text-sm text-slate-600 mt-1">
            Select from Indian cars, SUVs, EVs, and two-wheelers to manage inspections and service history.
          </p>
        </div>
        <button
          type="button"
          onClick={openSelectModal}
          className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Car className="w-4 h-4" />
          <span>Select Vehicle</span>
        </button>
      </div>

      {/* Select / Edit Vehicle Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-auto"
          >
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">
                  {editingId ? 'Edit Vehicle Details' : 'Select Indian Vehicle'}
                </h3>
                {!editingId && (
                  <p className="text-xs text-blue-200 mt-0.5">
                    Pick any Indian car, SUV, EV, or two-wheeler for instant PDI setup
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              {!customEntryMode ? (
                <>
                  {/* Category Switcher + Instant Search */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                      {(
                        [
                          { id: 'all', label: 'All Indian Vehicles' },
                          { id: 'cars', label: 'Cars & SUVs' },
                          { id: 'twoWheelers', label: 'Two-Wheelers' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleCategoryChange(tab.id)}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            categoryFilter === tab.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCustomEntryMode(true)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Enter custom vehicle instead
                    </button>
                  </div>

                  {/* Quick Model Search */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Quick search Indian vehicle (e.g. Creta, Nexon, Swift, Thar, Fortuner, Activa)..."
                      className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {searchMatches.length > 0 && (
                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-[#F4F8FC] max-h-44 overflow-y-auto">
                      {searchMatches.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => applyCatalogSelection(item)}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#EAF2FB] flex items-center justify-between gap-2 text-xs cursor-pointer"
                        >
                          <div>
                            <span className="font-semibold text-slate-900">
                              {item.manufacturer} {item.model}
                            </span>
                            <span className="text-slate-500 ml-2">
                              ({item.fuelTypes.join(' / ')})
                            </span>
                          </div>
                          <span className="text-[11px] font-medium text-[#2563EB]">Select</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Cascading Brand -> Model -> Variant Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Brand / Manufacturer *
                      </label>
                      <select
                        value={form.manufacturer}
                        onChange={(e) => handleBrandChange(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {availableManufacturers.map((brand) => (
                          <option key={brand} value={brand}>
                            {brand}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Model *
                      </label>
                      <select
                        value={form.model}
                        onChange={(e) => handleModelChange(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {modelsForSelectedBrand.map((item) => (
                          <option key={item.id} value={item.model}>
                            {item.model}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Variant
                      </label>
                      <select
                        value={form.variant}
                        onChange={(e) => setForm({ ...form, variant: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {(activeCatalogModel?.variants || ['Standard']).map((variantName) => (
                          <option key={variantName} value={variantName}>
                            {variantName}
                          </option>
                        ))}
                        <option value="Custom / Other">Custom / Other</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {!editingId && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomEntryMode(false);
                          setForm(buildInitialForm());
                        }}
                        className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Back to Indian Vehicle Selector
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Manufacturer *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.manufacturer}
                        onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                        placeholder="e.g., Maruti Suzuki"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Model *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.model}
                        onChange={(e) => setForm({ ...form, model: e.target.value })}
                        placeholder="e.g., Swift"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Variant
                      </label>
                      <input
                        type="text"
                        value={form.variant}
                        onChange={(e) => setForm({ ...form, variant: e.target.value })}
                        placeholder="e.g., ZXi+"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Manufacturing Year *
                  </label>
                  <select
                    value={form.manufacturingYear}
                    onChange={(e) =>
                      setForm({ ...form, manufacturingYear: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white tabular-nums"
                  >
                    {YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Fuel Type *
                  </label>
                  <select
                    value={form.fuelType}
                    onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {(customEntryMode
                      ? ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric']
                      : Array.from(
                          new Set([
                            ...(activeCatalogModel?.fuelTypes || ['Petrol']),
                            'Petrol',
                            'Diesel',
                            'CNG',
                            'Hybrid',
                            'Electric',
                          ])
                        )
                    ).map((fuel) => (
                      <option key={fuel} value={fuel}>
                        {fuel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Odometer (km)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.odometerKm}
                    onChange={(e) =>
                      setForm({ ...form, odometerKm: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] text-slate-500 mb-2">
                  Optional for pre-delivery checks — leave blank if your new vehicle is not registered yet.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      value={form.registrationNumber}
                      onChange={(e) =>
                        setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g., TS09AB1234"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-data uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      VIN / Chassis Number
                    </label>
                    <input
                      type="text"
                      value={form.vin}
                      onChange={(e) => setForm({ ...form, vin: e.target.value.toUpperCase() })}
                      placeholder="17-character VIN"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-data uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      Engine Number
                    </label>
                    <input
                      type="text"
                      value={form.engineNumber}
                      onChange={(e) =>
                        setForm({ ...form, engineNumber: e.target.value.toUpperCase() })
                      }
                      placeholder="Optional"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-data uppercase"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Confirm & Select Vehicle'}
              </button>
            </div>
          </form>
        </div>
      )}

      {vehicles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Car className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
            No vehicle selected yet
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Select your Indian car, SUV, EV, or two-wheeler to start pre-delivery inspections and maintenance tracking.
          </p>
          <button
            type="button"
            onClick={openSelectModal}
            className="mt-4 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] cursor-pointer"
          >
            Select Indian Vehicle
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {vehicles.map((v) => {
            const vInspections = inspections.filter((i) => i.vehicleId === v.id);
            const vMaint = maintenanceRecords.filter((m) => m.vehicleId === v.id);
            const isExpanded = expandedVehicleId === v.id;
            const isActiveVehicle =
              selectedVehicleId ? selectedVehicleId === v.id : vehicles[0]?.id === v.id;
            const statusTextClass =
              v.healthStatus === 'Critical'
                ? 'text-red-600'
                : v.healthStatus === 'Needs Attention'
                  ? 'text-amber-700'
                  : 'text-emerald-700';

            return (
              <div
                key={v.id}
                className={`bg-white border rounded-2xl overflow-hidden transition-colors ${
                  isActiveVehicle ? 'border-[#2563EB]' : 'border-slate-200'
                }`}
              >
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {v.manufacturingYear} {v.manufacturer} {v.model} {v.variant}
                      </h3>
                      <span className={`text-xs font-semibold ${statusTextClass}`}>
                        Status: {v.healthStatus}
                      </span>
                      {isActiveVehicle && (
                        <span className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Active Vehicle</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-mono-data">
                      <span>Reg: {v.registrationNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>VIN: {v.vin}</span>
                      {v.engineNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Engine: {v.engineNumber}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{v.fuelType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{v.odometerKm.toLocaleString()} km</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isActiveVehicle && onSelectVehicle && (
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(v.id)}
                        className="px-3.5 py-2 rounded-xl border border-[#BFDBFE] bg-[#EAF2FB] hover:bg-[#DCEAFE] text-[#1E3A8A] text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Set Active
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onStartInspectionForVehicle(v.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Run PDI
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedVehicleId(isExpanded ? null : v.id)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {isExpanded
                        ? 'Hide History'
                        : `History (${vInspections.length + vMaint.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      aria-label="Edit vehicle"
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVehicle(v.id)}
                      aria-label="Delete vehicle"
                      className="p-2 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-[#F4F8FC] border-t border-slate-200 p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-3">
                        <ClipboardList className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Inspection History ({vInspections.length})</span>
                      </h4>
                      {vInspections.length === 0 ? (
                        <p className="text-xs text-slate-500">No PDI reports logged yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {vInspections.map((ins) => (
                            <div
                              key={ins.id}
                              className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <p className="font-semibold text-slate-900">{ins.inspectionType}</p>
                                <p className="text-slate-500 tabular-nums mt-0.5">
                                  {ins.inspectionDate} · {ins.passedItems}/{ins.totalItems} passed
                                </p>
                              </div>
                              <span
                                className={`font-semibold ${
                                  ins.overallResult === 'PASS'
                                    ? 'text-emerald-700'
                                    : ins.overallResult === 'FAIL'
                                      ? 'text-red-600'
                                      : 'text-amber-700'
                                }`}
                              >
                                {ins.overallResult}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-3">
                        <Wrench className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Maintenance Records ({vMaint.length})</span>
                      </h4>
                      {vMaint.length === 0 ? (
                        <p className="text-xs text-slate-500">No maintenance logs recorded yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {vMaint.slice(0, 6).map((m) => (
                            <div
                              key={m.id}
                              className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <p className="font-semibold text-slate-900">{m.componentName}</p>
                                <p className="text-slate-500 tabular-nums mt-0.5">
                                  {m.serviceDate} · {m.odometerKm.toLocaleString()} km
                                </p>
                              </div>
                              <span
                                className={`font-semibold ${
                                  m.status === 'Critical'
                                    ? 'text-red-600'
                                    : m.status === 'Needs Attention'
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                }`}
                              >
                                {m.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
