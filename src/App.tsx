import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Car,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Download,
  Droplets,
  FileText,
  Filter,
  Home,
  Lightbulb,
  MapPin,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { AiAssistantModal } from './components/AiAssistantModal.tsx';
import { AuthGate } from './components/AuthGate.tsx';
import { KnowledgeBaseView } from './components/KnowledgeBaseView.tsx';
import { MaintenanceView } from './components/MaintenanceView.tsx';
import { ManualPdiView } from './components/ManualPdiView.tsx';
import { NearbyCentresView } from './components/NearbyCentresView.tsx';
import { QuickActionDrawer } from './components/QuickActionDrawer.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { SettingsAdminView } from './components/SettingsAdminView.tsx';
import { VehiclesView } from './components/VehiclesView.tsx';
import { DEMO_SERVICE_CENTRES, type QuickModuleSpec } from './data/pdiCatalog.ts';
import { apiFetch } from './lib/api.ts';
import { auth, googleAuthProvider } from './lib/firebase.ts';
import { downloadInspectionPdf } from './lib/pdfReport.ts';
import type {
  ChecklistItem,
  InspectionReport,
  MaintenanceRecord,
  NavSection,
  UserProfile,
  Vehicle,
} from './types/autopdi.ts';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'inspection', label: 'Vehicle Inspection', icon: ClipboardCheck },
  { id: 'vehicles', label: 'My Vehicles', icon: Car },
  { id: 'reports', label: 'Inspection Reports', icon: FileText },
  { id: 'maintenance', label: 'Maintenance Records', icon: Wrench },
  { id: 'centres', label: 'Nearby Service Centres', icon: MapPin },
  { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signInLoading, setSignInLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [inspections, setInspections] = useState<InspectionReport[]>([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [activeQuickModule, setActiveQuickModule] = useState<QuickModuleSpec['id'] | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const meRes = await apiFetch<{ user: UserProfile }>('/api/me');
      setProfile(meRes.user);

      const [vehRes, insRes, maintRes] = await Promise.all([
        apiFetch<{ vehicles: Vehicle[] }>('/api/vehicles'),
        apiFetch<{ inspections: InspectionReport[] }>('/api/inspections'),
        apiFetch<{ maintenanceRecords: MaintenanceRecord[] }>('/api/maintenance'),
      ]);

      setVehicles(vehRes.vehicles);
      setInspections(insRes.inspections);
      setMaintenanceRecords(maintRes.maintenanceRecords);

      if (vehRes.vehicles.length > 0) {
        setSelectedVehicleId((prev) => prev ?? vehRes.vehicles[0].id);
      }
      if (insRes.inspections.length > 0) {
        setSelectedReportId((prev) => prev ?? insRes.inspections[0].id);
      }
    } catch (err: unknown) {
      setDataError(err instanceof Error ? err.message : 'Unable to load workspace data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        loadWorkspaceData();
      } else {
        setProfile(null);
        setVehicles([]);
        setInspections([]);
        setMaintenanceRecords([]);
      }
    });
    return () => unsub();
  }, [loadWorkspaceData]);

  const handleSignIn = async () => {
    setSignInLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.'
      );
    } finally {
      setSignInLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveNav('home');
  };

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0] || null,
    [vehicles, selectedVehicleId]
  );

  const alerts = useMemo(() => {
    const list: Array<{ id: string; title: string; detail: string; severity: 'critical' | 'warn' }> =
      [];
    maintenanceRecords.forEach((m) => {
      if (m.status === 'Critical' || m.status === 'Needs Attention') {
        const veh = vehicles.find((v) => v.id === m.vehicleId);
        list.push({
          id: `maint-${m.id}`,
          title: `${m.componentName} — ${m.status}`,
          detail: veh ? `${veh.manufacturer} ${veh.model}: ${m.recommendation}` : m.recommendation,
          severity: m.status === 'Critical' ? 'critical' : 'warn',
        });
      }
    });
    inspections.forEach((ins) => {
      if (ins.overallResult === 'FAIL') {
        const veh = vehicles.find((v) => v.id === ins.vehicleId);
        list.push({
          id: `ins-${ins.id}`,
          title: `Failed PDI Report #PDI-${String(ins.id).padStart(4, '0')}`,
          detail: veh
            ? `${veh.manufacturer} ${veh.model} (${ins.criticalIssuesCount} critical issue)`
            : `${ins.criticalIssuesCount} critical issue`,
          severity: 'critical',
        });
      }
    });
    return list;
  }, [maintenanceRecords, inspections, vehicles]);

  // CRUD handlers
  const handleAddVehicle = async (
    payload: Omit<Vehicle, 'id' | 'userId' | 'healthStatus' | 'createdAt'>
  ) => {
    const res = await apiFetch<{ vehicle: Vehicle }>('/api/vehicles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setVehicles((prev) => [res.vehicle, ...prev]);
    setSelectedVehicleId(res.vehicle.id);
  };

  const handleUpdateVehicle = async (
    id: number,
    payload: Partial<Omit<Vehicle, 'id' | 'userId' | 'createdAt'>>
  ) => {
    const res = await apiFetch<{ vehicle: Vehicle }>(`/api/vehicles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setVehicles((prev) => prev.map((v) => (v.id === id ? res.vehicle : v)));
  };

  const handleDeleteVehicle = async (id: number) => {
    await apiFetch(`/api/vehicles/${id}`, { method: 'DELETE' });
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setInspections((prev) => prev.filter((i) => i.vehicleId !== id));
    setMaintenanceRecords((prev) => prev.filter((m) => m.vehicleId !== id));
  };

  const handleCreateInspection = async (payload: {
    vehicleId: number;
    inspectionType: string;
    inspectorName: string;
    inspectionDate: string;
    odometerAtInspection: number;
    checklist: ChecklistItem[];
    recommendedActions: string;
  }) => {
    const res = await apiFetch<{ inspection: InspectionReport }>('/api/inspections', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await loadWorkspaceData();
    return res.inspection;
  };

  const handleDeleteInspection = async (id: number) => {
    await apiFetch(`/api/inspections/${id}`, { method: 'DELETE' });
    setInspections((prev) => prev.filter((i) => i.id !== id));
  };

  const handleAddMaintenance = async (payload: {
    vehicleId: number;
    moduleType: string;
    componentName: string;
    status: 'Good' | 'Needs Attention' | 'Critical';
    serviceDate: string;
    odometerKm: number;
    costEstimate: string;
    notes: string;
    recommendation: string;
  }) => {
    const res = await apiFetch<{ record: MaintenanceRecord }>('/api/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setMaintenanceRecords((prev) => [res.record, ...prev]);
  };

  const handleDeleteMaintenance = async (id: number) => {
    await apiFetch(`/api/maintenance/${id}`, { method: 'DELETE' });
    setMaintenanceRecords((prev) => prev.filter((m) => m.id !== id));
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F8FC] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-600">Loading AutoPDI...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <AuthGate onSignIn={handleSignIn} loading={signInLoading} error={authError} />;
  }

  const quickActionCards: Array<{
    id: QuickModuleSpec['id'] | 'manual-pdi';
    title: string;
    subtitle: string;
    icon: typeof Wrench;
    accentBg: string;
    accentText: string;
  }> = [
    {
      id: 'maintenance',
      title: 'Vehicle Maintenance',
      subtitle: 'Oil, coolant, brake fluid, battery, tyres, belts',
      icon: Wrench,
      accentBg: 'bg-[#EAF2FB]',
      accentText: 'text-[#1D4ED8]',
    },
    {
      id: 'filters',
      title: 'Vehicle Filters',
      subtitle: 'Engine air, cabin, oil, fuel & AC filter intervals',
      icon: Filter,
      accentBg: 'bg-[#EEF6FF]',
      accentText: 'text-[#0284C7]',
    },
    {
      id: 'windscreen',
      title: 'Windscreen Cleaning',
      subtitle: 'Wiper blades, washer motor, nozzles & glass',
      icon: Droplets,
      accentBg: 'bg-[#ECFEFF]',
      accentText: 'text-[#0E7490]',
    },
    {
      id: 'accessories',
      title: 'Accessories',
      subtitle: 'Ports, mats, audio, camera, spare tyre & toolkit',
      icon: Package,
      accentBg: 'bg-[#F0F9FF]',
      accentText: 'text-[#1E40AF]',
    },
    {
      id: 'lighting',
      title: 'Lighting System',
      subtitle: 'Headlights, beams, indicators, brake & hazards',
      icon: Lightbulb,
      accentBg: 'bg-[#FEFCE8]',
      accentText: 'text-[#B45309]',
    },
    {
      id: 'manual-pdi',
      title: 'AI Self-PDI Checklist',
      subtitle: '7-stage DIY inspection with VIN decoder & AI verdict',
      icon: ClipboardCheck,
      accentBg: 'bg-[#0B1F3A]',
      accentText: 'text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8FC] text-[#0F172A] flex flex-col">
      {/* Required Google Maps Platform Demo Quota Banner */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Desktop Navy Blue Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#0B1F3A] text-white shrink-0">
          <div className="px-6 py-6 flex items-center gap-3 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight block leading-none">
                AutoPDI
              </span>
              <span className="text-[11px] text-blue-200/80 mt-1 block">
                Inspection Assistant
              </span>
            </div>
          </div>

          <nav className="flex-1 px-3 py-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="w-full px-4 py-3 rounded-xl bg-[#132E54] hover:bg-[#1A3B6B] border border-white/15 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
                <Cpu className="w-4 h-4" />
                <span>AI Self-PDI Co-Pilot</span>
              </div>
              <p className="text-[11px] text-blue-100/75 mt-1">
                Inspect paint, tyres, engine leaks, warnings & car sounds
              </p>
            </button>
          </div>
        </aside>

        {/* Mobile Slide-Over Navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex">
            <aside className="w-72 bg-[#0B1F3A] text-white h-full flex flex-col p-4">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-display font-bold text-lg">AutoPDI</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        active ? 'bg-[#2563EB] text-white' : 'text-blue-100/80 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAiOpen(true);
                }}
                className="w-full px-4 py-3 rounded-xl bg-[#132E54] text-white text-xs font-semibold flex items-center gap-2"
              >
                <Cpu className="w-4 h-4 text-[#93C5FD]" />
                <span>AI Self-PDI Co-Pilot</span>
              </button>
            </aside>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="bg-white border-b border-[#E2ECF7] px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
                  Welcome back, {profile?.displayName || firebaseUser.displayName || 'Inspector'}
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  {activeVehicle
                    ? `Active Vehicle: ${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model} · ${activeVehicle.registrationNumber}`
                    : 'Register a vehicle to begin pre-delivery and maintenance tracking'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {vehicles.length > 0 && (
                <select
                  aria-label="Switch active vehicle"
                  value={activeVehicle?.id || ''}
                  onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
                  className="hidden md:block px-3 py-1.5 text-xs font-medium bg-[#F4F8FC] border border-[#DCE6F2] rounded-xl text-slate-800 max-w-[200px]"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.manufacturer} {v.model} ({v.registrationNumber})
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#EAF2FB] hover:bg-[#DCEAF9] text-[#1E3A8A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">AI Self-PDI</span>
              </button>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((o) => !o)}
                  aria-label="Notifications"
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 relative cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {alerts.length}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-40">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-900">
                        Inspection & Service Alerts
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {alerts.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">
                        All vehicles and components are in good standing.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                        {alerts.map((al) => (
                          <div key={al.id} className="py-2.5 text-xs">
                            <p
                              className={`font-semibold ${
                                al.severity === 'critical' ? 'text-red-600' : 'text-amber-700'
                              }`}
                            >
                              {al.title}
                            </p>
                            <p className="text-slate-600 mt-0.5">{al.detail}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Profile button */}
              <button
                type="button"
                onClick={() => setActiveNav('settings')}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold flex items-center justify-center">
                  {(profile?.displayName || firebaseUser.email || 'U')[0].toUpperCase()}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {profile?.displayName || 'Account'}
                </span>
              </button>
            </div>
          </header>

          {/* Main Scrollable Viewport */}
          <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto space-y-6">
            {dataError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{dataError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadWorkspaceData}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {dataLoading && vehicles.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <>
                {activeNav === 'home' && (
                  <div className="space-y-6">
                    {/* Vehicle Hero Banner */}
                    <section className="relative rounded-2xl overflow-hidden bg-[#0B1F3A] border border-[#16345E]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between text-white">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium text-blue-200">
                                Pre-Delivery & Maintenance Overview
                              </span>
                              {vehicles.length > 0 && (
                                <select
                                  aria-label="Select active vehicle"
                                  value={activeVehicle?.id ?? ''}
                                  onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
                                  className="text-xs bg-white/10 hover:bg-white/15 border border-white/20 text-white rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer"
                                >
                                  {vehicles.map((v) => (
                                    <option
                                      key={v.id}
                                      value={v.id}
                                      className="text-slate-900 bg-white"
                                    >
                                      {v.manufacturingYear} {v.manufacturer} {v.model}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2 leading-tight text-balance">
                              {activeVehicle
                                ? `${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model}`
                                : 'Smart Vehicle Inspection Ready'}
                            </h2>
                            {activeVehicle && (
                              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-blue-100/85 font-mono-data">
                                <span>{activeVehicle.registrationNumber}</span>
                                <span aria-hidden="true">·</span>
                                <span>VIN: {activeVehicle.vin}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {activeVehicle.odometerKm.toLocaleString()} km
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Health: {activeVehicle.healthStatus}</span>
                              </div>
                            )}
                          </div>

                          <div className="mt-6 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setActiveNav('inspection')}
                              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Start AI Self-PDI
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveNav('vehicles')}
                              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Select Vehicle
                            </button>
                            <button
                              type="button"
                              onClick={() => setAiOpen(true)}
                              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              AI Defect &amp; Fraud Check
                            </button>
                          </div>
                        </div>

                        <div className="lg:col-span-6 relative min-h-[210px]">
                          <img
                            src="/src/assets/images/autopdi_vehicle_banner_1796318547798.jpg"
                            alt="Vehicle positioned inside bright AutoPDI inspection bay"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover lg:absolute lg:inset-0"
                          />
                        </div>
                      </div>
                    </section>

                    {/* 6 Quick Action Modules */}
                    <section>
                      <div className="flex items-center justify-between mb-3.5">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          Quick Inspection Modules
                        </h3>
                        <span className="text-xs text-slate-500">
                          Select a module to inspect or log status
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {quickActionCards.map((card) => {
                          const Icon = card.icon;
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => {
                                if (card.id === 'manual-pdi') {
                                  setActiveNav('inspection');
                                } else {
                                  setActiveQuickModule(card.id);
                                }
                              }}
                              className="bg-white border border-[#DCE6F2] hover:border-[#2563EB] rounded-2xl p-5 text-left transition-colors flex items-start justify-between gap-4 cursor-pointer group"
                            >
                              <div className="flex items-start gap-3.5">
                                <div
                                  className={`w-11 h-11 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center shrink-0`}
                                >
                                  <Icon className="w-5 h-5" />
                                </div>
                                <div>
                                  <h4 className="font-display font-bold text-sm text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                                    {card.title}
                                  </h4>
                                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                    {card.subtitle}
                                  </p>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0 mt-1" />
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* Recent Inspection History & Nearby Centres */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Recent Inspections */}
                      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            Recent Inspection History
                          </h3>
                          <button
                            type="button"
                            onClick={() => setActiveNav('reports')}
                            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            View All Reports
                          </button>
                        </div>

                        {inspections.length === 0 ? (
                          <div className="py-8 text-center text-xs text-slate-500">
                            No inspection reports completed yet. Start a Manual PDI Inspection above.
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100">
                            {inspections.slice(0, 4).map((rep) => {
                              const veh = vehicles.find((v) => v.id === rep.vehicleId);
                              const resultClass =
                                rep.overallResult === 'PASS'
                                  ? 'text-emerald-700'
                                  : rep.overallResult === 'FAIL'
                                    ? 'text-red-600'
                                    : 'text-amber-700';

                              return (
                                <div
                                  key={rep.id}
                                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                  <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                      {veh
                                        ? `${veh.manufacturingYear} ${veh.manufacturer} ${veh.model}`
                                        : `Vehicle #${rep.vehicleId}`}
                                    </p>
                                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                                      #PDI-{String(rep.id).padStart(4, '0')} · {rep.inspectionDate} ·{' '}
                                      {rep.passedItems}/{rep.totalItems} passed
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-xs font-bold ${resultClass}`}>
                                      {rep.overallResult}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => downloadInspectionPdf(rep, veh)}
                                      aria-label="Download PDF report"
                                      className="p-2 rounded-lg border border-slate-200 hover:bg-[#F4F8FC] text-slate-700 cursor-pointer"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedReportId(rep.id);
                                        setActiveNav('reports');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-[#F4F8FC] hover:bg-[#EAF2FB] text-xs font-semibold text-[#1E3A8A] cursor-pointer"
                                    >
                                      Open
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>

                      {/* Nearby PDI Centres Preview */}
                      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              Nearby PDI Centres
                            </h3>
                            <p className="text-[11px] text-slate-500">
                              Sample Directory · Open map for live GPS search
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveNav('centres')}
                            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            Open Map
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {DEMO_SERVICE_CENTRES.slice(0, 3).map((centre) => (
                            <div
                              key={centre.id}
                              onClick={() => setActiveNav('centres')}
                              className="p-3 rounded-xl bg-[#F4F8FC] hover:bg-[#EAF2FB] border border-[#E2ECF7] transition-colors cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-slate-900">{centre.name}</p>
                                <span className="text-xs font-semibold text-amber-700 shrink-0 tabular-nums">
                                  ★ {centre.rating}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 mt-1 truncate">
                                {centre.address}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{centre.hours}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {activeNav === 'inspection' && (
                  <ManualPdiView
                    vehicles={vehicles}
                    selectedVehicleId={selectedVehicleId}
                    inspectorName={profile?.displayName || firebaseUser.displayName || 'Inspector'}
                    onCreateInspection={handleCreateInspection}
                    onReportGenerated={(report) => {
                      setSelectedReportId(report.id);
                      setActiveNav('reports');
                    }}
                    onGoToVehicles={() => setActiveNav('vehicles')}
                  />
                )}

                {activeNav === 'vehicles' && (
                  <VehiclesView
                    vehicles={vehicles}
                    selectedVehicleId={selectedVehicleId}
                    inspections={inspections}
                    maintenanceRecords={maintenanceRecords}
                    onSelectVehicle={(vid) => setSelectedVehicleId(vid)}
                    onAddVehicle={handleAddVehicle}
                    onUpdateVehicle={handleUpdateVehicle}
                    onDeleteVehicle={handleDeleteVehicle}
                    onStartInspectionForVehicle={(vid) => {
                      setSelectedVehicleId(vid);
                      setActiveNav('inspection');
                    }}
                  />
                )}

                {activeNav === 'reports' && (
                  <ReportsView
                    reports={inspections}
                    vehicles={vehicles}
                    selectedReportId={selectedReportId}
                    onSelectReport={setSelectedReportId}
                    onDeleteReport={handleDeleteInspection}
                  />
                )}

                {activeNav === 'maintenance' && (
                  <MaintenanceView
                    records={maintenanceRecords}
                    vehicles={vehicles}
                    onOpenModule={(mod) => setActiveQuickModule(mod)}
                    onAddRecord={handleAddMaintenance}
                    onDeleteRecord={handleDeleteMaintenance}
                  />
                )}

                {activeNav === 'centres' && (
                  <NearbyCentresView distanceUnit={profile?.distanceUnit || 'km'} />
                )}

                {activeNav === 'knowledge' && <KnowledgeBaseView />}

                {activeNav === 'settings' && profile && (
                  <SettingsAdminView
                    user={profile}
                    onUserUpdated={setProfile}
                    onBackupRestored={loadWorkspaceData}
                    onSignOut={handleSignOut}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Quick Action Module Drawer (Modules A-E) */}
      {activeQuickModule && (
        <QuickActionDrawer
          moduleId={activeQuickModule}
          vehicles={vehicles}
          selectedVehicleId={selectedVehicleId}
          existingRecords={maintenanceRecords}
          onClose={() => setActiveQuickModule(null)}
          onSaveItem={handleAddMaintenance}
        />
      )}

      {/* AI Diagnostic Assistant Modal */}
      {aiOpen && (
        <AiAssistantModal
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          vehicles={vehicles}
          selectedVehicleId={selectedVehicleId}
        />
      )}
    </div>
  );
}
