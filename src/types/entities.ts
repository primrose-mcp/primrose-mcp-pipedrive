/**
 * CRM Entity Types
 *
 * Standard data structures for CRM entities.
 * Map your CRM's specific fields to these types in the client.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return */
  limit?: number;
  /** Cursor for pagination (CRM-specific format) */
  cursor?: string;
  /** Offset for offset-based pagination */
  offset?: number;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Cursor for next page */
  nextCursor?: string;
}

// =============================================================================
// Search
// =============================================================================

export interface SearchParams extends PaginationParams {
  /** Search query string */
  query?: string;
  /** Filters to apply */
  filters?: SearchFilter[];
  /** Sort field */
  sortBy?: string;
  /** Sort direction */
  sortOrder?: 'asc' | 'desc';
}

export interface SearchFilter {
  /** Field to filter on */
  field: string;
  /** Filter operator */
  operator: FilterOperator;
  /** Filter value */
  value: unknown;
}

export type FilterOperator =
  | 'eq'
  | 'neq'
  | 'lt'
  | 'lte'
  | 'gt'
  | 'gte'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'in'
  | 'not_in'
  | 'is_null'
  | 'is_not_null';

// =============================================================================
// Contact
// =============================================================================

export interface Contact {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  mobilePhone?: string;
  title?: string;
  department?: string;
  companyId?: string;
  companyName?: string;
  lifecycleStage?: string;
  source?: string;
  status?: string;
  address?: Address;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: string;
  customFields?: Record<string, unknown>;
}

export interface ContactCreateInput {
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  title?: string;
  companyId?: string;
  source?: string;
  customFields?: Record<string, unknown>;
}

export interface ContactUpdateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  title?: string;
  companyId?: string;
  customFields?: Record<string, unknown>;
}

// =============================================================================
// Company
// =============================================================================

export interface Company {
  id: string;
  name: string;
  domain?: string;
  website?: string;
  industry?: string;
  description?: string;
  numberOfEmployees?: number;
  annualRevenue?: number;
  revenueCurrency?: string;
  type?: string;
  lifecycleStage?: string;
  phone?: string;
  address?: Address;
  linkedInUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: string;
  customFields?: Record<string, unknown>;
}

export interface CompanyCreateInput {
  name: string;
  domain?: string;
  industry?: string;
  description?: string;
  numberOfEmployees?: number;
  type?: string;
  phone?: string;
  address?: Partial<Address>;
  customFields?: Record<string, unknown>;
}

export interface CompanyUpdateInput {
  name?: string;
  domain?: string;
  industry?: string;
  description?: string;
  numberOfEmployees?: number;
  type?: string;
  phone?: string;
  address?: Partial<Address>;
  customFields?: Record<string, unknown>;
}

// =============================================================================
// Deal / Opportunity
// =============================================================================

export interface Deal {
  id: string;
  name: string;
  amount?: number;
  currency?: string;
  stage?: string;
  stageId?: string;
  pipelineId?: string;
  pipelineName?: string;
  probability?: number;
  closeDate?: string;
  status?: DealStatus;
  type?: string;
  source?: string;
  description?: string;
  companyId?: string;
  companyName?: string;
  contactIds?: string[];
  closeReason?: string;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: string;
  customFields?: Record<string, unknown>;
}

export type DealStatus = 'open' | 'won' | 'lost';

export interface DealCreateInput {
  name: string;
  amount?: number;
  currency?: string;
  stageId?: string;
  pipelineId?: string;
  closeDate?: string;
  companyId?: string;
  contactIds?: string[];
  customFields?: Record<string, unknown>;
}

export interface DealUpdateInput {
  name?: string;
  amount?: number;
  currency?: string;
  stageId?: string;
  closeDate?: string;
  status?: DealStatus;
  closeReason?: string;
  customFields?: Record<string, unknown>;
}

// =============================================================================
// Pipeline
// =============================================================================

export interface Pipeline {
  id: string;
  name: string;
  stages: PipelineStage[];
  isDefault?: boolean;
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  probability?: number;
  isClosed?: boolean;
  isWon?: boolean;
}

// =============================================================================
// Activity
// =============================================================================

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string;
  body?: string;
  status?: ActivityStatus;
  dueDate?: string;
  completedDate?: string;
  durationMinutes?: number;
  activityDate?: string;
  contactIds?: string[];
  companyId?: string;
  dealId?: string;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: string;
  customFields?: Record<string, unknown>;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'task' | 'note' | 'other';
export type ActivityStatus = 'pending' | 'completed' | 'cancelled';

export interface ActivityCreateInput {
  type: ActivityType;
  subject: string;
  body?: string;
  dueDate?: string;
  contactIds?: string[];
  companyId?: string;
  dealId?: string;
  customFields?: Record<string, unknown>;
}

