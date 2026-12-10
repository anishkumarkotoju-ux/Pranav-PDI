import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { updateUserProfile } from './src/db/users.ts';
import {
  createInspection,
  createMaintenanceRecord,
  createVehicle,
  deleteInspection,
  deleteMaintenanceRecord,
  deleteVehicle,
  exportUserBackup,
  getAdminOverview,
  getUserAiConsultations,
  getUserInspections,
  getUserMaintenance,
  getUserVehicles,
  restoreUserBackup,
  saveAiConsultation,
  seedStarterDemoForUser,
  updateVehicle,
} from './src/db/repository.ts';
import { runFullPdiReview, runVehicleDiagnostic } from './src/lib/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'autopdi' });
});

app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    if (!dbUser.seededDemo) {
      await seedStarterDemoForUser(dbUser.id, dbUser.email, dbUser.displayName);
      dbUser.seededDemo = true;
    }
    res.json({ user: dbUser });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to load profile';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    const { displayName, notificationsEnabled, defaultRegion, distanceUnit } = req.body ?? {};
    const updates: {
      displayName?: string;
      notificationsEnabled?: boolean;
      defaultRegion?: string;
      distanceUnit?: string;
    } = {};

    if (typeof displayName === 'string' && displayName.trim().length > 0) {
      updates.displayName = displayName.trim().slice(0, 80);
    }
    if (typeof notificationsEnabled === 'boolean') {
      updates.notificationsEnabled = notificationsEnabled;
    }
    if (typeof defaultRegion === 'string' && defaultRegion.trim().length > 0) {
      updates.defaultRegion = defaultRegion.trim().slice(0, 10);
    }
    if (distanceUnit === 'km' || distanceUnit === 'mi') {
      updates.distanceUnit = distanceUnit;
    }

    const updated = await updateUserProfile(dbUser.uid, updates);
    res.json({ user: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update settings';
    res.status(500).json({ error: message });
  }
});

app.get('/api/vehicles', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getUserVehicles(req.dbUser!.id);
    res.json({ vehicles: items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch vehicles';
    res.status(500).json({ error: message });
  }
});

app.post('/api/vehicles', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const manufacturer = String(body.manufacturer || '').trim();
    const model = String(body.model || '').trim();
    const registrationNumber = String(body.registrationNumber || '').trim() || 'NEW-PDI';
    const vin = String(body.vin || '').trim() || 'PENDING-VIN';
    const fuelType = String(body.fuelType || 'Petrol').trim();
    const manufacturingYear = Number(body.manufacturingYear);

    if (!manufacturer || !model || !Number.isFinite(manufacturingYear)) {
      return res.status(400).json({
        error: 'Manufacturer, model, and manufacturing year are required.',
      });
    }

    if (manufacturingYear < 1980 || manufacturingYear > 2030) {
      return res.status(400).json({ error: 'Manufacturing year must be between 1980 and 2030.' });
    }

    const vehicle = await createVehicle(req.dbUser!.id, {
      manufacturer: manufacturer.slice(0, 80),
      model: model.slice(0, 80),
      variant: String(body.variant || '').trim().slice(0, 80),
      manufacturingYear,
      registrationNumber: registrationNumber.toUpperCase().slice(0, 30),
      vin: vin.toUpperCase().slice(0, 40),
      engineNumber: String(body.engineNumber || '').trim().toUpperCase().slice(0, 40),
      fuelType: fuelType.slice(0, 20),
      odometerKm: Math.max(0, Number(body.odometerKm) || 0),
    });

    res.status(201).json({ vehicle });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create vehicle';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/vehicles/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const vehicleId = Number(req.params.id);
    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({ error: 'Invalid vehicle ID' });
    }

    const body = req.body ?? {};
    const updates: Record<string, string | number> = {};
    if (typeof body.manufacturer === 'string' && body.manufacturer.trim()) {
      updates.manufacturer = body.manufacturer.trim().slice(0, 80);
    }
    if (typeof body.model === 'string' && body.model.trim()) {
      updates.model = body.model.trim().slice(0, 80);
    }
    if (typeof body.variant === 'string') {
      updates.variant = body.variant.trim().slice(0, 80);
    }
    if (typeof body.registrationNumber === 'string' && body.registrationNumber.trim()) {
      updates.registrationNumber = body.registrationNumber.trim().toUpperCase().slice(0, 30);
    }
    if (typeof body.vin === 'string' && body.vin.trim()) {
      updates.vin = body.vin.trim().toUpperCase().slice(0, 40);
    }
    if (typeof body.engineNumber === 'string') {
      updates.engineNumber = body.engineNumber.trim().toUpperCase().slice(0, 40);
    }
    if (typeof body.fuelType === 'string' && body.fuelType.trim()) {
      updates.fuelType = body.fuelType.trim().slice(0, 20);
    }
    if (Number.isFinite(Number(body.manufacturingYear))) {
      updates.manufacturingYear = Number(body.manufacturingYear);
    }
    if (Number.isFinite(Number(body.odometerKm))) {
      updates.odometerKm = Math.max(0, Number(body.odometerKm));
    }

    const updated = await updateVehicle(req.dbUser!.id, vehicleId, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ vehicle: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update vehicle';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/vehicles/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const vehicleId = Number(req.params.id);
    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({ error: 'Invalid vehicle ID' });
    }
    const deleted = await deleteVehicle(req.dbUser!.id, vehicleId);
    if (!deleted) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ deleted: true, id: vehicleId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete vehicle';
    res.status(500).json({ error: message });
  }
});

