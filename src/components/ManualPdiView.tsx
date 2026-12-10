import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileSearch,
  Minus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  DEFAULT_PDI_CHECKLIST_TEMPLATE,
  PDI_STEP_CATEGORIES,
  SELF_PDI_SCENARIOS,
} from '../data/pdiCatalog.ts';
import { decodeIndianVin } from '../data/vinDecoder.ts';
import { apiFetch } from '../lib/api.ts';
import { compressImageFile, readVideoFile, type VideoUploadResult } from '../lib/imageUtils.ts';
import type {
  AiDiagnosticResponse,
  AiPdiReviewResponse,
  ChecklistItem,
  InspectionReport,
  Vehicle,
} from '../types/autopdi.ts';

interface ManualPdiViewProps {
  vehicles: Vehicle[];
  selectedVehicleId: number | null;
  inspectorName: string;
  onCreateInspection: (payload: {
    vehicleId: number;
    inspectionType: string;
    inspectorName: string;
    inspectionDate: string;
    odometerAtInspection: number;
    checklist: ChecklistItem[];
    recommendedActions: string;
  }) => Promise<InspectionReport>;
  onReportGenerated: (report: InspectionReport) => void;
  onGoToVehicles: () => void;
}

export function ManualPdiView({
  vehicles,
  selectedVehicleId,
  inspectorName,
  onCreateInspection,
  onReportGenerated,
  onGoToVehicles,
}: ManualPdiViewProps) {
  const [vehicleId, setVehicleId] = useState<number>(selectedVehicleId || vehicles[0]?.id || 0);
  const activeVehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

  const [inspectionType, setInspectionType] = useState('New Car Pre-Delivery (PDI)');
  const [inspectionDate, setInspectionDate] = useState(new Date().toISOString().slice(0, 10));
  const [odometer, setOdometer] = useState<number>(activeVehicle?.odometerKm ?? 0);
  const [customInspector, setCustomInspector] = useState(inspectorName);
  const [recommendedActions, setRecommendedActions] = useState('');

  const [stepIndex, setStepIndex] = useState(0);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    DEFAULT_PDI_CHECKLIST_TEMPLATE.map((item) => ({ ...item }))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Per-checkpoint inline AI & video state
  const [aiItemLoadingId, setAiItemLoadingId] = useState<string | null>(null);
  const [aiItemInsights, setAiItemInsights] = useState<Record<string, AiDiagnosticResponse>>({});
  const [aiItemErrors, setAiItemErrors] = useState<Record<string, string>>({});
  const [itemVideos, setItemVideos] = useState<Record<string, VideoUploadResult>>({});

  // VIN decoder state
  const [vinCheckInput, setVinCheckInput] = useState<string>(
    activeVehicle?.vin && activeVehicle.vin !== 'PENDING-VIN' ? activeVehicle.vin : ''
  );

  // Full AI PDI Review state
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [pdiReview, setPdiReview] = useState<AiPdiReviewResponse | null>(null);

  useEffect(() => {
    if (selectedVehicleId) {
      setVehicleId(selectedVehicleId);
      const v = vehicles.find((item) => item.id === selectedVehicleId);
      if (v) {
        setOdometer(v.odometerKm);
        setVinCheckInput(v.vin !== 'PENDING-VIN' ? v.vin : '');
      }
    }
  }, [selectedVehicleId, vehicles]);

  const activeScenario = useMemo(() => {
    if (inspectionType.includes('Used')) {
      return SELF_PDI_SCENARIOS.find((s) => s.id === 'used_car_audit') || SELF_PDI_SCENARIOS[0];
    }
    if (inspectionType.includes('EV') || activeVehicle?.fuelType === 'Electric') {
      return SELF_PDI_SCENARIOS.find((s) => s.id === 'ev_hybrid_pdi') || SELF_PDI_SCENARIOS[0];
    }
    if (inspectionType.includes('Two-Wheeler')) {
      return SELF_PDI_SCENARIOS.find((s) => s.id === 'two_wheeler_pdi') || SELF_PDI_SCENARIOS[0];
    }
    return SELF_PDI_SCENARIOS[0];
  }, [inspectionType, activeVehicle?.fuelType]);

  const decodedVin = useMemo(
    () => decodeIndianVin(vinCheckInput, activeVehicle?.manufacturer || ''),
    [vinCheckInput, activeVehicle?.manufacturer]
  );

  const currentCategory = PDI_STEP_CATEGORIES[stepIndex];
  const currentItems = useMemo(
    () => checklist.filter((item) => item.category === currentCategory),
    [checklist, currentCategory]
  );

  const summary = useMemo(() => {
    const passed = checklist.filter((i) => i.status === 'pass').length;
    const failed = checklist.filter((i) => i.status === 'fail').length;
    const na = checklist.filter((i) => i.status === 'na').length;
    const criticalFails = checklist.filter((i) => i.status === 'fail' && i.critical).length;
    return { total: checklist.length, passed, failed, na, criticalFails };
  }, [checklist]);

  const isHighOdoNewCar = inspectionType.includes('New Car') && odometer > 100;

  const updateItem = (id: string, patch: Partial<ChecklistItem>) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handlePhotoUpload = async (id: string, file?: File) => {
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, 900, 0.76);
      updateItem(id, { photoDataUrl: dataUrl });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process uploaded photo.');
    }
  };

  const handleVideoUpload = async (id: string, file?: File) => {
    if (!file) return;
    setError(null);
    try {
      const result = await readVideoFile(file);
      setItemVideos((prev) => {
        if (prev[id]?.previewUrl) URL.revokeObjectURL(prev[id].previewUrl);
        return { ...prev, [id]: result };
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process uploaded video clip.');
    }
  };

  const handleRemoveVideo = (id: string) => {
    setItemVideos((prev) => {
      if (prev[id]?.previewUrl) URL.revokeObjectURL(prev[id].previewUrl);
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleAskAiOnItem = async (item: ChecklistItem) => {
    setAiItemLoadingId(item.id);
    setAiItemErrors((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });

    try {
      const vehicleSummary = activeVehicle
        ? `${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model} ${activeVehicle.variant} (${activeVehicle.fuelType}, ${odometer} km)`
        : 'Indian Vehicle';

      const attachedVideo = itemVideos[item.id];
      let mediaBase64: string | undefined;
      let mediaMimeType: string | undefined;

      if (attachedVideo) {
        mediaBase64 = attachedVideo.base64;
        mediaMimeType = attachedVideo.mimeType;
      } else if (item.photoDataUrl) {
        const commaIdx = item.photoDataUrl.indexOf(',');
        if (commaIdx > 0) {
          const header = item.photoDataUrl.slice(5, commaIdx);
          mediaMimeType = header.split(';')[0] || 'image/jpeg';
          mediaBase64 = item.photoDataUrl.slice(commaIdx + 1);
        }
      }

      const isVideo = Boolean(attachedVideo);
      const promptText = isVideo
        ? `Inspect this video clip (visuals and audio) for checkpoint "${item.label}". ${
            item.remarks ? `Buyer observation: "${item.remarks}". ` : ''
          }What visual defects, abnormal sounds, or red flags do you observe, how do I verify physically, and should I ask the dealer to fix or hold delivery?`
        : mediaBase64
          ? `Inspect this photo for checkpoint "${item.label}". ${
              item.remarks ? `Buyer observation: "${item.remarks}". ` : ''
            }What possible defects or red flags are visible, how do I confirm physically, and should I ask the dealer to fix or hold delivery?`
          : `I am doing a self-PDI (${inspectionType}) without a PDI company. Give me the exact DIY inspection technique for checkpoint "${item.label}"${
              item.remarks ? ` (note: "${item.remarks}")` : ''
            }, specific tricks to catch on this model, and when to mark Fail.`;

      const res = await apiFetch<{ diagnosis: AiDiagnosticResponse }>('/api/ai/diagnose', {
        method: 'POST',
        body: JSON.stringify({
          queryType: isVideo ? 'video' : mediaBase64 ? 'photo' : 'component',
          vehicleId: activeVehicle?.id ?? null,
          vehicleSummary,
          scenario: inspectionType,
          checkpointLabel: `${item.category}: ${item.label}`,
          promptText,
          mediaBase64,
          mediaMimeType,
        }),
      });

      setAiItemInsights((prev) => ({ ...prev, [item.id]: res.diagnosis }));
    } catch (err: unknown) {
      setAiItemErrors((prev) => ({
        ...prev,
        [item.id]: err instanceof Error ? err.message : 'AI check failed.',
      }));
    } finally {
      setAiItemLoadingId(null);
    }
  };

  const handleRunFullPdiReview = async () => {
    if (!activeVehicle) return;
    setReviewLoading(true);
    setReviewError(null);
    try {
      const failedItems = checklist
        .filter((i) => i.status === 'fail')
        .map((i) => ({
          category: i.category,
          label: i.label,
          critical: i.critical,
          remarks: i.remarks,
        }));

      const remarkedItems = checklist
        .filter((i) => i.status !== 'fail' && i.remarks.trim().length > 0)
        .map((i) => ({
          category: i.category,
          label: i.label,
          status: i.status,
          remarks: i.remarks,
        }));

      const photos = checklist
        .filter((i) => Boolean(i.photoDataUrl))
        .slice(0, 3)
        .map((i) => ({
          label: `${i.category}: ${i.label}`,
          dataUrl: i.photoDataUrl!,
        }));

      const res = await apiFetch<{ review: AiPdiReviewResponse }>('/api/ai/pdi-review', {
        method: 'POST',
        body: JSON.stringify({
          vehicleSummary: `${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model} ${activeVehicle.variant} (${activeVehicle.fuelType})`,
          inspectionType,
          odometerAtInspection: odometer,
          vin: vinCheckInput || activeVehicle.vin,
          summaryCounts: summary,
          failedItems,
          remarkedItems,
          photos,
        }),
      });

      setPdiReview(res.review);
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : 'Unable to generate AI PDI verdict.');
    } finally {
      setReviewLoading(false);
    }
  };

  const applyAiVerdictToActions = () => {
    if (!pdiReview) return;
    const compiled = [
      `AI Self-PDI Guidance: ${pdiReview.deliveryGuidance} (${pdiReview.estimatedRectificationInr})`,
      ...pdiReview.dealerActionPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
    ].join('\n');
    setRecommendedActions((prev) => (prev.trim() ? `${prev.trim()}\n\n${compiled}` : compiled));
  };

  const handleReset = () => {
    Object.values(itemVideos).forEach((v) => {
      if (v.previewUrl) URL.revokeObjectURL(v.previewUrl);
    });
    setChecklist(DEFAULT_PDI_CHECKLIST_TEMPLATE.map((item) => ({ ...item })));
    setStepIndex(0);
    setRecommendedActions('');
    setPdiReview(null);
    setAiItemInsights({});
    setItemVideos({});
    setError(null);
  };

  const handleSubmit = async () => {
    if (!activeVehicle) {
      setError('Please select a vehicle first before running an inspection.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const report = await onCreateInspection({
        vehicleId: activeVehicle.id,
        inspectionType,
        inspectorName: customInspector.trim() || inspectorName,
        inspectionDate,
        odometerAtInspection: odometer,
        checklist,
        recommendedActions,
      });
      onReportGenerated(report);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit PDI inspection.');
    } finally {
      setSubmitting(false);
    }
  };

  if (vehicles.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-xl mx-auto mt-6">
        <ClipboardCheck className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h2 className="font-display text-xl font-bold text-slate-900 mt-4">
          Select a Vehicle to Start Your PDI Inspection
        </h2>
        <p className="text-sm text-slate-600 mt-2">
          Select your Indian car, SUV, EV, or two-wheeler first so your generated inspection report is linked accurately.
        </p>
        <button
          type="button"
          onClick={onGoToVehicles}
          className="mt-5 px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#132E54] cursor-pointer"
        >
          Select Vehicle
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Inspection Setup Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              AI-Guided Self Pre-Delivery Inspection (PDI)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Conduct your own dealership or used-car PDI without external inspection agencies — includes DIY guides, red flags, inline AI photo checks, and PDF reporting.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums">
            <span className="text-emerald-700 font-semibold">{summary.passed} Passed</span>
            <span className="text-red-600 font-semibold">{summary.failed} Failed</span>
            <span className="text-slate-500">{summary.na} N/A</span>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Reset Checklist
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Vehicle</label>
            <select
              value={activeVehicle?.id || ''}
              onChange={(e) => {
                const nextId = Number(e.target.value);
                setVehicleId(nextId);
                const nextVeh = vehicles.find((v) => v.id === nextId);
                if (nextVeh) {
                  setOdometer(nextVeh.odometerKm);
                  setVinCheckInput(nextVeh.vin !== 'PENDING-VIN' ? nextVeh.vin : '');
                }
              }}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.manufacturingYear} {v.manufacturer} {v.model} ({v.registrationNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Inspection Scenario
            </label>
            <select
              value={inspectionType}
              onChange={(e) => setInspectionType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option>New Car Pre-Delivery (PDI)</option>
              <option>Used Car Pre-Purchase Audit</option>
              <option>EV / Hybrid Pre-Delivery (PDI)</option>
              <option>Two-Wheeler Pre-Delivery Check</option>
              <option>Periodic Safety Inspection</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Inspector Name
            </label>
            <input
              type="text"
              value={customInspector}
              onChange={(e) => setCustomInspector(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Date</label>
              <input
                type="date"
                value={inspectionDate}
                onChange={(e) => setInspectionDate(e.target.value)}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Odometer (km)</label>
              <input
                type="number"
                min={0}
                value={odometer}
                onChange={(e) => setOdometer(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Scenario Watch-Outs & Odometer Alert */}
        <div className="mt-4 space-y-2.5">
          {isHighOdoNewCar && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>
                <strong>High Odometer Flag ({odometer} km):</strong> Brand-new stockyard cars in India typically read 5–80 km. Over 100 km may indicate road transfers or test-drive usage—ask the dealer for a written explanation or request another chassis.
              </span>
            </div>
          )}

          <div className="rounded-xl bg-[#F4F8FC] border border-[#DCE6F2] px-4 py-3 text-xs text-slate-700">
            <p className="font-semibold text-[#0B1F3A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>Self-PDI Briefing ({activeScenario.label}): {activeScenario.shortTip}</span>
            </p>
            <div className="mt-1.5 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-600">
              {activeScenario.watchOuts.map((tip, idx) => (
                <p key={idx}>• {tip}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7-Stage Stepper Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {PDI_STEP_CATEGORIES.map((category, idx) => {
            const catItems = checklist.filter((i) => i.category === category);
            const catFails = catItems.filter((i) => i.status === 'fail').length;
            const active = idx === stepIndex;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:bg-[#F4F8FC] hover:text-slate-900'
                }`}
              >
                <span className="tabular-nums">{idx + 1}.</span>
                <span>{category.replace(' Inspection', '')}</span>
                {catFails > 0 && (
                  <span
                    className={`text-[11px] font-mono-data ${
                      active ? 'text-red-300' : 'text-red-600'
                    }`}
                  >
                    ({catFails} fail)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Indian VIN Decoder Helper on Stage 7 (Document Verification) */}
      {currentCategory === 'Document Verification' && (
        <div className="bg-white border border-[#BFDBFE] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FileSearch className="w-4 h-4 text-[#2563EB]" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Instant Indian VIN / Chassis Manufacturing Date Decoder
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Enter the 17 to 21 character VIN stamped on the vehicle chassis/B-pillar (not just the invoice) to verify manufacturing year and month before releasing payment.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
            <div className="md:col-span-5">
              <input
                type="text"
                value={vinCheckInput}
                onChange={(e) => setVinCheckInput(e.target.value.toUpperCase())}
                placeholder="Paste 17–21 char VIN (e.g. MALBM51BLTM123456*A)"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl font-mono-data uppercase focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <p className="text-[11px] text-slate-500 mt-1">{decodedVin.plateLocationTip}</p>
            </div>
            <div className="md:col-span-7 rounded-xl bg-[#F4F8FC] border border-[#DCE6F2] p-3 text-xs space-y-1">
              {vinCheckInput.trim().length < 10 ? (
                <p className="text-slate-600">
                  Enter at least 10 characters (ideally full 17–21 chars) to decode manufacturing year and brand month logic.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold text-slate-900">
                    <span>Detected Brand: {decodedVin.detectedMake}</span>
                    <span>Year: {decodedVin.year || 'Unrecognized code'}</span>
                    {decodedVin.month && <span>Month: {decodedVin.month}</span>}
                  </div>
                  <p className="text-[11px] text-slate-600">{decodedVin.monthNote}</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Checklist Items for Active Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Stage {stepIndex + 1} of {PDI_STEP_CATEGORIES.length}: {currentCategory}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Follow the DIY check steps, snap photos or record short video clips of any suspicion, and tap AI Check for instant co-pilot guidance.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {currentItems.length} checkpoints
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {currentItems.map((item) => {
            const aiInsight = aiItemInsights[item.id];
            const aiError = aiItemErrors[item.id];
            const aiBusy = aiItemLoadingId === item.id;

            return (
              <div key={item.id} className="py-4 first:pt-2 last:pb-2 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.critical ? 'Safety / Delivery Critical Check' : 'Standard Quality Check'}
                    </div>
                    {(item.howToCheck || item.redFlag) && (
                      <div className="mt-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3 py-2 text-[11px] space-y-1">
                        {item.howToCheck && (
                          <p className="text-slate-700">
                            <strong className="text-[#0B1F3A]">DIY Check:</strong> {item.howToCheck}
                          </p>
                        )}
                        {item.redFlag && (
                          <p className="text-amber-800">
                            <strong>Watch Out:</strong> {item.redFlag}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Pass / Fail / N/A Toggle */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { status: 'pass' })}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        item.status === 'pass'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { status: 'fail' })}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        item.status === 'fail'
                          ? 'bg-red-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Fail</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { status: 'na' })}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        item.status === 'na'
                          ? 'bg-slate-700 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                      <span>N/A</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={item.remarks}
                    onChange={(e) => updateItem(item.id, { remarks: e.target.value })}
                    placeholder={
                      item.status === 'fail'
                        ? 'Describe defect observed (included in PDF report)...'
                        : 'Optional remarks or observations...'
                    }
                    className="flex-1 w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F8FC] hover:bg-[#EAF2FB] text-xs font-medium text-[#1E3A8A] cursor-pointer whitespace-nowrap">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{item.photoDataUrl ? 'Replace Photo' : 'Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(item.id, e.target.files?.[0])}
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F8FC] hover:bg-[#EAF2FB] text-xs font-medium text-[#1E3A8A] cursor-pointer whitespace-nowrap">
                      <Video className="w-3.5 h-3.5" />
                      <span>{itemVideos[item.id] ? 'Replace Video' : 'Video'}</span>
                      <input
                        type="file"
                        accept="video/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handleVideoUpload(item.id, e.target.files?.[0])}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={() => handleAskAiOnItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#132E54] text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                      <span>
                        {aiBusy
                          ? 'Checking...'
                          : itemVideos[item.id]
                            ? 'AI Inspect Video'
                            : item.photoDataUrl
                              ? 'AI Inspect Photo'
                              : 'Ask AI How'}
                      </span>
                    </button>
                  </div>
                </div>

                {(item.photoDataUrl || itemVideos[item.id]) && (
                  <div className="flex flex-wrap items-start gap-4 mt-1">
                    {item.photoDataUrl && (
                      <div className="relative inline-block">
                        <img
                          src={item.photoDataUrl}
                          alt={`Inspection attachment for ${item.label}`}
                          referrerPolicy="no-referrer"
                          className="h-24 w-36 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => updateItem(item.id, { photoDataUrl: undefined })}
                          aria-label="Remove photo"
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {itemVideos[item.id] && (
                      <div className="relative inline-block">
                        <video
                          src={itemVideos[item.id].previewUrl}
                          controls
                          playsInline
                          className="h-24 w-44 rounded-lg border border-slate-200 bg-black object-cover"
                        />
                        <p className="text-[10px] text-slate-500 mt-1">
                          {itemVideos[item.id].sizeMb} MB
                          {itemVideos[item.id].durationSec !== null
                            ? ` · ${itemVideos[item.id].durationSec}s`
                            : ''}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRemoveVideo(item.id)}
                          aria-label="Remove video"
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {aiError && (
                  <p className="text-xs text-red-600">{aiError}</p>
                )}

                {aiInsight && (
                  <div className="rounded-xl bg-[#EAF2FB] border border-[#BFDBFE] p-3.5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B1F3A] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>AI Co-Pilot Guidance ({aiInsight.urgency})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, {
                            remarks: item.remarks
                              ? `${item.remarks} | AI Note: ${aiInsight.summary}`
                              : aiInsight.summary,
                          })
                        }
                        className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Copy to Remarks
                      </button>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{aiInsight.summary}</p>
                    {aiInsight.recommendedActions.length > 0 && (
                      <ul className="space-y-1 text-slate-700 list-disc pl-4">
                        {aiInsight.recommendedActions.slice(0, 3).map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    )}
                    <p className="text-[11px] text-amber-900 bg-white/80 rounded-lg px-2.5 py-1.5 border border-amber-200">
                      {aiInsight.safetyNotice}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Stage Navigation */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Stage</span>
          </button>

          {stepIndex < PDI_STEP_CATEGORIES.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setStepIndex((i) => Math.min(PDI_STEP_CATEGORIES.length - 1, i + 1))
              }
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next Stage</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Final stage reached — run AI Pre-Delivery Verdict or generate PDF below</span>
            </span>
          )}
        </div>
      </div>

      {/* AI Full PDI Verdict & Dealer Negotiation Panel */}
      <div className="bg-white border border-[#BFDBFE] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>AI Pre-Delivery Verdict & Dealer Action Plan</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Let AI audit your {summary.total} checkpoints, odometer, VIN, and defect photos to highlight dealer action items and estimated ₹ rectification value before you sign delivery.
            </p>
          </div>
          <button
            type="button"
            disabled={reviewLoading}
            onClick={handleRunFullPdiReview}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{reviewLoading ? 'Reviewing PDI...' : 'Run AI Pre-Delivery Verdict'}</span>
          </button>
        </div>

        {reviewError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
            {reviewError}
          </div>
        )}

        {pdiReview && (
          <div className="rounded-xl bg-[#F4F8FC] border border-[#DCE6F2] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`font-bold text-sm ${
                  pdiReview.deliveryGuidance.includes('HOLD') ||
                  pdiReview.deliveryGuidance.includes('REJECT')
                    ? 'text-red-600'
                    : pdiReview.deliveryGuidance.includes('FIX')
                      ? 'text-amber-700'
                      : 'text-[#0B1F3A]'
                }`}
              >
                Guidance: {pdiReview.deliveryGuidance}
              </span>
              <span className="font-semibold text-slate-700 tabular-nums">
                Est. Rectification / Leverage: {pdiReview.estimatedRectificationInr}
              </span>
            </div>

            <p className="text-slate-700 leading-relaxed">{pdiReview.executiveSummary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                <p className="font-semibold text-slate-900">What to Demand Before Sign-Off</p>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {pdiReview.dealerActionPoints.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                <p className="font-semibold text-slate-900">Final Physical Double-Checks</p>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {pdiReview.missedChecksToDoubleCheck.map((chk, idx) => (
                    <li key={idx}>{chk}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-amber-900">{pdiReview.safetyDisclaimer}</p>
              <button
                type="button"
                onClick={applyAiVerdictToActions}
                className="px-3.5 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#132E54] text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                Include AI Plan in PDF Report
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Finalize & Generate Report Box */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex-1">
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Inspector Summary & Recommended Actions (Optional — auto-populated from failed items if blank)
          </label>
          <textarea
            rows={2}
            value={recommendedActions}
            onChange={(e) => setRecommendedActions(e.target.value)}
            placeholder="e.g., Request dealer touch-up on rear bumper scuff and verify wheel alignment before delivery sign-off..."
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="px-6 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Generating Report...' : 'Complete & Generate Smart Report'}
        </button>
      </div>
    </div>
  );
}