// =============================================================================
// Common
// =============================================================================

export interface Address {
  street?: string;
  street2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

// =============================================================================
// Lead
// =============================================================================

export interface Lead {
  id: string; // UUID format
  title: string;
  ownerId?: number;
  personId?: number;
  organizationId?: number;
  value?: { amount: number; currency: string };
  expectedCloseDate?: string;
  isArchived?: boolean;
  wasSeen?: boolean;
  sourceId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeadCreateInput {
  title: string;
  ownerId?: number;
  personId?: number;
  organizationId?: number;
  value?: { amount: number; currency: string };
  expectedCloseDate?: string;
  labelIds?: string[];
  visibleTo?: '1' | '3' | '5' | '7';
}

export interface LeadUpdateInput {
  title?: string;
  ownerId?: number;
  personId?: number;
  organizationId?: number;
  value?: { amount: number; currency: string };
  expectedCloseDate?: string;
  labelIds?: string[];
}

// =============================================================================
// Lead Label
// =============================================================================

export interface LeadLabel {
  id: string; // UUID
  name: string;
  color: string;
  addTime?: string;
  updateTime?: string;
}

export interface LeadLabelCreateInput {
  name: string;
  color: 'green' | 'blue' | 'red' | 'yellow' | 'purple' | 'gray';
}

export interface LeadLabelUpdateInput {
  name?: string;
  color?: 'green' | 'blue' | 'red' | 'yellow' | 'purple' | 'gray';
}

// =============================================================================
// Product
// =============================================================================

export interface Product {
  id: number;
  name: string;
  code?: string;
  description?: string;
  unit?: string;
  tax?: number;
  activeFlag?: boolean;
  selectable?: boolean;
  prices?: ProductPrice[];
  ownerId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPrice {
  id: number;
  productId: number;
  price: number;
  currency: string;
  cost?: number;
  overheadCost?: number;
}

export interface ProductCreateInput {
  name: string;
  code?: string;
  description?: string;
  unit?: string;
  tax?: number;
  activeFlag?: boolean;
  prices?: Array<{ price: number; currency: string; cost?: number }>;
  ownerId?: number;
}

export interface ProductUpdateInput {
  name?: string;
  code?: string;
  description?: string;
  unit?: string;
  tax?: number;
  activeFlag?: boolean;
  prices?: Array<{ price: number; currency: string; cost?: number }>;
  ownerId?: number;
}

export interface ProductVariation {
  id: number;
  productId: number;
  name: string;
  prices?: ProductPrice[];
}

// =============================================================================
// Note
// =============================================================================

export interface Note {
  id: number;
  content: string;
  userId?: number;
  leadId?: string;
  dealId?: number;
  personId?: number;
  orgId?: number;
  projectId?: number;
  pinnedToDealFlag?: boolean;
  pinnedToPersonFlag?: boolean;
  pinnedToOrgFlag?: boolean;
  addTime?: string;
  updateTime?: string;
}

export interface NoteCreateInput {
  content: string;
  leadId?: string;
  dealId?: number;
  personId?: number;
  orgId?: number;
  projectId?: number;
  pinnedToDealFlag?: boolean;
  pinnedToPersonFlag?: boolean;
  pinnedToOrgFlag?: boolean;
}

export interface NoteUpdateInput {
  content?: string;
  pinnedToDealFlag?: boolean;
  pinnedToPersonFlag?: boolean;
  pinnedToOrgFlag?: boolean;
}

export interface NoteComment {
  id: string; // UUID
  content: string;
  creatorId?: number;
  addTime?: string;
  updateTime?: string;
}

// =============================================================================
// File
// =============================================================================

export interface PipedriveFile {
  id: number;
  userId?: number;
  dealId?: number;
  personId?: number;
  orgId?: number;
  productId?: number;
  activityId?: number;
  leadId?: string;
  name: string;
  fileType: string;
  fileSize: number;
  url?: string;
  addTime?: string;
  updateTime?: string;
}

export interface FileUpdateInput {
  name?: string;
  description?: string;
}

// =============================================================================
// Project
// =============================================================================

export interface Project {
  id: number;
  title: string;
  boardId?: number;
  phaseId?: number;
  description?: string;
  status?: 'open' | 'completed' | 'canceled';
  ownerId?: number;
  dealIds?: number[];
  orgId?: number;
  personId?: number;
  startDate?: string;
  endDate?: string;
  addTime?: string;
  updateTime?: string;
}

export interface ProjectCreateInput {
  title: string;
  boardId: number;
  phaseId?: number;
  description?: string;
  ownerId?: number;
  dealIds?: number[];
  orgId?: number;
  personId?: number;
  startDate?: string;
  endDate?: string;
  templateId?: number;
}

export interface ProjectUpdateInput {
  title?: string;
  phaseId?: number;
  description?: string;
  status?: 'open' | 'completed' | 'canceled';
  ownerId?: number;
  dealIds?: number[];
  orgId?: number;
  personId?: number;
  startDate?: string;
  endDate?: string;
}

export interface ProjectBoard {
  id: number;
  name: string;
}

export interface ProjectPhase {
  id: number;
  name: string;
  boardId: number;
  orderNr: number;
}

// =============================================================================
// Goal
// =============================================================================

export interface Goal {
  id: string;
  title: string;
  ownerId?: number;
  type?: { name: string; params: Record<string, unknown> };
  assignee?: { id: number; type: 'person' | 'company' | 'team' };
  interval: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  duration?: { start: string; end: string };
  expectedOutcome?: { target: number; trackingMetric: string; currencyId?: number };
  isActive?: boolean;
  reportIds?: number[];
}

export interface GoalCreateInput {
  title: string;
  assignee: { id: number; type: 'person' | 'company' | 'team' };
  type: { name: string; params: Record<string, unknown> };
  expectedOutcome: { target: number; trackingMetric: string; currencyId?: number };
  duration: { start: string; end: string };
  interval: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export interface GoalUpdateInput {
  title?: string;
  assignee?: { id: number; type: 'person' | 'company' | 'team' };
  type?: { name: string; params: Record<string, unknown> };
  expectedOutcome?: { target: number; trackingMetric: string; currencyId?: number };
  duration?: { start: string; end: string };
  interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export interface GoalResult {
  goalId: string;
  period: { start: string; end: string };
  actualOutcome?: { sum: number };
  expectedOutcome?: { target: number };
  isCompleted?: boolean;
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  isAdmin?: boolean;
  isActive?: boolean;
  roleId?: number;
  timezone?: string;
  iconUrl?: string;
  created?: string;
  modified?: string;
}

export interface UserCreateInput {
  name: string;
  email: string;
  activeFlag?: boolean;
}

export interface UserUpdateInput {
  name?: string;
  email?: string;
  activeFlag?: boolean;
}

export interface UserPermission {
  canAdd: boolean;
  canEdit: boolean;
  canRead: boolean;
  canDelete: boolean;
}

// =============================================================================
// Role
// =============================================================================

export interface Role {
  id: number;
  name: string;
  description?: string;
  activeFlag?: boolean;
  level?: number;
  parentRoleId?: number;
}

export interface RoleCreateInput {
  name: string;
  parentRoleId?: number;
}

export interface RoleUpdateInput {
  name?: string;
  parentRoleId?: number;
}

export interface PermissionSet {
  id: number;
  name: string;
  assignmentCount?: number;
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: number;
  companyId?: number;
  ownerId?: number;
  userId?: number;
  eventAction: 'create' | 'change' | 'delete' | '*';
  eventObject:
    | 'activity'
    | 'deal'
    | 'lead'
    | 'note'
    | 'organization'
    | 'person'
    | 'pipeline'
    | 'product'
    | 'stage'
    | 'user'
    | '*';
  subscriptionUrl: string;
  isActive?: boolean;
  addTime?: string;
  removeTime?: string;
  version?: string;
}

export interface WebhookCreateInput {
  subscriptionUrl: string;
  eventAction: 'create' | 'change' | 'delete' | '*';
  eventObject:
    | 'activity'
    | 'deal'
    | 'lead'
    | 'note'
    | 'organization'
    | 'person'
    | 'pipeline'
    | 'product'
    | 'stage'
    | 'user'
    | '*';
  userId?: number;
  httpAuthUser?: string;
  httpAuthPassword?: string;
  version?: '1.0' | '2.0';
}

// =============================================================================
// Filter
// =============================================================================

export interface Filter {
  id: number;
  name: string;
  type: 'deals' | 'leads' | 'org' | 'people' | 'products' | 'activity';
  activeFlag?: boolean;
  isTemporary?: boolean;
  visibleTo?: number;
  customViewId?: number;
  conditions?: FilterCondition;
}

export interface FilterCondition {
  glue: 'and' | 'or';
  conditions: Array<{
    object: string;
    field_id: string;
    operator: string;
    value: string | number;
    extra_value?: string | number;
  }>;
}

export interface FilterCreateInput {
  name: string;
  type: 'deals' | 'leads' | 'org' | 'people' | 'products' | 'activity';
  conditions: FilterCondition;
}

export interface FilterUpdateInput {
  name?: string;
  conditions?: FilterCondition;
}

// =============================================================================
// Custom Field
// =============================================================================

export interface CustomField {
  id: number;
  key: string;
  name: string;
  fieldType:
    | 'varchar'
    | 'varchar_auto'
    | 'text'
    | 'double'
    | 'monetary'
    | 'date'
    | 'set'
    | 'enum'
    | 'user'
    | 'org'
    | 'people'
    | 'phone'
    | 'time'
    | 'timerange'
    | 'daterange'
    | 'address';
  activeFlag?: boolean;
  editFlag?: boolean;
  addVisibleFlag?: boolean;
  detailsVisibleFlag?: boolean;
  important?: boolean;
  orderNr?: number;
  options?: Array<{ id: number; label: string }>;
}

export interface CustomFieldCreateInput {
  name: string;
  fieldType: string;
  options?: string[];
  addVisibleFlag?: boolean;
}

export interface CustomFieldUpdateInput {
  name?: string;
  options?: string[];
  addVisibleFlag?: boolean;
}

// =============================================================================
// Currency
// =============================================================================

export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  decimalPoints: number;
  isCustom?: boolean;
  activeFlag?: boolean;
}

// =============================================================================
// Organization Relationship
// =============================================================================

export interface OrganizationRelationship {
  id: number;
  type: 'parent' | 'related';
  orgId: number;
  relOwnerOrgId: number;
  relLinkedOrgId: number;
  addTime?: string;
  updateTime?: string;
}

export interface OrganizationRelationshipCreateInput {
  orgId: number;
  type: 'parent' | 'related';
  relOwnerOrgId: number;
  relLinkedOrgId: number;
}

// =============================================================================
// Deal Enhancements
// =============================================================================

export interface DealFollower {
  userId: number;
  addTime?: string;
}

export interface DealParticipant {
  personId: number;
  primaryFlag?: boolean;
  addTime?: string;
}

export interface DealProduct {
  id: number;
  productId: number;
  dealId: number;
  itemPrice: number;
  quantity: number;
  discount?: number;
  tax?: number;
  sum: number;
  currency: string;
  enabledFlag?: boolean;
  addTime?: string;
}

export interface DealProductAddInput {
  productId: number;
  itemPrice: number;
  quantity: number;
  discount?: number;
  tax?: number;
  enabledFlag?: boolean;
  productVariationId?: number;
  comments?: string;
}

export interface DealDiscount {
  id: number;
  dealId: number;
  type: 'percentage' | 'fixed';
  value: number;
}

export interface DealDiscountAddInput {
  type: 'percentage' | 'fixed';
  value: number;
}

// =============================================================================
// Call Log
// =============================================================================

export interface CallLog {
  id: string; // UUID
  activityId?: number;
  toPhoneNumber?: string;
  fromPhoneNumber?: string;
  duration?: number;
  outcome?: 'connected' | 'no_answer' | 'left_message' | 'left_voicemail' | 'wrong_number' | 'busy';
  startTime?: string;
  endTime?: string;
}

export interface CallLogCreateInput {
  toPhoneNumber: string;
  fromPhoneNumber?: string;
  duration?: number;
  outcome?: 'connected' | 'no_answer' | 'left_message' | 'left_voicemail' | 'wrong_number' | 'busy';
  startTime: string;
  endTime: string;
  personId?: number;
  orgId?: number;
  dealId?: number;
  note?: string;
}

// =============================================================================
// Mail
// =============================================================================

export interface MailThread {
  id: number;
  accountId?: string;
  subject: string;
  snippet?: string;
  readFlag?: boolean;
  mailTrackingStatus?: string;
  dealId?: number;
  leadId?: string;
  parties?: Array<{ id: number; name: string; emailAddress: string }>;
}

export interface MailMessage {
  id: number;
  threadId?: number;
  subject: string;
  bodyUrl?: string;
  from?: Array<{ id: number; emailAddress: string }>;
  to?: Array<{ id: number; emailAddress: string }>;
  sentFlag?: boolean;
  readFlag?: boolean;
  messageTime?: string;
}

// =============================================================================
// Activity Type
// =============================================================================

export interface ActivityTypeEntity {
  id: number;
  name: string;
  iconKey: string;
  color?: string;
  orderNr?: number;
  keyString?: string;
  activeFlag?: boolean;
  isCustomFlag?: boolean;
}

export interface ActivityTypeCreateInput {
  name: string;
  iconKey: string;
  color?: string;
}

export interface ActivityTypeUpdateInput {
  name?: string;
  iconKey?: string;
  color?: string;
  orderNr?: number;
}

// =============================================================================
// Stage
// =============================================================================

export interface Stage {
  id: number;
  name: string;
  pipelineId: number;
  orderNr: number;
  dealProbability?: number;
  activeFlag?: boolean;
  rottenFlag?: boolean;
  rottenDays?: number;
}

export interface StageCreateInput {
  name: string;
  pipelineId: number;
  dealProbability?: number;
  rottenFlag?: boolean;
  rottenDays?: number;
}

export interface StageUpdateInput {
  name?: string;
  orderNr?: number;
  dealProbability?: number;
  rottenFlag?: boolean;
  rottenDays?: number;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
