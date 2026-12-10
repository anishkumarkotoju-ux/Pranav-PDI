import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aiConsultations,
  inspections,
  maintenanceRecords,
  users,
  vehicles,
  type AiDiagnosticResponse,
  type ChecklistItemRecord,
} from './schema.ts';

export async function seedStarterDemoForUser(userId: number, email: string, displayName: string) {
  try {
    const existingVehicles = await db
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(eq(vehicles.userId, userId))
      .limit(1);

    if (existingVehicles.length > 0) {
      await db.update(users).set({ seededDemo: true }).where(eq(users.id, userId));
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const lastWeek = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

    const insertedVehicles = await db
      .insert(vehicles)
      .values([
        {
          userId,
          manufacturer: 'Hyundai',
          model: 'Creta',
          variant: 'SX(O) IVT Petrol',
          manufacturingYear: 2026,
          registrationNumber: 'TS09GA4821',
          vin: 'MALPC813LSM642910',
          engineNumber: 'G4FLR419283',
          fuelType: 'Petrol',
          odometerKm: 42,
          healthStatus: 'Good',
        },
        {
          userId,
          manufacturer: 'Honda',
          model: 'City',
          variant: 'ZX e:HEV Hybrid',
          manufacturingYear: 2024,
          registrationNumber: 'KA03MR9014',
          vin: 'MAKGM6670RN114502',
          engineNumber: 'LEB1894021',
          fuelType: 'Hybrid',
          odometerKm: 18450,
          healthStatus: 'Needs Attention',
        },
      ])
      .returning();

    const creta = insertedVehicles[0];
    const city = insertedVehicles[1];

    const cretaChecklist: ChecklistItemRecord[] = [
      { id: 'ext-paint', category: 'Exterior Inspection', label: 'Body panels & paint finish uniformity (no swirls/scratches)', critical: false, status: 'pass', remarks: 'Factory gloss uniform across all panels' },
      { id: 'ext-gaps', category: 'Exterior Inspection', label: 'Door, bonnet & boot panel gaps and flush alignment', critical: false, status: 'pass', remarks: 'Even 3.5mm shut lines verified' },
      { id: 'ext-glass', category: 'Exterior Inspection', label: 'Windscreen, windows & ORVM glass free of chips/distortion', critical: true, status: 'pass', remarks: 'OEM Saint-Gobain markings verified' },
      { id: 'int-seat', category: 'Interior Inspection', label: 'Seats, upholstery, roof liner & dashboard trim condition', critical: false, status: 'pass', remarks: 'Protective wraps intact, zero stains' },
      { id: 'int-ac', category: 'Interior Inspection', label: 'Climate control cooling, vents & cabin blower speed', critical: false, status: 'pass', remarks: 'Cooled to 8.4°C at center vent within 3 min' },
      { id: 'eng-oil', category: 'Engine Bay Inspection', label: 'Engine oil level & clarity (no leaks or sludge)', critical: true, status: 'pass', remarks: 'Clean golden oil at full mark' },
      { id: 'eng-coolant', category: 'Engine Bay Inspection', label: 'Coolant & brake fluid levels within MIN/MAX marks', critical: true, status: 'pass', remarks: 'At MAX cold fill level' },
      { id: 'tyre-tread', category: 'Tyre Inspection', label: 'Tyre tread depth, sidewall integrity & DOT manufacture week', critical: true, status: 'pass', remarks: 'DOT 1826 across all 4 wheels + spare' },
      { id: 'elec-lights', category: 'Electrical Inspection', label: 'Headlights, high/low beam, indicators, brake & reverse lights', critical: true, status: 'pass', remarks: 'All LED arrays functioning normally' },
      { id: 'road-brake', category: 'Road Test', label: 'Braking linearity, steering centering & suspension noise', critical: true, status: 'pass', remarks: 'Smooth yard drive, zero pulls or rattles' },
      { id: 'doc-vin', category: 'Document Verification', label: 'VIN / Chassis & Engine number match invoice and Form 22', critical: true, status: 'pass', remarks: 'Matched etched chassis plate and Form 22' },
    ];

    const cityChecklist: ChecklistItemRecord[] = [
      { id: 'ext-paint', category: 'Exterior Inspection', label: 'Body panels & paint finish uniformity (no swirls/scratches)', critical: false, status: 'pass', remarks: 'Clean finish, minor stone chip on front bumper lip' },
      { id: 'ext-glass', category: 'Exterior Inspection', label: 'Windscreen, windows & ORVM glass free of chips/distortion', critical: true, status: 'pass', remarks: 'Clear visibility, wiper rubber slightly dry' },
      { id: 'eng-oil', category: 'Engine Bay Inspection', label: 'Engine oil level & clarity (no leaks or sludge)', critical: true, status: 'pass', remarks: 'Service due in 1,500 km' },
      { id: 'tyre-tread', category: 'Tyre Inspection', label: 'Tyre tread depth, sidewall integrity & DOT manufacture week', critical: true, status: 'fail', remarks: 'Front-left tyre tread at 2.8mm with slight outer shoulder wear; alignment recommended' },
      { id: 'elec-lights', category: 'Electrical Inspection', label: 'Headlights, high/low beam, indicators, brake & reverse lights', critical: true, status: 'pass', remarks: 'All exterior and cabin lights operational' },
      { id: 'road-brake', category: 'Road Test', label: 'Braking linearity, steering centering & suspension noise', critical: true, status: 'pass', remarks: 'Mild pull to left above 60 km/h consistent with front alignment observation' },
      { id: 'doc-vin', category: 'Document Verification', label: 'VIN / Chassis & Engine number match RC & insurance', critical: true, status: 'pass', remarks: 'RC, PUC, and comprehensive policy verified' },
    ];

    await db.insert(inspections).values([
      {
        userId,
        vehicleId: creta.id,
        inspectionType: 'New Car Pre-Delivery (PDI)',
        inspectorName: displayName,
        inspectorEmail: email,
        inspectionDate: today,
        odometerAtInspection: 42,
        totalItems: cretaChecklist.length,
        passedItems: cretaChecklist.length,
        failedItems: 0,
        naItems: 0,
        criticalIssuesCount: 0,
        overallResult: 'PASS',
        recommendedActions: 'Cleared for dealership delivery. Re-check tyre pressure (33 PSI) prior to highway drive.',
        checklistJson: cretaChecklist,
      },
      {
        userId,
        vehicleId: city.id,
        inspectionType: 'Periodic 20,000 km Audit',
        inspectorName: displayName,
        inspectorEmail: email,
        inspectionDate: lastWeek,
        odometerAtInspection: 18450,
        totalItems: cityChecklist.length,
        passedItems: 6,
        failedItems: 1,
        naItems: 0,
        criticalIssuesCount: 1,
        overallResult: 'FAIL',
        recommendedActions: 'Perform 4-wheel alignment and tyre rotation/replacement for front-left tyre before long trips.',
        checklistJson: cityChecklist,
      },
    ]);

    await db.insert(maintenanceRecords).values([
      {
        userId,
        vehicleId: creta.id,
        moduleType: 'maintenance',
        componentName: 'Engine oil',
        status: 'Good',
        serviceDate: today,
        odometerKm: 42,
        costEstimate: '₹0 (Factory Fill)',
        notes: '0W-20 synthetic factory fill verified during PDI',
        recommendation: 'First inspection at 1,000 km; replace every 10,000 km or 12 months.',
      },
      {
        userId,
        vehicleId: city.id,
        moduleType: 'maintenance',
        componentName: 'Tyres',
        status: 'Critical',
        serviceDate: lastWeek,
        odometerKm: 18450,
        costEstimate: '₹6,500 - ₹11,500',
        notes: 'Front-left outer shoulder wear detected (2.8mm remaining)',
        recommendation: 'Schedule wheel alignment & balancing immediately and inspect front tyre pair.',
      },
      {
        userId,
        vehicleId: city.id,
        moduleType: 'filters',
        componentName: 'Cabin air filter',
        status: 'Needs Attention',
        serviceDate: lastWeek,
        odometerKm: 18450,
        costEstimate: '₹550 - ₹1,300',
        notes: 'Reduced airflow on fan speed 2',
        recommendation: 'Replace activated carbon cabin filter every 10,000 km.',
      },
      {
        userId,
        vehicleId: creta.id,
        moduleType: 'windscreen',
        componentName: 'Wiper blades',
        status: 'Good',
        serviceDate: today,
        odometerKm: 42,
        costEstimate: '₹500 - ₹1,200',
        notes: 'Clean sweep without streaking',
        recommendation: 'Inspect rubber edges every 6 months.',
      },
      {
        userId,
        vehicleId: creta.id,
        moduleType: 'accessories',
        componentName: 'Spare tyre',
        status: 'Good',
        serviceDate: today,
        odometerKm: 42,
        costEstimate: 'Included',
        notes: 'Inflated to 36 PSI; jack and lug spanner secured in boot well',
        recommendation: 'Check spare tyre pressure quarterly.',
      },
      {
        userId,
        vehicleId: creta.id,
        moduleType: 'lighting',
        componentName: 'Headlights',
        status: 'Good',
        serviceDate: today,
        odometerKm: 42,
        costEstimate: 'Warranty',
        notes: 'Beam cut-off aligned correctly',
        recommendation: 'Verify aim after heavy load or suspension work.',
      },
    ]);

    await db.update(users).set({ seededDemo: true }).where(eq(users.id, userId));
  } catch (error) {
    console.error('Error seeding starter demo data:', error);
    throw new Error('Failed to initialize starter vehicle records.', { cause: error });
  }
}

export async function getUserVehicles(userId: number) {
  try {
    return await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.userId, userId))
      .orderBy(desc(vehicles.createdAt));
  } catch (error) {
    console.error('Failed to fetch vehicles:', error);
    throw new Error('Database error while fetching vehicles.', { cause: error });
  }
}

