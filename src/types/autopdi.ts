export type NavSection =
  | 'home'
  | 'inspection'
  | 'vehicles'
  | 'reports'
  | 'maintenance'
  | 'centres'
  | 'knowledge'
  | 'settings';

export type QuickModuleId =
  | 'maintenance'
  | 'filters'
  | 'windscreen'
  | 'accessories'
  | 'lighting'
  | 'manual-pdi';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'inspector' | 'admin' | string;
  notificationsEnabled: boolean;
  defaultRegion: string;
  distanceUnit: 'km' | 'mi' | string;
  seededDemo: boolean;
  createdAt?: string | null;
}

export interface Vehicle {
  id: number;
  userId: number;
  manufacturer: string;
  model: string;
  variant: string;
  manufacturingYear: number;
  registrationNumber: string;
  vin: string;
  engineNumber: string;
  fuelType: string;
  odometerKm: number;
  healthStatus: 'Good' | 'Needs Attention' | 'Critical' | string;
  createdAt?: string | null;
}

export interface ChecklistItem {
  id: string;
  category: string;
  label: string;
  critical: boolean;
  status: 'pass' | 'fail' | 'na';
  remarks: string;
  photoDataUrl?: string;
  howToCheck?: string;
  redFlag?: string;
}

export interface InspectionReport {
  id: number;
  userId: number;
  vehicleId: number;
  inspectionType: string;
  inspectorName: string;
  inspectorEmail: string;
  inspectionDate: string;
  odometerAtInspection: number;
  totalItems: number;
  passedItems: number;
  failedItems: number;
  naItems: number;
  criticalIssuesCount: number;
  overallResult: 'PASS' | 'PASS WITH OBSERVATIONS' | 'FAIL' | string;
  recommendedActions: string;
  checklistJson: ChecklistItem[];
  createdAt?: string | null;
}

export interface MaintenanceRecord {
  id: number;
  userId: number;
  vehicleId: number;
  moduleType: 'maintenance' | 'filters' | 'windscreen' | 'accessories' | 'lighting' | string;
  componentName: string;
  status: 'Good' | 'Needs Attention' | 'Critical' | string;
  serviceDate: string;
  odometerKm: number;
  costEstimate: string;
  notes: string;
  recommendation: string;
  createdAt?: string | null;
}

export interface AiDiagnosticResponse {
  summary: string;
  possibleCauses: Array<{
    cause: string;
    likelihood: 'High' | 'Moderate' | 'Low' | string;
    explanation: string;
  }>;
  safetyNotice: string;
  recommendedActions: string[];
  urgency: 'Routine' | 'Inspect Soon' | 'Do Not Drive / Immediate Check' | string;
}

export interface AiPdiReviewResponse {
  deliveryGuidance:
    | 'HOLD DELIVERY / REJECT UNIT'
    | 'FIX BEFORE SIGN-OFF'
    | 'PROCEED WITH PHYSICAL CHECKS'
    | string;
  executiveSummary: string;
  dealerActionPoints: string[];
  estimatedRectificationInr: string;
  missedChecksToDoubleCheck: string[];
  safetyDisclaimer: string;
}

export interface AiConsultation {
  id: number;
  userId: number;
  vehicleId: number | null;
  queryType: 'photo' | 'video' | 'sound' | 'component' | string;
  promptText: string;
  hasImage: boolean;
  responseJson: AiDiagnosticResponse;
  createdAt?: string | null;
}

export interface ServiceCentre {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  rating: number;
  reviewCount: number;
  lat: number;
  lng: number;
  distanceKm?: number;
  mapsUri?: string;
  isDemo: boolean;
  services: string[];
}

export interface KnowledgeArticle {
  id: string;
  category: string;
  title: string;
  readTime: string;
  summary: string;
  points: string[];
}
