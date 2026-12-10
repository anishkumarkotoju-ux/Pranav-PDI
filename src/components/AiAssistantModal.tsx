import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { SELF_PDI_SCENARIOS, type SelfPdiScenario } from '../data/pdiCatalog.ts';
import { apiFetch } from '../lib/api.ts';
import { compressImageFile, readVideoFile } from '../lib/imageUtils.ts';
import type { AiConsultation, AiDiagnosticResponse, Vehicle } from '../types/autopdi.ts';

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
  vehicles: Vehicle[];
  selectedVehicleId: number | null;
}

export function AiAssistantModal({
  open,
  onClose,
  vehicles,
  selectedVehicleId,
}: AiAssistantModalProps) {
  const [queryType, setQueryType] = useState<'photo' | 'video' | 'sound' | 'component'>('photo');
  const [vehicleId, setVehicleId] = useState<number>(selectedVehicleId || vehicles[0]?.id || 0);
  const [selectedScenario, setSelectedScenario] = useState<SelfPdiScenario | null>(
    SELF_PDI_SCENARIOS[0]
  );
  const [promptText, setPromptText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');

  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoBase64, setVideoBase64] = useState<string | null>(null);
  const [videoMimeType, setVideoMimeType] = useState<string>('video/mp4');
  const [videoMeta, setVideoMeta] = useState<{
    fileName: string;
    sizeMb: string;
    durationSec: number | null;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiDiagnosticResponse | null>(null);
  const [history, setHistory] = useState<AiConsultation[]>([]);

  useEffect(() => {
    if (!open) return;
    setVehicleId(selectedVehicleId || vehicles[0]?.id || 0);
    apiFetch<{ history: AiConsultation[] }>('/api/ai/history')
      .then((res) => setHistory(res.history))
      .catch(() => {});
  }, [open, selectedVehicleId, vehicles]);

  useEffect(() => {
    return () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview);
    };
  }, [videoPreview]);

  if (!open) return null;

  const activeVehicle = vehicles.find((v) => v.id === vehicleId);

  const clearVideo = () => {
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoPreview(null);
    setVideoBase64(null);
    setVideoMeta(null);
  };

  const handleSelectScenario = (sc: SelfPdiScenario) => {
    setSelectedScenario(sc);
    setQueryType(sc.queryType);
    setPromptText(sc.promptTemplate);
    setError(null);
  };

  const handleImagePick = async (file?: File) => {
    if (!file) return;
    setError(null);
    try {
      const { dataUrl, base64, mimeType } = await compressImageFile(file, 960, 0.8);
      clearVideo();
      setImagePreview(dataUrl);
      setImageBase64(base64);
      setImageMimeType(mimeType);
      setQueryType('photo');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleVideoPick = async (file?: File) => {
    if (!file) return;
    setError(null);
    try {
      const res = await readVideoFile(file);
      if (videoPreview) URL.revokeObjectURL(videoPreview);
      setImagePreview(null);
      setImageBase64(null);
      setVideoPreview(res.previewUrl);
      setVideoBase64(res.base64);
      setVideoMimeType(res.mimeType);
      setVideoMeta({
        fileName: res.fileName,
        sizeMb: res.sizeMb,
        durationSec: res.durationSec,
      });
      setQueryType('video');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process video clip.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeMediaBase64 = videoBase64 || imageBase64;
    const activeMediaMime = videoBase64 ? videoMimeType : imageMimeType;

    if (!promptText.trim() && !activeMediaBase64) {
      setError(
        'Please describe the sound/question, choose a PDI scenario, or upload a defect photo or short video clip.'
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const vehicleSummary = activeVehicle
        ? `${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model} ${activeVehicle.variant} (${activeVehicle.fuelType}, ${activeVehicle.odometerKm} km)`
        : undefined;

      const data = await apiFetch<{
        diagnosis: AiDiagnosticResponse;
        record: AiConsultation;
      }>('/api/ai/diagnose', {
        method: 'POST',
        body: JSON.stringify({
          queryType,
          vehicleId: activeVehicle?.id ?? null,
          vehicleSummary,
          scenario: selectedScenario?.label,
          promptText: promptText.trim(),
          mediaBase64: activeMediaBase64 || undefined,
          mediaMimeType: activeMediaBase64 ? activeMediaMime : undefined,
        }),
      });

      setResult(data.diagnosis);
      setHistory((prev) => [data.record, ...prev]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Diagnostic request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">AutoPDI Self-Inspection AI Co-Pilot</h2>
              <p className="text-xs text-blue-200">
                Perform your own complete PDI without third-party agencies — photo, video, sound &amp; scenario guidance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Mandatory Safety Disclaimer */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Diagnostic Guidance Only:</strong> This AI Co-Pilot lists <em>possible</em> causes and physical DIY checks. It cannot confirm mechanical safety or replace physical verification from a photograph or description alone.
            </span>
          </div>

          {/* Self-PDI Scenario Quick-Pick Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Choose Your Self-PDI Scenario</span>
              </h3>
              <span className="text-[11px] text-slate-500">Tap any scenario to load DIY checks</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {SELF_PDI_SCENARIOS.map((sc) => {
                const active = selectedScenario?.id === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(sc)}
                    className={`px-2.5 py-2 rounded-xl border text-left text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                        : 'bg-[#F4F8FC] border-[#DCE6F2] text-slate-700 hover:border-[#2563EB]'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>

            {selectedScenario && (
              <div className="rounded-xl bg-[#EAF2FB] border border-[#BFDBFE] p-3.5 text-xs text-[#1E3A8A] space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{selectedScenario.label}: {selectedScenario.shortTip}</span>
                </p>
                <ul className="space-y-1 pl-5 list-disc text-[11px] text-slate-700">
                  {selectedScenario.watchOuts.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Query Mode Tabs */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setQueryType('photo')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    queryType === 'photo'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Defect Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQueryType('video')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    queryType === 'video'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Video Clip</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQueryType('sound')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    queryType === 'sound'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Unusual Sound</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQueryType('component')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    queryType === 'component'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>DIY PDI Guide / Q&amp;A</span>
                </button>
              </div>

              {vehicles.length > 0 && (
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value={0}>General Vehicle Query</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.manufacturingYear} {v.manufacturer} {v.model}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {queryType === 'photo' && (
              <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-[#F4F8FC] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-900">
                    Snap or upload a defect, panel gap, tyre DOT code, engine leak, or cluster photo
                  </p>
                  <p className="mt-0.5">Automatically compressed for fast stockyard evaluation.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-xs font-semibold text-white cursor-pointer inline-flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Take Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleImagePick(e.target.files?.[0])}
                    />
                  </label>
                  <label className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer">
                    <span>{imagePreview ? 'Change File' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImagePick(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            )}

            {queryType === 'video' && (
              <div className="border border-dashed border-[#93C5FD] rounded-xl p-4 bg-[#F4F8FC] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-900">
                    Record or upload a short video clip (max 14 MB, ~10–25 sec)
                  </p>
                  <p className="mt-0.5">
                    Great for engine idle &amp; knocking sounds, exhaust smoke, walkaround panel gaps, ignition warning lights, or wiper/light tests.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-xs font-semibold text-white cursor-pointer inline-flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" />
                    <span>Record Video</span>
                    <input
                      type="file"
                      accept="video/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleVideoPick(e.target.files?.[0])}
                    />
                  </label>
                  <label className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer">
                    <span>{videoPreview ? 'Change Video' : 'Upload Video'}</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleVideoPick(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            )}

            {imagePreview && (
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Uploaded vehicle defect preview"
                  referrerPolicy="no-referrer"
                  className="h-32 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImageBase64(null);
                  }}
                  className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-red-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {videoPreview && (
              <div className="relative inline-block">
                <video
                  src={videoPreview}
                  controls
                  playsInline
                  className="h-44 max-w-full rounded-xl border border-slate-200 bg-black"
                />
                {videoMeta && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    {videoMeta.fileName} · {videoMeta.sizeMb} MB
                    {videoMeta.durationSec !== null ? ` · ${videoMeta.durationSec}s` : ''}
                  </p>
                )}
                <button
                  type="button"
                  onClick={clearVideo}
                  aria-label="Remove video"
                  className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-red-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <div>
              <textarea
                rows={3}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder={
                  queryType === 'video'
                    ? 'Tell AI what to focus on in the video (e.g., cold start rattle, exhaust smoke at rev, flickering headlight, or paint swirl)...'
                    : queryType === 'sound'
                      ? 'Describe the sound, when it happens (e.g., high-pitched squeal during light braking, or clunk over speed bumps)...'
                      : queryType === 'photo'
                        ? 'Describe what you see or where the photo was taken (e.g., panel gap on rear door, tyre DOT code, or warning light)...'
                        : 'Ask how to inspect any part yourself, verify documents/VIN, or negotiate with the dealer...'
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Analyzing...' : 'Run AI Self-PDI Check'}</span>
              </button>
            </div>
          </form>

          {/* Diagnostic Result */}
          {result && (
            <div className="border border-slate-200 rounded-2xl p-5 bg-[#F4F8FC] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Preliminary Assessment (Possible Causes & Checks)
                </h3>
                <span
                  className={`text-xs font-bold ${
                    result.urgency.includes('Immediate')
                      ? 'text-red-600'
                      : result.urgency.includes('Soon')
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  Urgency: {result.urgency}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-600">
                  Possible Explanations (Requires Physical Verification)
                </h4>
                {result.possibleCauses.map((cause, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900">{cause.cause}</span>
                      <span className="text-xs font-semibold text-[#1E40AF]">
                        {cause.likelihood} likelihood
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{cause.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-600">
                  DIY Physical Checks & Dealer Actions
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.recommendedActions.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                {result.safetyNotice}
              </div>
            </div>
          )}

          {/* Previous History */}
          {history.length > 0 && (
            <div className="pt-2 border-t border-slate-200">
              <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                Recent Consultations ({history.length})
              </h4>
              <div className="space-y-2">
                {history.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setResult(item.responseJson)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.promptText}
                      </p>
                      <p className="text-[11px] text-slate-500 capitalize mt-0.5">
                        {item.queryType} · {item.responseJson.urgency}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#2563EB] shrink-0">View</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