export async function createVehicle(
  userId: number,
  data: {
    manufacturer: string;
    model: string;
    variant: string;
    manufacturingYear: number;
    registrationNumber: string;
    vin: string;
    engineNumber: string;
    fuelType: string;
    odometerKm: number;
    healthStatus?: string;
  }
) {
  try {
    const result = await db
      .insert(vehicles)
      .values({
        userId,
        ...data,
        healthStatus: data.healthStatus || 'Good',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create vehicle:', error);
    throw new Error('Database error while adding vehicle.', { cause: error });
  }
}

export async function updateVehicle(
  userId: number,
  vehicleId: number,
  data: Partial<{
    manufacturer: string;
    model: string;
    variant: string;
    manufacturingYear: number;
    registrationNumber: string;
    vin: string;
    engineNumber: string;
    fuelType: string;
    odometerKm: number;
    healthStatus: string;
  }>
) {
  try {
    const result = await db
      .update(vehicles)
      .set(data)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to update vehicle:', error);
    throw new Error('Database error while updating vehicle.', { cause: error });
  }
}

export async function deleteVehicle(userId: number, vehicleId: number) {
  try {
    const result = await db
      .delete(vehicles)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete vehicle:', error);
    throw new Error('Database error while deleting vehicle.', { cause: error });
  }
}

export async function getUserInspections(userId: number) {
  try {
    return await db
      .select()
      .from(inspections)
      .where(eq(inspections.userId, userId))
      .orderBy(desc(inspections.createdAt));
  } catch (error) {
    console.error('Failed to fetch inspections:', error);
    throw new Error('Database error while fetching inspection reports.', { cause: error });
  }
}

export async function createInspection(
  userId: number,
  data: {
    vehicleId: number;
    inspectionType: string;
    inspectorName: string;
    inspectorEmail: string;
    inspectionDate: string;
    odometerAtInspection: number;
    checklist: ChecklistItemRecord[];
    recommendedActions?: string;
  }
) {
  try {
    const ownedVehicle = await db
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.userId, userId)))
      .limit(1);

    if (ownedVehicle.length === 0) {
      throw new Error('Vehicle not found or access denied.');
    }

    const totalItems = data.checklist.length;
    const passedItems = data.checklist.filter((i) => i.status === 'pass').length;
    const failedItems = data.checklist.filter((i) => i.status === 'fail').length;
    const naItems = data.checklist.filter((i) => i.status === 'na').length;
    const criticalIssuesCount = data.checklist.filter((i) => i.status === 'fail' && i.critical).length;

    let overallResult: 'PASS' | 'PASS WITH OBSERVATIONS' | 'FAIL' = 'PASS';
    if (criticalIssuesCount > 0 || failedItems >= 3) {
      overallResult = 'FAIL';
    } else if (failedItems > 0) {
      overallResult = 'PASS WITH OBSERVATIONS';
    }

    const autoRecommendations =
      data.recommendedActions?.trim() ||
      (failedItems === 0
        ? 'All inspected items passed. Proceed with delivery and follow manufacturer maintenance intervals.'
        : data.checklist
            .filter((i) => i.status === 'fail')
            .map((i) => `${i.label}${i.remarks ? `: ${i.remarks}` : ''}`)
            .join(' | '));

    const result = await db
      .insert(inspections)
      .values({
        userId,
        vehicleId: data.vehicleId,
        inspectionType: data.inspectionType,
        inspectorName: data.inspectorName,
        inspectorEmail: data.inspectorEmail,
        inspectionDate: data.inspectionDate,
        odometerAtInspection: data.odometerAtInspection,
        totalItems,
        passedItems,
        failedItems,
        naItems,
        criticalIssuesCount,
        overallResult,
        recommendedActions: autoRecommendations,
        checklistJson: data.checklist,
      })
      .returning();

    const newHealth =
      overallResult === 'FAIL' ? 'Critical' : overallResult === 'PASS WITH OBSERVATIONS' ? 'Needs Attention' : 'Good';

    await db
      .update(vehicles)
      .set({
        odometerKm: Math.max(ownedVehicle[0].odometerKm, data.odometerAtInspection),
        healthStatus: newHealth,
      })
      .where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.userId, userId)));

    return result[0];
  } catch (error) {
    console.error('Failed to create inspection:', error);
    if (error instanceof Error && error.message.includes('Vehicle not found')) {
      throw error;
    }
    throw new Error('Database error while saving inspection report.', { cause: error });
  }
}