app.get('/api/inspections', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getUserInspections(req.dbUser!.id);
    res.json({ inspections: items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch inspections';
    res.status(500).json({ error: message });
  }
});

app.post('/api/inspections', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const vehicleId = Number(body.vehicleId);
    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({ error: 'Please select a valid vehicle.' });
    }
    if (!Array.isArray(body.checklist) || body.checklist.length === 0) {
      return res.status(400).json({ error: 'Inspection checklist items are required.' });
    }

    const sanitizedChecklist = body.checklist.map((item: Record<string, unknown>) => {
      const status = item.status === 'fail' || item.status === 'na' ? item.status : 'pass';
      let photoDataUrl: string | undefined;
      if (typeof item.photoDataUrl === 'string' && item.photoDataUrl.startsWith('data:image/')) {
        if (item.photoDataUrl.length <= 2_500_000) {
          photoDataUrl = item.photoDataUrl;
        }
      }
      return {
        id: String(item.id || '').slice(0, 60),
        category: String(item.category || 'General').slice(0, 80),
        label: String(item.label || 'Checklist item').slice(0, 200),
        critical: Boolean(item.critical),
        status,
        remarks: String(item.remarks || '').slice(0, 500),
        ...(photoDataUrl ? { photoDataUrl } : {}),
      };
    });

    const inspection = await createInspection(req.dbUser!.id, {
      vehicleId,
      inspectionType: String(body.inspectionType || 'Pre-Delivery Inspection (PDI)').slice(0, 80),
      inspectorName: String(body.inspectorName || req.dbUser!.displayName).slice(0, 80),
      inspectorEmail: String(req.dbUser!.email).slice(0, 120),
      inspectionDate: String(body.inspectionDate || new Date().toISOString().slice(0, 10)).slice(0, 20),
      odometerAtInspection: Math.max(0, Number(body.odometerAtInspection) || 0),
      checklist: sanitizedChecklist,
      recommendedActions: typeof body.recommendedActions === 'string' ? body.recommendedActions.slice(0, 1000) : '',
    });

    res.status(201).json({ inspection });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save inspection report';
    const status = message.includes('Vehicle not found') ? 404 : 500;
    res.status(status).json({ error: message });
  }
});

app.delete('/api/inspections/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const inspectionId = Number(req.params.id);
    if (!Number.isInteger(inspectionId) || inspectionId <= 0) {
      return res.status(400).json({ error: 'Invalid inspection ID' });
    }
    const deleted = await deleteInspection(req.dbUser!.id, inspectionId);
    if (!deleted) {
      return res.status(404).json({ error: 'Inspection report not found' });
    }
    res.json({ deleted: true, id: inspectionId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete inspection';
    res.status(500).json({ error: message });
  }
});

app.get('/api/maintenance', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getUserMaintenance(req.dbUser!.id);
    res.json({ maintenanceRecords: items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch maintenance records';
    res.status(500).json({ error: message });
  }
});

