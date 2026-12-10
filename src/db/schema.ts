import { relations } from 'drizzle-orm';
import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export interface ChecklistItemRecord {
  id: string;
  category: string;
  label: string;
  critical: boolean;
  status: 'pass' | 'fail' | 'na';
  remarks: string;
  photoDataUrl?: string;
}

export interface AiDiagnosticResponse {
  summary: string;
  possibleCauses: Array<{
    cause: string;
    likelihood: 'High' | 'Moderate' | 'Low';
    explanation: string;
  }>;
  safetyNotice: string;
  recommendedActions: string[];
  urgency: 'Routine' | 'Inspect Soon' | 'Do Not Drive / Immediate Check';
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('Vehicle Owner'),
  role: text('role').notNull().default('owner'),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
  defaultRegion: text('default_region').notNull().default('IN'),
  distanceUnit: text('distance_unit').notNull().default('km'),
  seededDemo: boolean('seeded_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  manufacturer: text('manufacturer').notNull(),
  model: text('model').notNull(),
  variant: text('variant').notNull().default(''),
  manufacturingYear: integer('manufacturing_year').notNull(),
  registrationNumber: text('registration_number').notNull(),
  vin: text('vin').notNull(),
  engineNumber: text('engine_number').notNull().default(''),
  fuelType: text('fuel_type').notNull(),
  odometerKm: integer('odometer_km').notNull().default(0),
  healthStatus: text('health_status').notNull().default('Good'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inspections = pgTable('inspections', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  vehicleId: integer('vehicle_id')
    .references(() => vehicles.id, { onDelete: 'cascade' })
    .notNull(),
  inspectionType: text('inspection_type').notNull().default('Pre-Delivery Inspection (PDI)'),
  inspectorName: text('inspector_name').notNull(),
  inspectorEmail: text('inspector_email').notNull().default(''),
  inspectionDate: text('inspection_date').notNull(),
  odometerAtInspection: integer('odometer_at_inspection').notNull().default(0),
  totalItems: integer('total_items').notNull(),
  passedItems: integer('passed_items').notNull(),
  failedItems: integer('failed_items').notNull(),
  naItems: integer('na_items').notNull().default(0),
  criticalIssuesCount: integer('critical_issues_count').notNull().default(0),
  overallResult: text('overall_result').notNull(),
  recommendedActions: text('recommended_actions').notNull().default(''),
  checklistJson: jsonb('checklist_json').$type<ChecklistItemRecord[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const maintenanceRecords = pgTable('maintenance_records', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  vehicleId: integer('vehicle_id')
    .references(() => vehicles.id, { onDelete: 'cascade' })
    .notNull(),
  moduleType: text('module_type').notNull(),
  componentName: text('component_name').notNull(),
  status: text('status').notNull(),
  serviceDate: text('service_date').notNull(),
  odometerKm: integer('odometer_km').notNull().default(0),
  costEstimate: text('cost_estimate').notNull().default(''),
  notes: text('notes').notNull().default(''),
  recommendation: text('recommendation').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const aiConsultations = pgTable('ai_consultations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  vehicleId: integer('vehicle_id').references(() => vehicles.id, { onDelete: 'set null' }),
  queryType: text('query_type').notNull(),
  promptText: text('prompt_text').notNull(),
  hasImage: boolean('has_image').notNull().default(false),
  responseJson: jsonb('response_json').$type<AiDiagnosticResponse>().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  vehicles: many(vehicles),
  inspections: many(inspections),
  maintenanceRecords: many(maintenanceRecords),
  aiConsultations: many(aiConsultations),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  owner: one(users, {
    fields: [vehicles.userId],
    references: [users.id],
  }),
  inspections: many(inspections),
  maintenanceRecords: many(maintenanceRecords),
}));

export const inspectionsRelations = relations(inspections, ({ one }) => ({
  owner: one(users, {
    fields: [inspections.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [inspections.vehicleId],
    references: [vehicles.id],
  }),
}));

export const maintenanceRecordsRelations = relations(maintenanceRecords, ({ one }) => ({
  owner: one(users, {
    fields: [maintenanceRecords.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [maintenanceRecords.vehicleId],
    references: [vehicles.id],
  }),
}));
