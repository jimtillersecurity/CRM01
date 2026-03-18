import {
  LeadStatus,
  LeadSource,
  OpportunityStatus,
  ActivityType,
  ActivityStatus,
  UserRole,
  ForecastCategory,
  QuotaPeriod,
  CustomFieldType,
  EntityType,
  NotificationType,
} from './enums';

// ---- Generic Wrappers ----

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  errors: string[];
}

export interface QueryParams {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDescending?: boolean;
  search?: string;
  [key: string]: unknown;
}

// ---- User ----

export interface User {
  id: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  teamId?: string;
  teamName?: string;
  avatarUrl?: string;
  createdAt: string;
  lastLoginAt?: string;
}

// ---- Lead ----

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  status: LeadStatus;
  source: LeadSource;
  score?: number;
  estimatedValue?: number;
  notes?: string;
  assignedToId?: string;
  assignedToName?: string;
  tags: Tag[];
  customFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  convertedAt?: string;
  convertedOpportunityId?: string;
  convertedContactId?: string;
}

export interface CreateLead {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  source: LeadSource;
  estimatedValue?: number;
  notes?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface UpdateLead {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  title?: string;
  status?: LeadStatus;
  source?: LeadSource;
  score?: number;
  estimatedValue?: number;
  notes?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface ConvertLeadRequest {
  leadId: string;
  createAccount: boolean;
  accountName?: string;
  createOpportunity: boolean;
  opportunityName?: string;
  opportunityStageId?: string;
  estimatedValue?: number;
  expectedCloseDate?: string;
}

// ---- Contact ----

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobilePhone?: string;
  title?: string;
  department?: string;
  accountId?: string;
  accountName?: string;
  mailingAddress?: Address;
  notes?: string;
  assignedToId?: string;
  assignedToName?: string;
  tags: Tag[];
  customFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContact {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobilePhone?: string;
  title?: string;
  department?: string;
  accountId?: string;
  mailingAddress?: Address;
  notes?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface UpdateContact {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  mobilePhone?: string;
  title?: string;
  department?: string;
  accountId?: string;
  mailingAddress?: Address;
  notes?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

// ---- Account ----

export interface Account {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  annualRevenue?: number;
  numberOfEmployees?: number;
  billingAddress?: Address;
  shippingAddress?: Address;
  description?: string;
  parentAccountId?: string;
  parentAccountName?: string;
  assignedToId?: string;
  assignedToName?: string;
  contactCount: number;
  opportunityCount: number;
  tags: Tag[];
  customFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccount {
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  annualRevenue?: number;
  numberOfEmployees?: number;
  billingAddress?: Address;
  shippingAddress?: Address;
  description?: string;
  parentAccountId?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface UpdateAccount {
  name?: string;
  industry?: string;
  website?: string;
  phone?: string;
  annualRevenue?: number;
  numberOfEmployees?: number;
  billingAddress?: Address;
  shippingAddress?: Address;
  description?: string;
  parentAccountId?: string;
  assignedToId?: string;
  tags?: string[];
}

// ---- Opportunity ----

export interface Opportunity {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  contactId?: string;
  contactName?: string;
  stageId: string;
  stageName: string;
  status: OpportunityStatus;
  amount: number;
  probability: number;
  weightedAmount: number;
  expectedCloseDate: string;
  actualCloseDate?: string;
  forecastCategory: ForecastCategory;
  description?: string;
  nextStep?: string;
  lossReason?: string;
  assignedToId?: string;
  assignedToName?: string;
  tags: Tag[];
  customFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOpportunity {
  name: string;
  accountId: string;
  contactId?: string;
  stageId: string;
  amount: number;
  expectedCloseDate: string;
  forecastCategory?: ForecastCategory;
  description?: string;
  nextStep?: string;
  assignedToId?: string;
  tags?: string[];
}

export interface UpdateOpportunity {
  name?: string;
  accountId?: string;
  contactId?: string;
  stageId?: string;
  status?: OpportunityStatus;
  amount?: number;
  expectedCloseDate?: string;
  forecastCategory?: ForecastCategory;
  description?: string;
  nextStep?: string;
  lossReason?: string;
  assignedToId?: string;
  tags?: string[];
}

// ---- Activity ----

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string;
  description?: string;
  status: ActivityStatus;
  dueDate?: string;
  completedAt?: string;
  relatedEntityType: EntityType;
  relatedEntityId: string;
  relatedEntityName: string;
  assignedToId?: string;
  assignedToName?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateActivity {
  type: ActivityType;
  subject: string;
  description?: string;
  status?: ActivityStatus;
  dueDate?: string;
  relatedEntityType: EntityType;
  relatedEntityId: string;
  assignedToId?: string;
}

// ---- Sales Stage ----

export interface SalesStage {
  id: string;
  name: string;
  probability: number;
  sortOrder: number;
  isActive: boolean;
  forecastCategory: ForecastCategory;
  color?: string;
  description?: string;
}

// ---- Quota ----

export interface Quota {
  id: string;
  userId: string;
  userName: string;
  period: QuotaPeriod;
  year: number;
  month?: number;
  quarter?: number;
  amount: number;
  attainedAmount: number;
  attainmentPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuota {
  userId: string;
  period: QuotaPeriod;
  year: number;
  month?: number;
  quarter?: number;
  amount: number;
}

// ---- Dashboard ----

export interface DashboardSummary {
  totalPipeline: number;
  weightedPipeline: number;
  winRate: number;
  avgDealSize: number;
  openOpportunities: number;
  closedWonThisPeriod: number;
  closedLostThisPeriod: number;
  newLeadsThisPeriod: number;
  conversionRate: number;
  recentActivities: Activity[];
}

export interface PipelineData {
  stageName: string;
  stageId: string;
  count: number;
  totalAmount: number;
  weightedAmount: number;
  color: string;
}

export interface ForecastData {
  category: ForecastCategory;
  count: number;
  totalAmount: number;
  weightedAmount: number;
}

export interface WaterfallData {
  period: string;
  newPipeline: number;
  movedForward: number;
  movedBackward: number;
  closedWon: number;
  closedLost: number;
  netChange: number;
}

// ---- Audit Log ----

export interface AuditLogEntry {
  id: string;
  entityType: EntityType;
  entityId: string;
  entityName: string;
  action: string;
  changes: Record<string, { oldValue: unknown; newValue: unknown }>;
  performedById: string;
  performedByName: string;
  performedAt: string;
  ipAddress?: string;
}

// ---- Notification ----

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

// ---- System Settings ----

export interface SystemSetting {
  key: string;
  value: string;
  description?: string;
  category: string;
  isEditable: boolean;
}

// ---- Custom Fields ----

export interface CustomField {
  id: string;
  entityType: EntityType;
  name: string;
  label: string;
  fieldType: CustomFieldType;
  isRequired: boolean;
  defaultValue?: string;
  options?: string[];
  sortOrder: number;
  isActive: boolean;
}

// ---- Picklist ----

export interface PicklistOption {
  id: string;
  listName: string;
  value: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
  color?: string;
}

// ---- Tag ----

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

// ---- Search ----

export interface SearchResult {
  entityType: EntityType;
  entityId: string;
  title: string;
  subtitle?: string;
  matchedField: string;
  score: number;
}

// ---- Report ----

export interface ReportDefinition {
  id: string;
  name: string;
  description?: string;
  entityType: EntityType;
  columns: string[];
  filters: ReportFilter[];
  groupBy?: string;
  sortBy?: string;
  sortDescending: boolean;
  createdById: string;
  createdByName: string;
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReportFilter {
  field: string;
  operator: string;
  value: string;
}

export interface ReportResult {
  columns: ReportColumn[];
  rows: Record<string, unknown>[];
  totalRows: number;
  summary?: Record<string, number>;
}

export interface ReportColumn {
  field: string;
  headerName: string;
  type: string;
  width?: number;
}

export {
  LeadStatus,
  LeadSource,
  OpportunityStatus,
  ActivityType,
  ActivityStatus,
  UserRole,
  ForecastCategory,
  QuotaPeriod,
  CustomFieldType,
  EntityType,
  NotificationType,
} from './enums';