app.post('/api/maintenance', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const vehicleId = Number(body.vehicleId);
    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({ error: 'Please select a valid vehicle.' });
    }
    const componentName = String(body.componentName || '').trim();
    if (!componentName) {
      return res.status(400).json({ error: 'Component name is required.' });
    }

    const allowedStatuses = new Set(['Good', 'Needs Attention', 'Critical']);
    const statusValue = allowedStatuses.has(String(body.status)) ? String(body.status) : 'Good';

    const record = await createMaintenanceRecord(req.dbUser!.id, {
      vehicleId,
      moduleType: String(body.moduleType || 'maintenance').slice(0, 30),
      componentName: componentName.slice(0, 80),
      status: statusValue,
      serviceDate: String(body.serviceDate || new Date().toISOString().slice(0, 10)).slice(0, 20),
      odometerKm: Math.max(0, Number(body.odometerKm) || 0),
      costEstimate: String(body.costEstimate || '').slice(0, 60),
      notes: String(body.notes || '').slice(0, 500),
      recommendation: String(body.recommendation || '').slice(0, 500),
    });

    res.status(201).json({ record });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save maintenance record';
    const status = message.includes('Vehicle not found') ? 404 : 500;
    res.status(status).json({ error: message });
  }
});

app.delete('/api/maintenance/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const recordId = Number(req.params.id);
    if (!Number.isInteger(recordId) || recordId <= 0) {
      return res.status(400).json({ error: 'Invalid record ID' });
    }
    const deleted = await deleteMaintenanceRecord(req.dbUser!.id, recordId);
    if (!deleted) {
      return res.status(404).json({ error: 'Maintenance record not found' });
    }
    res.json({ deleted: true, id: recordId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete maintenance record';
    res.status(500).json({ error: message });
  }
});

