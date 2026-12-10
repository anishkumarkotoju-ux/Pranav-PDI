import { Car, CheckCircle2, ClipboardCheck, FileText, MapPin, ShieldCheck, Wrench } from 'lucide-react';

interface AuthGateProps {
  onSignIn: () => void;
  loading: boolean;
  error: string | null;
}

export function AuthGate({ onSignIn, loading, error }: AuthGateProps) {
  return (
    <div className="min-h-screen bg-[#F4F8FC] flex flex-col lg:flex-row">
      {/* Left Navy Automotive Brand Panel */}
      <div className="lg:w-[46%] bg-[#0B1F3A] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-white">AutoPDI</span>
              <p className="text-xs text-blue-200">Smart Vehicle Inspection & Maintenance</p>
            </div>
          </div>

          <h1 className="font-display text-3xl lg:text-4xl font-bold leading-tight mt-10 max-w-md text-balance">
            Inspect every vehicle with confidence before delivery.
          </h1>
          <p className="text-blue-100/85 text-sm lg:text-base mt-4 max-w-md leading-relaxed">
            Run structured 7-stage pre-delivery inspections, track vital fluids and filters, capture defect photos, download professional PDF reports, and locate verified PDI centres nearby.
          </p>

          <div className="mt-8 rounded-2xl overflow-hidden border border-white/15 bg-[#102A4C]">
            <img
              src="/src/assets/images/autopdi_vehicle_banner_1796318547798.jpg"
              alt="Modern crossover vehicle inside an AutoPDI inspection bay"
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover"
            />
          </div>
        </div>

        <div className="relative z-10 mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4 text-xs text-blue-100">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />
            <span>7-Stage PDI Checklist</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#60A5FA] shrink-0" />
            <span>Instant PDF Reports</span>
          </div>
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#60A5FA] shrink-0" />
            <span>Maintenance & Filters</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0" />
            <span>Nearby PDI Centres</span>
          </div>
        </div>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-14">
        <div className="w-full max-w-md bg-white border border-[#DCE6F2] rounded-2xl p-8 shadow-sm">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#1E40AF]">
            <Car className="w-4 h-4" />
            <span>Owner & Inspector Portal</span>
          </div>

          <h2 className="font-display text-2xl font-bold text-[#0F172A] mt-3">
            Sign in to AutoPDI
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Access your personal garage, cloud-synced inspection reports, maintenance records, and AI diagnostic assistant.
          </p>

          <div className="mt-6 space-y-3 text-sm text-slate-700 bg-[#F4F8FC] border border-[#E2ECF7] rounded-xl p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              <span>Multi-vehicle VIN, odometer & health tracking</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              <span>Starter demo vehicles & PDI reports ready on first sign-in</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              <span>Full JSON backup & recovery in Settings</span>
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={onSignIn}
            disabled={loading}
            className="mt-6 w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#FFFFFF"
                d="M21.35 11.1H12v2.92h5.35c-.24 1.38-1.02 2.55-2.18 3.33v2.77h3.52c2.06-1.9 3.26-4.7 3.26-8.02 0-.67-.06-1.33-.18-2z"
              />
              <path
                fill="#BFDBFE"
                d="M12 22c2.97 0 5.46-.98 7.28-2.66l-3.52-2.77c-.98.66-2.23 1.05-3.76 1.05-2.89 0-5.34-1.95-6.21-4.58H2.15v2.86C3.96 19.5 7.69 22 12 22z"
              />
              <path
                fill="#93C5FD"
                d="M5.79 13.04A6.01 6.01 0 0 1 5.47 11c0-.71.12-1.4.32-2.04V6.1H2.15A9.97 9.97 0 0 0 1 11c0 1.61.39 3.13 1.15 4.9l3.64-2.86z"
              />
              <path
                fill="#DBEAFE"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.69 1 3.96 3.5 2.15 7.1l3.64 2.86C6.66 7.33 9.11 5.38 12 5.38z"
              />
            </svg>
            <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <p className="mt-4 text-xs text-slate-500 text-center">
            Secured with Google Sign-In. Your vehicles and inspection reports remain private to your account.
          </p>
        </div>
      </div>
    </div>
  );
}