export async function deleteInspection(userId: number, inspectionId: number) {
  try {
    const result = await db
      .delete(inspections)
      .where(and(eq(inspections.id, inspectionId), eq(inspections.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete inspection:', error);
    throw new Error('Database error while deleting inspection.', { cause: error });
  }
}

export async function getUserMaintenance(userId: number) {
  try {
    return await db
      .select()
      .from(maintenanceRecords)
      .where(eq(maintenanceRecords.userId, userId))
      .orderBy(desc(maintenanceRecords.createdAt));
  } catch (error) {
    console.error('Failed to fetch maintenance records:', error);
    throw new Error('Database error while fetching maintenance records.', { cause: error });
  }
}

export async function createMaintenanceRecord(
  userId: number,
  data: {
    vehicleId: number;
    moduleType: string;
    componentName: string;
    status: string;
    serviceDate: string;
    odometerKm: number;
    costEstimate: string;
    notes: string;
    recommendation: string;
  }
) {
  try {
    const ownedVehicle = await db
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.userId, userId)))
      .limit(1);

    if (ownedVehicle.length === 0) {
      throw new Error('Vehicle not found or access denied.');
    }

    const result = await db
      .insert(maintenanceRecords)
      .values({
        userId,
        ...data,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to create maintenance record:', error);
    if (error instanceof Error && error.message.includes('Vehicle not found')) {
      throw error;
    }
    throw new Error('Database error while saving maintenance record.', { cause: error });
  }
}

export async function deleteMaintenanceRecord(userId: number, recordId: number) {
  try {
    const result = await db
      .delete(maintenanceRecords)
      .where(and(eq(maintenanceRecords.id, recordId), eq(maintenanceRecords.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete maintenance record:', error);
    throw new Error('Database error while deleting maintenance record.', { cause: error });
  }
}

export async function getUserAiConsultations(userId: number) {
  try {
    return await db
      .select()
      .from(aiConsultations)
      .where(eq(aiConsultations.userId, userId))
      .orderBy(desc(aiConsultations.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Failed to fetch AI consultations:', error);
    throw new Error('Database error while fetching diagnostic history.', { cause: error });
  }
}

export async function saveAiConsultation(
  userId: number,
  data: {
    vehicleId?: number | null;
    queryType: string;
    promptText: string;
    hasImage: boolean;
    responseJson: AiDiagnosticResponse;
  }
) {
  try {
    const result = await db
      .insert(aiConsultations)
      .values({
        userId,
        vehicleId: data.vehicleId ?? null,
        queryType: data.queryType,
        promptText: data.promptText,
        hasImage: data.hasImage,
        responseJson: data.responseJson,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to save AI consultation:', error);
    throw new Error('Database error while saving AI consultation.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
    const [vehicleCount] = await db.select({ count: sql<number>`count(*)::int` }).from(vehicles);
    const [inspectionCount] = await db.select({ count: sql<number>`count(*)::int` }).from(inspections);
    const [maintenanceCount] = await db.select({ count: sql<number>`count(*)::int` }).from(maintenanceRecords);

    const recentUsers = await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        defaultRegion: users.defaultRegion,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(15);

    const recentInspections = await db
      .select({
        id: inspections.id,
        inspectionType: inspections.inspectionType,
        inspectorName: inspections.inspectorName,
        inspectionDate: inspections.inspectionDate,
        overallResult: inspections.overallResult,
        passedItems: inspections.passedItems,
        failedItems: inspections.failedItems,
        criticalIssuesCount: inspections.criticalIssuesCount,
      })
      .from(inspections)
      .orderBy(desc(inspections.createdAt))
      .limit(20);

    return {
      totals: {
        users: userCount?.count ?? 0,
        vehicles: vehicleCount?.count ?? 0,
        inspections: inspectionCount?.count ?? 0,
        maintenanceRecords: maintenanceCount?.count ?? 0,
      },
      recentUsers,
      recentInspections,
    };
  } catch (error) {
    console.error('Failed to fetch admin overview:', error);
    throw new Error('Database error while loading admin overview.', { cause: error });
  }
}

export async function exportUserBackup(userId: number) {
  try {
    const [userRow] = await db
      .select({
        email: users.email,
        displayName: users.displayName,
        defaultRegion: users.defaultRegion,
        distanceUnit: users.distanceUnit,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    const userVehicles = await getUserVehicles(userId);
    const userInspections = await getUserInspections(userId);
    const userMaintenance = await getUserMaintenance(userId);

    return {
      schemaVersion: 'autopdi-v1',
      exportedAt: new Date().toISOString(),
      profile: userRow,
      vehicles: userVehicles,
      inspections: userInspections,
      maintenanceRecords: userMaintenance,
    };
  } catch (error) {
    console.error('Failed to export user backup:', error);
    throw new Error('Database error while generating backup archive.', { cause: error });
  }
}

export async function restoreUserBackup(
  userId: number,
  backup: {
    vehicles: Array<{
      id?: number;
      manufacturer: string;
      model: string;
      variant?: string;
      manufacturingYear: number;
      registrationNumber: string;
      vin: string;
      engineNumber?: string;
      fuelType: string;
      odometerKm?: number;
      healthStatus?: string;
    }>;
    maintenanceRecords?: Array<{
      vehicleId?: number;
      moduleType: string;
      componentName: string;
      status: string;
      serviceDate: string;
      odometerKm?: number;
      costEstimate?: string;
      notes?: string;
      recommendation?: string;
    }>;
  }
) {
  try {
    const idMap: Record<number, number> = {};
    let restoredVehicles = 0;
    let restoredMaintenance = 0;

    for (const v of backup.vehicles.slice(0, 50)) {
      const inserted = await db
        .insert(vehicles)
        .values({
          userId,
          manufacturer: String(v.manufacturer).slice(0, 80),
          model: String(v.model).slice(0, 80),
          variant: String(v.variant || '').slice(0, 80),
          manufacturingYear: Number(v.manufacturingYear) || 2024,
          registrationNumber: String(v.registrationNumber).slice(0, 30),
          vin: String(v.vin).slice(0, 40),
          engineNumber: String(v.engineNumber || '').slice(0, 40),
          fuelType: String(v.fuelType || 'Petrol').slice(0, 20),
          odometerKm: Math.max(0, Number(v.odometerKm) || 0),
          healthStatus: String(v.healthStatus || 'Good').slice(0, 30),
        })
        .returning();
      if (v.id !== undefined && inserted[0]) {
        idMap[v.id] = inserted[0].id;
      }
      restoredVehicles++;
    }

    const fallbackVehicleId = Object.values(idMap)[0];
    if (backup.maintenanceRecords && fallbackVehicleId) {
      for (const m of backup.maintenanceRecords.slice(0, 100)) {
        const mappedVehicleId = (m.vehicleId !== undefined && idMap[m.vehicleId]) || fallbackVehicleId;
        await db.insert(maintenanceRecords).values({
          userId,
          vehicleId: mappedVehicleId,
          moduleType: String(m.moduleType || 'maintenance').slice(0, 30),
          componentName: String(m.componentName).slice(0, 80),
          status: String(m.status || 'Good').slice(0, 30),
          serviceDate: String(m.serviceDate || new Date().toISOString().slice(0, 10)).slice(0, 20),
          odometerKm: Math.max(0, Number(m.odometerKm) || 0),
          costEstimate: String(m.costEstimate || '').slice(0, 60),
          notes: String(m.notes || '').slice(0, 500),
          recommendation: String(m.recommendation || '').slice(0, 500),
        });
        restoredMaintenance++;
      }
    }

    return { restoredVehicles, restoredMaintenance };
  } catch (error) {
    console.error('Failed to restore user backup:', error);
    throw new Error('Database error while restoring backup.', { cause: error });
  }
}