app.get('/api/ai/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const history = await getUserAiConsultations(req.dbUser!.id);
    res.json({ history });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch AI history';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/diagnose', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const promptText = String(body.promptText || '').trim();
    const queryType =
      body.queryType === 'photo' || body.queryType === 'video' || body.queryType === 'sound'
        ? body.queryType
        : 'component';
    const vehicleId = body.vehicleId ? Number(body.vehicleId) : null;
    const vehicleSummary = typeof body.vehicleSummary === 'string' ? body.vehicleSummary.slice(0, 200) : undefined;

    const rawMediaBase64 =
      typeof body.mediaBase64 === 'string' && body.mediaBase64.length > 0
        ? body.mediaBase64
        : typeof body.imageBase64 === 'string' && body.imageBase64.length > 0
          ? body.imageBase64
          : '';
    const rawMediaMime = String(body.mediaMimeType || body.imageMimeType || '').toLowerCase();

    if (!promptText && !rawMediaBase64) {
      return res.status(400).json({ error: 'Provide a description, question, photo, or video clip.' });
    }

    let mediaBase64: string | undefined;
    let mediaMimeType: string | undefined;
    const ALLOWED_VIDEO_MIMES = new Set([
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'video/3gpp',
      'video/mpeg',
      'video/x-m4v',
    ]);

    if (rawMediaBase64) {
      const isVideoUpload = rawMediaMime.startsWith('video/');
      if (isVideoUpload) {
        if (rawMediaBase64.length > 20_000_000) {
          return res.status(400).json({ error: 'Uploaded video clip exceeds 14 MB limit.' });
        }
        mediaMimeType = ALLOWED_VIDEO_MIMES.has(rawMediaMime) ? rawMediaMime : 'video/mp4';
      } else {
        if (rawMediaBase64.length > 6_000_000) {
          return res.status(400).json({ error: 'Uploaded photograph exceeds 4.5 MB limit.' });
        }
        mediaMimeType = rawMediaMime.startsWith('image/') ? rawMediaMime : 'image/jpeg';
      }
      mediaBase64 = rawMediaBase64;
    }

    const scenario = typeof body.scenario === 'string' ? body.scenario.slice(0, 120) : undefined;
    const checkpointLabel =
      typeof body.checkpointLabel === 'string' ? body.checkpointLabel.slice(0, 180) : undefined;

    const isVideo = Boolean(mediaMimeType?.startsWith('video/'));
    const diagnosis = await runVehicleDiagnostic({
      queryType: isVideo ? 'video' : queryType,
      promptText:
        promptText ||
        (isVideo
          ? 'Please inspect the uploaded vehicle inspection video clip (visuals and audio) and describe possible issues to verify physically.'
          : 'Please examine the uploaded vehicle inspection photograph and describe possible issues to inspect physically.'),
      vehicleSummary,
      scenario,
      checkpointLabel,
      mediaBase64,
      mediaMimeType,
    });

    const saved = await saveAiConsultation(req.dbUser!.id, {
      vehicleId,
      queryType: isVideo ? 'video' : queryType,
      promptText:
        promptText ||
        (isVideo ? 'Uploaded vehicle inspection video clip for evaluation' : 'Uploaded defect photograph for evaluation'),
      hasImage: Boolean(mediaBase64),
      responseJson: diagnosis,
    });

    res.json({ diagnosis, record: saved });
  } catch (error: unknown) {
    console.error('AI diagnostic failure:', error);
    const message = error instanceof Error ? error.message : 'AI diagnostic service unavailable.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/pdi-review', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const vehicleSummary = String(body.vehicleSummary || 'Indian Passenger Vehicle').slice(0, 220);
    const inspectionType = String(body.inspectionType || 'New Car Pre-Delivery (PDI)').slice(0, 100);
    const odometerAtInspection = Math.max(0, Number(body.odometerAtInspection) || 0);
    const vin = typeof body.vin === 'string' ? body.vin.trim().toUpperCase().slice(0, 30) : undefined;

    const summaryCounts = {
      total: Number(body.summaryCounts?.total) || 0,
      passed: Number(body.summaryCounts?.passed) || 0,
      failed: Number(body.summaryCounts?.failed) || 0,
      na: Number(body.summaryCounts?.na) || 0,
      criticalFails: Number(body.summaryCounts?.criticalFails) || 0,
    };

    const failedItems = Array.isArray(body.failedItems)
      ? body.failedItems.slice(0, 30).map((f: Record<string, unknown>) => ({
          category: String(f.category || '').slice(0, 60),
          label: String(f.label || '').slice(0, 180),
          critical: Boolean(f.critical),
          remarks: String(f.remarks || '').slice(0, 300),
        }))
      : [];

    const remarkedItems = Array.isArray(body.remarkedItems)
      ? body.remarkedItems.slice(0, 20).map((r: Record<string, unknown>) => ({
          category: String(r.category || '').slice(0, 60),
          label: String(r.label || '').slice(0, 180),
          status: String(r.status || 'pass').slice(0, 10),
          remarks: String(r.remarks || '').slice(0, 300),
        }))
      : [];

    const photos: Array<{ label: string; mimeType: string; base64: string }> = [];
    if (Array.isArray(body.photos)) {
      for (const p of body.photos.slice(0, 3) as Array<Record<string, unknown>>) {
        if (
          typeof p.dataUrl === 'string' &&
          p.dataUrl.startsWith('data:image/') &&
          p.dataUrl.length <= 2_500_000
        ) {
          const commaIdx = p.dataUrl.indexOf(',');
          if (commaIdx > 0) {
            const header = p.dataUrl.slice(5, commaIdx);
            const mimeType = header.split(';')[0] || 'image/jpeg';
            const base64 = p.dataUrl.slice(commaIdx + 1);
            photos.push({
              label: String(p.label || 'PDI Defect Photo').slice(0, 140),
              mimeType,
              base64,
            });
          }
        }
      }
    }

    const review = await runFullPdiReview({
      vehicleSummary,
      inspectionType,
      odometerAtInspection,
      vin,
      summaryCounts,
      failedItems,
      remarkedItems,
      photos,
    });

    res.json({ review });
  } catch (error: unknown) {
    console.error('AI PDI review failure:', error);
    const message = error instanceof Error ? error.message : 'AI PDI review failed.';
    res.status(502).json({ error: message });
  }
});

app.get('/api/backup/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const backup = await exportUserBackup(req.dbUser!.id);
    res.json(backup);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to export backup';
    res.status(500).json({ error: message });
  }
});

app.post('/api/backup/restore', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    if (!Array.isArray(body.vehicles)) {
      return res.status(400).json({ error: 'Invalid backup payload: vehicles array missing.' });
    }
    const result = await restoreUserBackup(req.dbUser!.id, body);
    res.json({ ok: true, ...result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to restore backup';
    res.status(500).json({ error: message });
  }
});

app.get('/api/admin/overview', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.dbUser?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Administrator access required.' });
    }
    const overview = await getAdminOverview();
    res.json(overview);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load admin overview';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AutoPDI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
