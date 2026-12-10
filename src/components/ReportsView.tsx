import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Share2,
  Trash2,
  XCircle,
} from 'lucide-react';
import { downloadInspectionPdf } from '../lib/pdfReport.ts';
import type { InspectionReport, Vehicle } from '../types/autopdi.ts';

interface ReportsViewProps {
  reports: InspectionReport[];
  vehicles: Vehicle[];
  selectedReportId: number | null;
  onSelectReport: (id: number) => void;
  onDeleteReport: (id: number) => Promise<void>;
}

export function ReportsView({
  reports,
  vehicles,
  selectedReportId,
  onSelectReport,
  onDeleteReport,
}: ReportsViewProps) {
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const activeReport = reports.find((r) => r.id === selectedReportId) || reports[0] || null;
  const activeVehicle = activeReport
    ? vehicles.find((v) => v.id === activeReport.vehicleId)
    : undefined;

  const handleShare = async (report: InspectionReport, vehicle?: Vehicle) => {
    const vehicleLabel = vehicle
      ? `${vehicle.manufacturingYear} ${vehicle.manufacturer} ${vehicle.model} (${vehicle.registrationNumber})`
      : `Vehicle #${report.vehicleId}`;

    const summaryText = [
      `AutoPDI Inspection Report #PDI-${String(report.id).padStart(4, '0')}`,
      `Vehicle: ${vehicleLabel}`,
      `Date: ${report.inspectionDate} | Inspector: ${report.inspectorName}`,
      `Result: ${report.overallResult} (${report.passedItems}/${report.totalItems} passed, ${report.criticalIssuesCount} critical)`,
      `Recommended Actions: ${report.recommendedActions}`,
    ].join('\n');

    try {
      if (navigator.share) {
        await navigator.share({
          title: `AutoPDI Report — ${vehicleLabel}`,
          text: summaryText,
        });
        setShareFeedback('Report summary shared.');
      } else {
        await navigator.clipboard.writeText(summaryText);
        setShareFeedback('Report summary copied to clipboard.');
      }
    } catch {
      setShareFeedback('Unable to open share sheet; download the PDF instead.');
    }
    setTimeout(() => setShareFeedback(null), 3500);
  };

  if (reports.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
        <FileText className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
          No Inspection Reports Yet
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Complete a Manual PDI Inspection to generate a downloadable PDF report.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Report List */}
      <div className="lg:col-span-4 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Inspection Reports ({reports.length})
        </h2>
        <div className="space-y-2.5">
          {reports.map((rep) => {
            const veh = vehicles.find((v) => v.id === rep.vehicleId);
            const selected = activeReport?.id === rep.id;
            const resultColor =
              rep.overallResult === 'PASS'
                ? 'text-emerald-700'
                : rep.overallResult === 'FAIL'
                  ? 'text-red-600'
                  : 'text-amber-700';

            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => onSelectReport(rep.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#EAF2FB] border-[#2563EB]'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {veh
                      ? `${veh.manufacturingYear} ${veh.manufacturer} ${veh.model}`
                      : `Vehicle #${rep.vehicleId}`}
                  </p>
                  <span className={`text-xs font-bold shrink-0 ${resultColor}`}>
                    {rep.overallResult}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  #PDI-{String(rep.id).padStart(4, '0')} · {rep.inspectionDate} · {rep.passedItems}/
                  {rep.totalItems} passed
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Detailed Smart Inspection Report */}
      {activeReport && (
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="bg-[#0B1F3A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-blue-200 tabular-nums">
                Report #PDI-{String(activeReport.id).padStart(4, '0')} · {activeReport.inspectionDate}
              </div>
              <h3 className="font-display text-xl font-bold mt-1">
                {activeVehicle
                  ? `${activeVehicle.manufacturingYear} ${activeVehicle.manufacturer} ${activeVehicle.model} ${activeVehicle.variant}`
                  : `Vehicle #${activeReport.vehicleId}`}
              </h3>
              <p className="text-xs text-blue-100/80 mt-1">
                {activeReport.inspectionType} · Inspector: {activeReport.inspectorName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => downloadInspectionPdf(activeReport, activeVehicle)}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleShare(activeReport, activeVehicle)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteReport(activeReport.id)}
                aria-label="Delete inspection report"
                className="p-2 rounded-xl bg-white/10 hover:bg-red-600 text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {shareFeedback && (
              <div className="rounded-xl bg-[#EAF2FB] border border-[#BFDBFE] px-4 py-2.5 text-xs font-medium text-[#1E3A8A]">
                {shareFeedback}
              </div>
            )}

            {/* Vehicle & Result Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-[#F4F8FC] rounded-xl p-3.5 border border-[#E2ECF7]">
                <span className="text-xs text-slate-500 block">Overall Result</span>
                <span
                  className={`text-sm font-bold mt-1 block ${
                    activeReport.overallResult === 'PASS'
                      ? 'text-emerald-700'
                      : activeReport.overallResult === 'FAIL'
                        ? 'text-red-600'
                        : 'text-amber-700'
                  }`}
                >
                  {activeReport.overallResult}
                </span>
              </div>
              <div className="bg-[#F4F8FC] rounded-xl p-3.5 border border-[#E2ECF7]">
                <span className="text-xs text-slate-500 block">Total Items</span>
                <span className="text-lg font-bold text-slate-900 tabular-nums mt-0.5 block">
                  {activeReport.totalItems}
                </span>
              </div>
              <div className="bg-[#F4F8FC] rounded-xl p-3.5 border border-[#E2ECF7]">
                <span className="text-xs text-slate-500 block">Passed</span>
                <span className="text-lg font-bold text-emerald-700 tabular-nums mt-0.5 block">
                  {activeReport.passedItems}
                </span>
              </div>
              <div className="bg-[#F4F8FC] rounded-xl p-3.5 border border-[#E2ECF7]">
                <span className="text-xs text-slate-500 block">Failed</span>
                <span className="text-lg font-bold text-red-600 tabular-nums mt-0.5 block">
                  {activeReport.failedItems}
                </span>
              </div>
              <div className="bg-[#F4F8FC] rounded-xl p-3.5 border border-[#E2ECF7]">
                <span className="text-xs text-slate-500 block">Critical Issues</span>
                <span className="text-lg font-bold text-red-700 tabular-nums mt-0.5 block">
                  {activeReport.criticalIssuesCount}
                </span>
              </div>
            </div>

            {activeVehicle && (
              <div className="text-xs text-slate-600 font-mono-data flex flex-wrap gap-x-4 gap-y-1 pb-4 border-b border-slate-100">
                <span>Reg: {activeVehicle.registrationNumber}</span>
                <span>VIN: {activeVehicle.vin}</span>
                <span>Odometer: {activeReport.odometerAtInspection.toLocaleString()} km</span>
                <span>Fuel: {activeVehicle.fuelType}</span>
              </div>
            )}

            {/* Recommended Actions */}
            <div className="bg-[#F4F8FC] border border-[#DCE6F2] rounded-xl p-4">
              <h4 className="text-xs font-semibold text-[#0B1F3A]">Recommended Actions</h4>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                {activeReport.recommendedActions || 'No issues flagged during inspection.'}
              </p>
            </div>

            {/* Uploaded Photographs */}
            {activeReport.checklistJson.some((i) => i.photoDataUrl) && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3">
                  Uploaded Inspection Photographs
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeReport.checklistJson
                    .filter((i) => i.photoDataUrl)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                      >
                        <img
                          src={item.photoDataUrl}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-32 object-cover"
                        />
                        <p className="p-2 text-xs text-slate-600 truncate">{item.label}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Full Checklist Breakdown */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Checklist Verification</h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                {activeReport.checklistJson.map((item) => (
                  <div
                    key={item.id}
                    className="px-4 py-3 flex items-start justify-between gap-4 text-xs"
                  >
                    <div>
                      <span className="text-slate-500 font-medium">{item.category}</span>
                      <p className="text-slate-900 font-semibold mt-0.5">{item.label}</p>
                      {item.remarks && (
                        <p className="text-slate-600 mt-1">Remarks: {item.remarks}</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                        item.status === 'pass'
                          ? 'text-emerald-700'
                          : item.status === 'fail'
                            ? 'text-red-600'
                            : 'text-slate-500'
                      }`}
                    >
                      {item.status === 'pass' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {item.status === 'fail' && <XCircle className="w-3.5 h-3.5" />}
                      {item.status === 'na' && <AlertTriangle className="w-3.5 h-3.5" />}
                      <span>{item.status.toUpperCase()}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
