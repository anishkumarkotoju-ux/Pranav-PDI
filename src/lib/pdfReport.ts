import { jsPDF } from 'jspdf';
import type { InspectionReport, Vehicle } from '../types/autopdi.ts';

export function downloadInspectionPdf(report: InspectionReport, vehicle?: Vehicle) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  let y = 0;

  // Navy header banner
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('AutoPDI', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Smart Vehicle Pre-Delivery & Maintenance Inspection Report', margin, 54);

  // Result pill in header
  const resultColor =
    report.overallResult === 'PASS'
      ? [22, 163, 74]
      : report.overallResult === 'PASS WITH OBSERVATIONS'
        ? [217, 119, 6]
        : [220, 38, 38];

  doc.setFillColor(resultColor[0], resultColor[1], resultColor[2]);
  doc.roundedRect(pageWidth - margin - 165, 24, 165, 34, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(report.overallResult, pageWidth - margin - 82.5, 45, { align: 'center' });

  y = 108;

  // Vehicle & Inspector Info Block
  doc.setFillColor(244, 248, 252);
  doc.setDrawColor(214, 228, 242);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 112, 6, 6, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const vehicleTitle = vehicle
    ? `${vehicle.manufacturingYear} ${vehicle.manufacturer} ${vehicle.model} ${vehicle.variant}`.trim()
    : `Vehicle ID #${report.vehicleId}`;
  doc.text(vehicleTitle, margin + 14, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  const col1X = margin + 14;
  const col2X = margin + 275;

  doc.text(`Registration: ${vehicle?.registrationNumber || 'N/A'}`, col1X, y + 44);
  doc.text(`VIN / Chassis: ${vehicle?.vin || 'N/A'}`, col1X, y + 60);
  doc.text(`Engine No.: ${vehicle?.engineNumber || 'N/A'}`, col1X, y + 76);
  doc.text(`Fuel / Odometer: ${vehicle?.fuelType || 'N/A'} · ${report.odometerAtInspection.toLocaleString()} km`, col1X, y + 92);

  doc.text(`Report ID: #PDI-${String(report.id).padStart(4, '0')}`, col2X, y + 44);
  doc.text(`Inspection Date: ${report.inspectionDate}`, col2X, y + 60);
  doc.text(`Inspection Type: ${report.inspectionType}`, col2X, y + 76);
  doc.text(`Inspector: ${report.inspectorName}`, col2X, y + 92);

  y += 130;

  // Summary metrics row
  const metrics = [
    { label: 'Total Items', value: String(report.totalItems), color: [15, 23, 42] },
    { label: 'Passed', value: String(report.passedItems), color: [22, 163, 74] },
    { label: 'Failed', value: String(report.failedItems), color: [220, 38, 38] },
    { label: 'Critical Issues', value: String(report.criticalIssuesCount), color: [185, 28, 28] },
  ];
  const boxW = (pageWidth - margin * 2 - 24) / 4;
  metrics.forEach((m, idx) => {
    const bx = margin + idx * (boxW + 8);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(bx, y, boxW, 50, 5, 5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, bx + 10, y + 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(m.color[0], m.color[1], m.color[2]);
    doc.text(m.value, bx + 10, y + 39);
  });

  y += 68;

  const safePdfText = (input: string) =>
    input.replace(/₹\s*/g, 'Rs. ').replace(/[^\x20-\x7E\n\r\t]/g, ' ');

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 44) {
      doc.addPage();
      y = 44;
    }
  };

  // Recommended Actions
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 31, 58);
  doc.text('Recommended Actions & AI Guidance', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const recLines: string[] = doc.splitTextToSize(
    safePdfText(report.recommendedActions || 'No outstanding defects logged.'),
    pageWidth - margin * 2
  );
  for (const line of recLines) {
    ensureSpace(14);
    doc.text(line, margin, y);
    y += 13;
  }
  y += 12;

  // Checklist Items Table
  ensureSpace(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 31, 58);
  doc.text('Detailed Checklist Breakdown', margin, y);
  y += 12;

  for (const item of report.checklistJson) {
    const labelLines = doc.splitTextToSize(item.label, 280);
    const remarkLines = item.remarks ? doc.splitTextToSize(`Remarks: ${item.remarks}`, 460) : [];
    const rowHeight = Math.max(24, labelLines.length * 12 + remarkLines.length * 11 + 12);
    ensureSpace(rowHeight);

    doc.setDrawColor(232, 238, 245);
    doc.line(margin, y, pageWidth - margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(item.category, margin, y + 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(labelLines, margin + 125, y + 14);

    const statusText = item.status === 'pass' ? 'PASS' : item.status === 'fail' ? 'FAIL' : 'N/A';
    if (item.status === 'pass') doc.setTextColor(22, 163, 74);
    else if (item.status === 'fail') doc.setTextColor(220, 38, 38);
    else doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.text(statusText, pageWidth - margin, y + 14, { align: 'right' });

    if (remarkLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(remarkLines, margin + 125, y + 14 + labelLines.length * 12);
    }

    y += rowHeight;
  }

  // Uploaded Photos Section
  const photoItems = report.checklistJson.filter((i) => i.photoDataUrl);
  if (photoItems.length > 0) {
    ensureSpace(180);
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(11, 31, 58);
    doc.text(`Inspection Photographs (${photoItems.length})`, margin, y);
    y += 14;

    let colIdx = 0;
    const imgW = 240;
    const imgH = 150;
    for (const item of photoItems.slice(0, 6)) {
      if (colIdx === 0) ensureSpace(imgH + 34);
      const px = margin + colIdx * (imgW + 25);
      try {
        if (item.photoDataUrl) {
          doc.addImage(item.photoDataUrl, 'JPEG', px, y, imgW, imgH);
        }
      } catch {
        doc.setDrawColor(203, 213, 225);
        doc.rect(px, y, imgW, imgH);
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(item.label.slice(0, 48), px, y + imgH + 12);

      colIdx++;
      if (colIdx >= 2) {
        colIdx = 0;
        y += imgH + 28;
      }
    }
  }

  const safeReg = (vehicle?.registrationNumber || `vehicle-${report.vehicleId}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`AutoPDI_Report_${safeReg}_${report.inspectionDate}.pdf`);
}
