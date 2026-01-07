/**
 * Pipedrive API Client
 *
 * Implements the Pipedrive API v1.
 * Reference: https://developers.pipedrive.com/docs/api/v1
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  Activity,
  ActivityCreateInput,
  ActivityTypeCreateInput,
  ActivityTypeEntity,
  ActivityTypeUpdateInput,
  CallLog,
  CallLogCreateInput,
  Company,
  CompanyCreateInput,
  CompanyUpdateInput,
  Contact,
  ContactCreateInput,
  ContactUpdateInput,
  Currency,
  CustomField,
  CustomFieldCreateInput,
  CustomFieldUpdateInput,
  Deal,
  DealCreateInput,
  DealDiscount,
  DealDiscountAddInput,
  DealFollower,
  DealParticipant,
  DealProduct,
  DealProductAddInput,
  DealUpdateInput,
  FileUpdateInput,
  Filter,
  FilterCreateInput,
  FilterUpdateInput,
  Goal,
  GoalCreateInput,
  GoalResult,
  GoalUpdateInput,
  Lead,
  LeadCreateInput,
  LeadLabel,
  LeadLabelCreateInput,
  LeadLabelUpdateInput,
  LeadUpdateInput,
  MailMessage,
  MailThread,
  Note,
  NoteComment,
  NoteCreateInput,
  NoteUpdateInput,
  OrganizationRelationship,
  OrganizationRelationshipCreateInput,
  PaginatedResponse,
  PaginationParams,
  PermissionSet,
  PipedriveFile,
  Pipeline,
  Product,
  ProductCreateInput,
  ProductUpdateInput,
  ProductVariation,
  Project,
  ProjectBoard,
  ProjectCreateInput,
  ProjectPhase,
  ProjectUpdateInput,
  Role,
  RoleCreateInput,
  RoleUpdateInput,
  SearchParams,
  Stage,
  StageCreateInput,
  StageUpdateInput,
  User,
  UserCreateInput,
  UserPermission,
  UserUpdateInput,
  Webhook,
  WebhookCreateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, CrmApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.pipedrive.com/v1';

// =============================================================================
// Pipedrive API Response Types
// =============================================================================

interface PipedriveResponse<T> {
  success: boolean;
  data: T;
  additional_data?: {
    pagination?: {
      start: number;
      limit: number;
      more_items_in_collection: boolean;
    };
  };
}

interface PipedriveSearchResponse<T> {
  success: boolean;
  data: {
    items: Array<{ item: T }>;
  };
  additional_data?: {
    pagination?: {
      start: number;
      limit: number;
      more_items_in_collection: boolean;
    };
  };
}

interface PipedrivePerson {
  id: number;
  name: string;
  first_name?: string;
  last_name?: string;
  email?: Array<{ value: string; primary: boolean; label?: string }>;
  phone?: Array<{ value: string; primary: boolean; label?: string }>;
  org_id?: number | { value: number; name: string };
  owner_id?: number | { id: number; name: string };
  add_time?: string;
  update_time?: string;
}

interface PipedriveOrganization {
  id: number;
  name: string;
  address?: string;
  owner_id?: number | { id: number; name: string };
  people_count?: number;
  open_deals_count?: number;
  add_time?: string;
  update_time?: string;
}

interface PipedriveDeal {
  id: number;
  title: string;
  value?: number;
  currency?: string;
  stage_id?: number;
  pipeline_id?: number;
  person_id?: number;
  org_id?: number;
  status?: string;
  expected_close_date?: string;
  add_time?: string;
  update_time?: string;
  owner_id?: number | { id: number; name: string };
}

interface PipedrivePipeline {
  id: number;
  name: string;
  url_title?: string;
  order_nr?: number;
  active?: boolean;
  add_time?: string;
  update_time?: string;
}

interface PipedriveStage {
  id: number;
  name: string;
  pipeline_id: number;
  order_nr: number;
  deal_probability?: number;
  active_flag?: boolean;
}

interface PipedriveActivity {
  id: number;
  type: string;
  subject: string;
  note?: string;
  done: 0 | 1;
  due_date?: string;
  due_time?: string;
  duration?: string;
  person_id?: number;
  org_id?: number;
  deal_id?: number;
  add_time?: string;
  update_time?: string;
  owner_id?: number | { id: number; name: string };
}

// =============================================================================
// CRM Client Interface
// =============================================================================

export interface CrmClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Contacts
  listContacts(params?: PaginationParams): Promise<PaginatedResponse<Contact>>;
  getContact(id: string): Promise<Contact>;
  createContact(input: ContactCreateInput): Promise<Contact>;
  updateContact(id: string, input: ContactUpdateInput): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
  searchContacts(params: SearchParams): Promise<PaginatedResponse<Contact>>;

  // Companies
  listCompanies(params?: PaginationParams): Promise<PaginatedResponse<Company>>;
  getCompany(id: string): Promise<Company>;
  createCompany(input: CompanyCreateInput): Promise<Company>;
  updateCompany(id: string, input: CompanyUpdateInput): Promise<Company>;

  // Deals
  listDeals(params?: PaginationParams): Promise<PaginatedResponse<Deal>>;
  getDeal(id: string): Promise<Deal>;
  createDeal(input: DealCreateInput): Promise<Deal>;
  updateDeal(id: string, input: DealUpdateInput): Promise<Deal>;
  moveDealStage(id: string, stageId: string): Promise<Deal>;
  listPipelines(): Promise<Pipeline[]>;

  // Activities
  listActivities(
    params?: PaginationParams & { recordId?: string }
  ): Promise<PaginatedResponse<Activity>>;
  createActivity(input: ActivityCreateInput): Promise<Activity>;
  logCall(
    contactId: string,
    subject: string,
    notes?: string,
    durationMinutes?: number
  ): Promise<Activity>;
  logEmail(
    contactId: string,
    subject: string,
    body: string,
    direction: 'sent' | 'received'
  ): Promise<Activity>;

  // Leads
  listLeads(params?: PaginationParams & { ownerId?: number; personId?: number; organizationId?: number }): Promise<PaginatedResponse<Lead>>;
  listArchivedLeads(params?: PaginationParams): Promise<PaginatedResponse<Lead>>;
  getLead(id: string): Promise<Lead>;
  searchLeads(params: SearchParams): Promise<PaginatedResponse<Lead>>;
  createLead(input: LeadCreateInput): Promise<Lead>;
  updateLead(id: string, input: LeadUpdateInput): Promise<Lead>;
  deleteLead(id: string): Promise<void>;
  convertLeadToDeal(id: string, stageId?: number, pipelineId?: number): Promise<{ conversionId: string }>;

  // Lead Labels
  listLeadLabels(): Promise<LeadLabel[]>;
  createLeadLabel(input: LeadLabelCreateInput): Promise<LeadLabel>;
  updateLeadLabel(id: string, input: LeadLabelUpdateInput): Promise<LeadLabel>;
  deleteLeadLabel(id: string): Promise<void>;

  // Products
  listProducts(params?: PaginationParams & { ownerId?: number }): Promise<PaginatedResponse<Product>>;
  searchProducts(params: SearchParams): Promise<PaginatedResponse<Product>>;
  getProduct(id: number): Promise<Product>;
  createProduct(input: ProductCreateInput): Promise<Product>;
  updateProduct(id: number, input: ProductUpdateInput): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  duplicateProduct(id: number): Promise<Product>;
  listProductDeals(id: number, params?: PaginationParams): Promise<PaginatedResponse<Deal>>;
  listProductVariations(id: number): Promise<ProductVariation[]>;
  createProductVariation(productId: number, name: string, prices?: Array<{ price: number; currency: string }>): Promise<ProductVariation>;

  // Notes
  listNotes(params?: PaginationParams & { dealId?: number; personId?: number; orgId?: number; leadId?: string }): Promise<PaginatedResponse<Note>>;
  getNote(id: number): Promise<Note>;
  createNote(input: NoteCreateInput): Promise<Note>;
  updateNote(id: number, input: NoteUpdateInput): Promise<Note>;
  deleteNote(id: number): Promise<void>;
  listNoteComments(noteId: number): Promise<NoteComment[]>;
  addNoteComment(noteId: number, content: string): Promise<NoteComment>;
  deleteNoteComment(noteId: number, commentId: string): Promise<void>;

  // Files
  listFiles(params?: PaginationParams): Promise<PaginatedResponse<PipedriveFile>>;
  getFile(id: number): Promise<PipedriveFile>;
  updateFile(id: number, input: FileUpdateInput): Promise<PipedriveFile>;
  deleteFile(id: number): Promise<void>;

  // Projects
  listProjects(params?: PaginationParams): Promise<PaginatedResponse<Project>>;
  getProject(id: number): Promise<Project>;
  createProject(input: ProjectCreateInput): Promise<Project>;
  updateProject(id: number, input: ProjectUpdateInput): Promise<Project>;
  deleteProject(id: number): Promise<void>;
  archiveProject(id: number): Promise<void>;
  listProjectBoards(): Promise<ProjectBoard[]>;
  listProjectPhases(boardId?: number): Promise<ProjectPhase[]>;
  listProjectTasks(projectId: number): Promise<unknown[]>;

  // Goals
  listGoals(): Promise<Goal[]>;
  createGoal(input: GoalCreateInput): Promise<Goal>;
  updateGoal(id: string, input: GoalUpdateInput): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
  getGoalResults(id: string): Promise<GoalResult[]>;

  // Users
  listUsers(): Promise<User[]>;
  getUser(id: number): Promise<User>;
  getCurrentUser(): Promise<User>;
  createUser(input: UserCreateInput): Promise<User>;
  updateUser(id: number, input: UserUpdateInput): Promise<User>;
  getUserPermissions(id: number): Promise<UserPermission>;

  // Roles
  listRoles(): Promise<Role[]>;
  getRole(id: number): Promise<Role>;
  createRole(input: RoleCreateInput): Promise<Role>;
  updateRole(id: number, input: RoleUpdateInput): Promise<Role>;
  deleteRole(id: number): Promise<void>;
  listPermissionSets(): Promise<PermissionSet[]>;

  // Webhooks
  listWebhooks(): Promise<Webhook[]>;
  createWebhook(input: WebhookCreateInput): Promise<Webhook>;
  deleteWebhook(id: number): Promise<void>;

  // Filters
  listFilters(type?: string): Promise<Filter[]>;
  getFilter(id: number): Promise<Filter>;
  createFilter(input: FilterCreateInput): Promise<Filter>;
  updateFilter(id: number, input: FilterUpdateInput): Promise<Filter>;
  deleteFilter(id: number): Promise<void>;

  // Custom Fields
  listPersonFields(): Promise<CustomField[]>;
  createPersonField(input: CustomFieldCreateInput): Promise<CustomField>;
  updatePersonField(id: number, input: CustomFieldUpdateInput): Promise<CustomField>;
  deletePersonField(id: number): Promise<void>;
  listDealFields(): Promise<CustomField[]>;
  createDealField(input: CustomFieldCreateInput): Promise<CustomField>;
  listOrgFields(): Promise<CustomField[]>;
  listProductFields(): Promise<CustomField[]>;

  // Currencies
  listCurrencies(): Promise<Currency[]>;

  // Organization Relationships
  listOrgRelationships(orgId: number): Promise<OrganizationRelationship[]>;
  createOrgRelationship(input: OrganizationRelationshipCreateInput): Promise<OrganizationRelationship>;
  deleteOrgRelationship(id: number): Promise<void>;

  // Enhanced Deal Operations
  listDealFollowers(dealId: number): Promise<DealFollower[]>;
  addDealFollower(dealId: number, userId: number): Promise<DealFollower>;
  removeDealFollower(dealId: number, userId: number): Promise<void>;
  listDealParticipants(dealId: number): Promise<DealParticipant[]>;
  addDealParticipant(dealId: number, personId: number): Promise<DealParticipant>;
  removeDealParticipant(dealId: number, personId: number): Promise<void>;
  listDealProducts(dealId: number): Promise<DealProduct[]>;
  addDealProduct(dealId: number, input: DealProductAddInput): Promise<DealProduct>;
  updateDealProduct(dealId: number, productAttachmentId: number, input: Partial<DealProductAddInput>): Promise<DealProduct>;
  removeDealProduct(dealId: number, productAttachmentId: number): Promise<void>;
  listDealDiscounts(dealId: number): Promise<DealDiscount[]>;
  addDealDiscount(dealId: number, input: DealDiscountAddInput): Promise<DealDiscount>;
  mergeDeals(dealId: number, mergeWithId: number): Promise<Deal>;
  duplicateDeal(dealId: number): Promise<Deal>;
  getDealChangelog(dealId: number): Promise<unknown[]>;
  listDealFiles(dealId: number): Promise<PipedriveFile[]>;
  listDealMailMessages(dealId: number): Promise<unknown[]>;

  // Enhanced Person Operations
  listPersonFollowers(personId: number): Promise<unknown[]>;
  addPersonFollower(personId: number, userId: number): Promise<unknown>;
  listPersonDeals(personId: number): Promise<Deal[]>;
  listPersonActivities(personId: number): Promise<Activity[]>;
  listPersonFiles(personId: number): Promise<PipedriveFile[]>;
  mergePersons(personId: number, mergeWithId: number): Promise<Contact>;

  // Call Logs
  listCallLogs(): Promise<CallLog[]>;
  getCallLog(id: string): Promise<CallLog>;
  createCallLog(input: CallLogCreateInput): Promise<CallLog>;
  deleteCallLog(id: string): Promise<void>;

  // Mail
  listMailThreads(params?: PaginationParams): Promise<PaginatedResponse<MailThread>>;
  getMailThread(id: number): Promise<MailThread>;
  getMailMessage(id: number): Promise<MailMessage>;

  // Search
  globalSearch(term: string, itemTypes?: string[], limit?: number): Promise<unknown[]>;
  listRecents(sinceTimestamp: string, items?: string[], limit?: number): Promise<unknown[]>;

  // Activity Types
  listActivityTypes(): Promise<ActivityTypeEntity[]>;
  createActivityType(input: ActivityTypeCreateInput): Promise<ActivityTypeEntity>;
  updateActivityType(id: number, input: ActivityTypeUpdateInput): Promise<ActivityTypeEntity>;
  deleteActivityType(id: number): Promise<void>;

  // Stages
  listStages(pipelineId?: number): Promise<Stage[]>;
  getStage(id: number): Promise<Stage>;
  createStage(input: StageCreateInput): Promise<Stage>;
  updateStage(id: number, input: StageUpdateInput): Promise<Stage>;
  deleteStage(id: number): Promise<void>;
  listStageDeals(stageId: number, params?: PaginationParams): Promise<PaginatedResponse<Deal>>;
}

// =============================================================================
// CRM Client Implementation
// =============================================================================

class CrmClientImpl implements CrmClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    // Pipedrive uses api_token as query param, not header
    return {
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // Append api_token to URL
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const apiKey = this.credentials.apiKey || this.credentials.accessToken;
    if (!apiKey) {
      throw new AuthenticationError(
        'No credentials provided. Include X-CRM-API-Key or X-CRM-Access-Token header.'
      );
    }
    url.searchParams.set('api_token', apiKey);

    const response = await fetch(url.toString(), {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your API credentials.');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new CrmApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Mapping Helpers
  // ===========================================================================

  private mapPerson(person: PipedrivePerson): Contact {
    const email = person.email?.find((e) => e.primary)?.value || person.email?.[0]?.value;
    const phone = person.phone?.find((p) => p.primary)?.value || person.phone?.[0]?.value;
    const orgId = typeof person.org_id === 'object' ? person.org_id?.value : person.org_id;
    const ownerId = typeof person.owner_id === 'object' ? person.owner_id?.id : person.owner_id;

    return {
      id: String(person.id),
      firstName: person.first_name,
      lastName: person.last_name,
      fullName: person.name,
      email,
      phone,
      companyId: orgId ? String(orgId) : undefined,
      createdAt: person.add_time,
      updatedAt: person.update_time,
      ownerId: ownerId ? String(ownerId) : undefined,
    };
  }

  private mapOrganization(org: PipedriveOrganization): Company {
    const ownerId = typeof org.owner_id === 'object' ? org.owner_id?.id : org.owner_id;

    return {
      id: String(org.id),
      name: org.name,
      address: org.address ? { street: org.address } : undefined,
      createdAt: org.add_time,
      updatedAt: org.update_time,
      ownerId: ownerId ? String(ownerId) : undefined,
      customFields: {
        people_count: org.people_count,
        open_deals_count: org.open_deals_count,
      },
    };
  }

  private mapDeal(deal: PipedriveDeal): Deal {
    const ownerId = typeof deal.owner_id === 'object' ? deal.owner_id?.id : deal.owner_id;

    return {
      id: String(deal.id),
      name: deal.title,
      amount: deal.value,
      currency: deal.currency,
      stageId: deal.stage_id ? String(deal.stage_id) : undefined,
      pipelineId: deal.pipeline_id ? String(deal.pipeline_id) : undefined,
      companyId: deal.org_id ? String(deal.org_id) : undefined,
      contactIds: deal.person_id ? [String(deal.person_id)] : undefined,
      closeDate: deal.expected_close_date,
      status: deal.status === 'won' ? 'won' : deal.status === 'lost' ? 'lost' : 'open',
      createdAt: deal.add_time,
      updatedAt: deal.update_time,
      ownerId: ownerId ? String(ownerId) : undefined,
    };
  }

  private mapActivity(activity: PipedriveActivity): Activity {
    const ownerId =
      typeof activity.owner_id === 'object' ? activity.owner_id?.id : activity.owner_id;

    let durationMinutes: number | undefined;
    if (activity.duration) {
      // Duration is in 'HH:MM:SS' format
      const parts = activity.duration.split(':');
      if (parts.length === 3) {
        const hours = parseInt(parts[0], 10);
        const minutes = parseInt(parts[1], 10);
        durationMinutes = hours * 60 + minutes;
      }
    }

    const mapType = (type: string): Activity['type'] => {
      switch (type) {
        case 'call':
          return 'call';
        case 'email':
          return 'email';
        case 'meeting':
        case 'lunch':
          return 'meeting';
        case 'task':
        case 'deadline':
          return 'task';
        default:
          return 'other';
      }
    };

    return {
      id: String(activity.id),
      type: mapType(activity.type),
      subject: activity.subject,
      body: activity.note,
      status: activity.done === 1 ? 'completed' : 'pending',
      dueDate: activity.due_date,
      durationMinutes,
      contactIds: activity.person_id ? [String(activity.person_id)] : undefined,
      companyId: activity.org_id ? String(activity.org_id) : undefined,
      dealId: activity.deal_id ? String(activity.deal_id) : undefined,
      createdAt: activity.add_time,
      updatedAt: activity.update_time,
      ownerId: ownerId ? String(ownerId) : undefined,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const response = await this.request<PipedriveResponse<{ id: number; name: string }>>(
        '/users/me'
      );
      if (response.success) {
        return { connected: true, message: `Connected as ${response.data.name}` };
      }
      return { connected: false, message: 'Connection failed' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Contacts (Persons in Pipedrive)
  // ===========================================================================

  async listContacts(params?: PaginationParams): Promise<PaginatedResponse<Contact>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedrivePerson[]>>(
      `/persons?${queryParams.toString()}`
    );

    const items = (response.data || []).map((person) => this.mapPerson(person));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return {
      items,
      count: items.length,
      hasMore,
      nextCursor: hasMore ? String(start + limit) : undefined,
    };
  }

  async getContact(id: string): Promise<Contact> {
    const response = await this.request<PipedriveResponse<PipedrivePerson>>(`/persons/${id}`);
    return this.mapPerson(response.data);
  }

  async createContact(input: ContactCreateInput): Promise<Contact> {
    // Pipedrive requires 'name' field - construct from firstName + lastName
    const name = [input.firstName, input.lastName].filter(Boolean).join(' ') || input.email;

    const body: Record<string, unknown> = {
      name,
    };

    if (input.email) {
      body.email = [{ value: input.email, primary: true }];
    }
    if (input.phone) {
      body.phone = [{ value: input.phone, primary: true }];
    }
    if (input.companyId) {
      body.org_id = parseInt(input.companyId, 10);
    }

    const response = await this.request<PipedriveResponse<PipedrivePerson>>('/persons', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapPerson(response.data);
  }

  async updateContact(id: string, input: ContactUpdateInput): Promise<Contact> {
    const body: Record<string, unknown> = {};

    if (input.firstName || input.lastName) {
      body.name = [input.firstName, input.lastName].filter(Boolean).join(' ');
    }
    if (input.email) {
      body.email = [{ value: input.email, primary: true }];
    }
    if (input.phone) {
      body.phone = [{ value: input.phone, primary: true }];
    }
    if (input.companyId) {
      body.org_id = parseInt(input.companyId, 10);
    }

    const response = await this.request<PipedriveResponse<PipedrivePerson>>(`/persons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });

    return this.mapPerson(response.data);
  }

  async deleteContact(id: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/persons/${id}`, {
      method: 'DELETE',
    });
  }

  async searchContacts(params: SearchParams): Promise<PaginatedResponse<Contact>> {
    const queryParams = new URLSearchParams();
    if (params.query) {
      queryParams.set('term', params.query);
    }
    const limit = params.limit || 20;
    const start = params.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveSearchResponse<PipedrivePerson>>(
      `/persons/search?${queryParams.toString()}`
    );

    const items = (response.data?.items || []).map((item) => this.mapPerson(item.item));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return {
      items,
      count: items.length,
      hasMore,
      nextCursor: hasMore ? String(start + limit) : undefined,
    };
  }

  // ===========================================================================
  // Companies (Organizations in Pipedrive)
  // ===========================================================================

  async listCompanies(params?: PaginationParams): Promise<PaginatedResponse<Company>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedriveOrganization[]>>(
      `/organizations?${queryParams.toString()}`
    );

    const items = (response.data || []).map((org) => this.mapOrganization(org));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return {
      items,
      count: items.length,
      hasMore,
      nextCursor: hasMore ? String(start + limit) : undefined,
    };
  }

  async getCompany(id: string): Promise<Company> {
    const response = await this.request<PipedriveResponse<PipedriveOrganization>>(
      `/organizations/${id}`
    );
    return this.mapOrganization(response.data);
  }

  async createCompany(input: CompanyCreateInput): Promise<Company> {
    const body: Record<string, unknown> = {
      name: input.name,
    };

    if (input.address?.street) {
      body.address = input.address.street;
    }

    const response = await this.request<PipedriveResponse<PipedriveOrganization>>('/organizations', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapOrganization(response.data);
  }

  async updateCompany(id: string, input: CompanyUpdateInput): Promise<Company> {
    const body: Record<string, unknown> = {};

    if (input.name) {
      body.name = input.name;
    }
    if (input.address?.street) {
      body.address = input.address.street;
    }

    const response = await this.request<PipedriveResponse<PipedriveOrganization>>(
      `/organizations/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(body),
      }
    );

    return this.mapOrganization(response.data);
  }

  // ===========================================================================
  // Deals
  // ===========================================================================

  async listDeals(params?: PaginationParams): Promise<PaginatedResponse<Deal>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedriveDeal[]>>(
      `/deals?${queryParams.toString()}`
    );

    const items = (response.data || []).map((deal) => this.mapDeal(deal));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return {
      items,
      count: items.length,
      hasMore,
      nextCursor: hasMore ? String(start + limit) : undefined,
    };
  }

  async getDeal(id: string): Promise<Deal> {
    const response = await this.request<PipedriveResponse<PipedriveDeal>>(`/deals/${id}`);
    return this.mapDeal(response.data);
  }

  async createDeal(input: DealCreateInput): Promise<Deal> {
    const body: Record<string, unknown> = {
      title: input.name,
    };

    if (input.amount !== undefined) {
      body.value = input.amount;
    }
    if (input.currency) {
      body.currency = input.currency;
    }
    if (input.stageId) {
      body.stage_id = parseInt(input.stageId, 10);
    }
    if (input.pipelineId) {
      body.pipeline_id = parseInt(input.pipelineId, 10);
    }
    if (input.closeDate) {
      body.expected_close_date = input.closeDate;
    }
    if (input.companyId) {
      body.org_id = parseInt(input.companyId, 10);
    }
    if (input.contactIds && input.contactIds.length > 0) {
      body.person_id = parseInt(input.contactIds[0], 10);
    }

    const response = await this.request<PipedriveResponse<PipedriveDeal>>('/deals', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapDeal(response.data);
  }

  async updateDeal(id: string, input: DealUpdateInput): Promise<Deal> {
    const body: Record<string, unknown> = {};

    if (input.name) {
      body.title = input.name;
    }
    if (input.amount !== undefined) {
      body.value = input.amount;
    }
    if (input.currency) {
      body.currency = input.currency;
    }
    if (input.stageId) {
      body.stage_id = parseInt(input.stageId, 10);
    }
    if (input.closeDate) {
      body.expected_close_date = input.closeDate;
    }
    if (input.status) {
      body.status = input.status;
    }

    const response = await this.request<PipedriveResponse<PipedriveDeal>>(`/deals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });

    return this.mapDeal(response.data);
  }

  async moveDealStage(id: string, stageId: string): Promise<Deal> {
    const response = await this.request<PipedriveResponse<PipedriveDeal>>(`/deals/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ stage_id: parseInt(stageId, 10) }),
    });

    return this.mapDeal(response.data);
  }

  async listPipelines(): Promise<Pipeline[]> {
    const response = await this.request<PipedriveResponse<PipedrivePipeline[]>>('/pipelines');

    const pipelines: Pipeline[] = [];

    for (const pipeline of response.data || []) {
      // Fetch stages for each pipeline
      const stagesResponse = await this.request<PipedriveResponse<PipedriveStage[]>>(
        `/stages?pipeline_id=${pipeline.id}`
      );

      const stages = (stagesResponse.data || []).map((stage) => ({
        id: String(stage.id),
        name: stage.name,
        order: stage.order_nr,
        probability: stage.deal_probability,
      }));

      pipelines.push({
        id: String(pipeline.id),
        name: pipeline.name,
        stages,
      });
    }

    return pipelines;
  }

  // ===========================================================================
  // Activities
  // ===========================================================================

  async listActivities(
    params?: PaginationParams & { recordId?: string }
  ): Promise<PaginatedResponse<Activity>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    if (params?.recordId) {
      // If recordId is provided, filter by person_id
      queryParams.set('person_id', params.recordId);
    }

    const response = await this.request<PipedriveResponse<PipedriveActivity[]>>(
      `/activities?${queryParams.toString()}`
    );

    const items = (response.data || []).map((activity) => this.mapActivity(activity));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return {
      items,
      count: items.length,
      hasMore,
      nextCursor: hasMore ? String(start + limit) : undefined,
    };
  }

  async createActivity(input: ActivityCreateInput): Promise<Activity> {
    const body: Record<string, unknown> = {
      subject: input.subject,
      type: input.type === 'other' ? 'task' : input.type,
    };

    if (input.body) {
      body.note = input.body;
    }
    if (input.dueDate) {
      body.due_date = input.dueDate;
    }
    if (input.contactIds && input.contactIds.length > 0) {
      body.person_id = parseInt(input.contactIds[0], 10);
    }
    if (input.companyId) {
      body.org_id = parseInt(input.companyId, 10);
    }
    if (input.dealId) {
      body.deal_id = parseInt(input.dealId, 10);
    }

    const response = await this.request<PipedriveResponse<PipedriveActivity>>('/activities', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapActivity(response.data);
  }

  async logCall(
    contactId: string,
    subject: string,
    notes?: string,
    durationMinutes?: number
  ): Promise<Activity> {
    let duration: string | undefined;
    if (durationMinutes !== undefined) {
      const hours = Math.floor(durationMinutes / 60);
      const minutes = durationMinutes % 60;
      duration = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
    }

    const body: Record<string, unknown> = {
      type: 'call',
      subject,
      person_id: parseInt(contactId, 10),
      done: 1,
    };

    if (notes) {
      body.note = notes;
    }
    if (duration) {
      body.duration = duration;
    }

    const response = await this.request<PipedriveResponse<PipedriveActivity>>('/activities', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapActivity(response.data);
  }

  async logEmail(
    contactId: string,
    subject: string,
    body: string,
    _direction: 'sent' | 'received'
  ): Promise<Activity> {
    const requestBody: Record<string, unknown> = {
      type: 'email',
      subject,
      note: body,
      person_id: parseInt(contactId, 10),
      done: 1,
    };

    const response = await this.request<PipedriveResponse<PipedriveActivity>>('/activities', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    });

    return this.mapActivity(response.data);
  }

  // ===========================================================================
  // Leads
  // ===========================================================================

  async listLeads(
    params?: PaginationParams & { ownerId?: number; personId?: number; organizationId?: number }
  ): Promise<PaginatedResponse<Lead>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));
    if (params?.ownerId) queryParams.set('owner_id', String(params.ownerId));
    if (params?.personId) queryParams.set('person_id', String(params.personId));
    if (params?.organizationId) queryParams.set('organization_id', String(params.organizationId));

    const response = await this.request<PipedriveResponse<Lead[]>>(`/leads?${queryParams.toString()}`);
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async listArchivedLeads(params?: PaginationParams): Promise<PaginatedResponse<Lead>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<Lead[]>>(`/leads/archived?${queryParams.toString()}`);
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async getLead(id: string): Promise<Lead> {
    const response = await this.request<PipedriveResponse<Lead>>(`/leads/${id}`);
    return response.data;
  }

  async searchLeads(params: SearchParams): Promise<PaginatedResponse<Lead>> {
    const queryParams = new URLSearchParams();
    if (params.query) queryParams.set('term', params.query);
    const limit = params.limit || 20;
    queryParams.set('limit', String(limit));

    const response = await this.request<{ success: boolean; data: { items: Array<{ item: Lead }> } }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/leads/search?${queryParams.toString()}`
    );
    const items = (response.data?.items || []).map((i) => i.item);

    return { items, count: items.length, hasMore: false };
  }

  async createLead(input: LeadCreateInput): Promise<Lead> {
    const body: Record<string, unknown> = { title: input.title };
    if (input.ownerId) body.owner_id = input.ownerId;
    if (input.personId) body.person_id = input.personId;
    if (input.organizationId) body.organization_id = input.organizationId;
    if (input.value) body.value = input.value;
    if (input.expectedCloseDate) body.expected_close_date = input.expectedCloseDate;
    if (input.labelIds) body.label_ids = input.labelIds;
    if (input.visibleTo) body.visible_to = input.visibleTo;

    const response = await this.request<PipedriveResponse<Lead>>('/leads', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateLead(id: string, input: LeadUpdateInput): Promise<Lead> {
    const body: Record<string, unknown> = {};
    if (input.title) body.title = input.title;
    if (input.ownerId) body.owner_id = input.ownerId;
    if (input.personId) body.person_id = input.personId;
    if (input.organizationId) body.organization_id = input.organizationId;
    if (input.value) body.value = input.value;
    if (input.expectedCloseDate) body.expected_close_date = input.expectedCloseDate;
    if (input.labelIds) body.label_ids = input.labelIds;

    const response = await this.request<PipedriveResponse<Lead>>(`/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteLead(id: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: string }>>(`/leads/${id}`, { method: 'DELETE' });
  }

  async convertLeadToDeal(id: string, stageId?: number, pipelineId?: number): Promise<{ conversionId: string }> {
    const body: Record<string, unknown> = {};
    if (stageId) body.stage_id = stageId;
    if (pipelineId) body.pipeline_id = pipelineId;

    const response = await this.request<{ success: boolean; data: { conversion_id: string } }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/leads/${id}/convert/deal`,
      { method: 'POST', body: JSON.stringify(body) }
    );
    return { conversionId: response.data.conversion_id };
  }

  // ===========================================================================
  // Lead Labels
  // ===========================================================================

  async listLeadLabels(): Promise<LeadLabel[]> {
    const response = await this.request<PipedriveResponse<LeadLabel[]>>('/leadLabels');
    return response.data || [];
  }

  async createLeadLabel(input: LeadLabelCreateInput): Promise<LeadLabel> {
    const response = await this.request<PipedriveResponse<LeadLabel>>('/leadLabels', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response.data;
  }

  async updateLeadLabel(id: string, input: LeadLabelUpdateInput): Promise<LeadLabel> {
    const response = await this.request<PipedriveResponse<LeadLabel>>(`/leadLabels/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return response.data;
  }

  async deleteLeadLabel(id: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: string }>>(`/leadLabels/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Products
  // ===========================================================================

  async listProducts(params?: PaginationParams & { ownerId?: number }): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    queryParams.set('limit', String(limit));
    if (params?.cursor) queryParams.set('cursor', params.cursor);
    if (params?.ownerId) queryParams.set('owner_id', String(params.ownerId));

    const response = await this.request<{ success: boolean; data: Product[]; additional_data?: { next_cursor?: string } }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products?${queryParams.toString()}`
    );
    const items = response.data || [];
    const nextCursor = response.additional_data?.next_cursor;

    return { items, count: items.length, hasMore: !!nextCursor, nextCursor };
  }

  async searchProducts(params: SearchParams): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    if (params.query) queryParams.set('term', params.query);
    queryParams.set('limit', String(params.limit || 20));

    const response = await this.request<{ success: boolean; data: { items: Array<{ item: Product }> } }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/search?${queryParams.toString()}`
    );
    const items = (response.data?.items || []).map((i) => i.item);

    return { items, count: items.length, hasMore: false };
  }

  async getProduct(id: number): Promise<Product> {
    const response = await this.request<{ success: boolean; data: Product }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${id}`
    );
    return response.data;
  }

  async createProduct(input: ProductCreateInput): Promise<Product> {
    const response = await this.request<{ success: boolean; data: Product }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products`,
      { method: 'POST', body: JSON.stringify(input) }
    );
    return response.data;
  }

  async updateProduct(id: number, input: ProductUpdateInput): Promise<Product> {
    const response = await this.request<{ success: boolean; data: Product }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${id}`,
      { method: 'PATCH', body: JSON.stringify(input) }
    );
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.request<{ success: boolean }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${id}`,
      { method: 'DELETE' }
    );
  }

  async duplicateProduct(id: number): Promise<Product> {
    const response = await this.request<{ success: boolean; data: Product }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${id}/duplicate`,
      { method: 'POST' }
    );
    return response.data;
  }

  async listProductDeals(id: number, params?: PaginationParams): Promise<PaginatedResponse<Deal>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedriveDeal[]>>(
      `/products/${id}/deals?${queryParams.toString()}`
    );
    const items = (response.data || []).map((d) => this.mapDeal(d));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async listProductVariations(id: number): Promise<ProductVariation[]> {
    const response = await this.request<{ success: boolean; data: ProductVariation[] }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${id}/variations`
    );
    return response.data || [];
  }

  async createProductVariation(
    productId: number,
    name: string,
    prices?: Array<{ price: number; currency: string }>
  ): Promise<ProductVariation> {
    const response = await this.request<{ success: boolean; data: ProductVariation }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/products/${productId}/variations`,
      { method: 'POST', body: JSON.stringify({ name, prices }) }
    );
    return response.data;
  }

  // ===========================================================================
  // Notes
  // ===========================================================================

  async listNotes(
    params?: PaginationParams & { dealId?: number; personId?: number; orgId?: number; leadId?: string }
  ): Promise<PaginatedResponse<Note>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));
    if (params?.dealId) queryParams.set('deal_id', String(params.dealId));
    if (params?.personId) queryParams.set('person_id', String(params.personId));
    if (params?.orgId) queryParams.set('org_id', String(params.orgId));
    if (params?.leadId) queryParams.set('lead_id', params.leadId);

    const response = await this.request<PipedriveResponse<Note[]>>(`/notes?${queryParams.toString()}`);
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async getNote(id: number): Promise<Note> {
    const response = await this.request<PipedriveResponse<Note>>(`/notes/${id}`);
    return response.data;
  }

  async createNote(input: NoteCreateInput): Promise<Note> {
    const body: Record<string, unknown> = { content: input.content };
    if (input.dealId) body.deal_id = input.dealId;
    if (input.personId) body.person_id = input.personId;
    if (input.orgId) body.org_id = input.orgId;
    if (input.leadId) body.lead_id = input.leadId;
    if (input.projectId) body.project_id = input.projectId;
    if (input.pinnedToDealFlag !== undefined) body.pinned_to_deal_flag = input.pinnedToDealFlag ? 1 : 0;
    if (input.pinnedToPersonFlag !== undefined) body.pinned_to_person_flag = input.pinnedToPersonFlag ? 1 : 0;
    if (input.pinnedToOrgFlag !== undefined) body.pinned_to_organization_flag = input.pinnedToOrgFlag ? 1 : 0;

    const response = await this.request<PipedriveResponse<Note>>('/notes', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateNote(id: number, input: NoteUpdateInput): Promise<Note> {
    const body: Record<string, unknown> = {};
    if (input.content) body.content = input.content;
    if (input.pinnedToDealFlag !== undefined) body.pinned_to_deal_flag = input.pinnedToDealFlag ? 1 : 0;
    if (input.pinnedToPersonFlag !== undefined) body.pinned_to_person_flag = input.pinnedToPersonFlag ? 1 : 0;
    if (input.pinnedToOrgFlag !== undefined) body.pinned_to_organization_flag = input.pinnedToOrgFlag ? 1 : 0;

    const response = await this.request<PipedriveResponse<Note>>(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteNote(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/notes/${id}`, { method: 'DELETE' });
  }

  async listNoteComments(noteId: number): Promise<NoteComment[]> {
    const response = await this.request<PipedriveResponse<NoteComment[]>>(`/notes/${noteId}/comments`);
    return response.data || [];
  }

  async addNoteComment(noteId: number, content: string): Promise<NoteComment> {
    const response = await this.request<PipedriveResponse<NoteComment>>(`/notes/${noteId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
    return response.data;
  }

  async deleteNoteComment(noteId: number, commentId: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: string }>>(`/notes/${noteId}/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Files
  // ===========================================================================

  async listFiles(params?: PaginationParams): Promise<PaginatedResponse<PipedriveFile>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedriveFile[]>>(`/files?${queryParams.toString()}`);
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async getFile(id: number): Promise<PipedriveFile> {
    const response = await this.request<PipedriveResponse<PipedriveFile>>(`/files/${id}`);
    return response.data;
  }

  async updateFile(id: number, input: FileUpdateInput): Promise<PipedriveFile> {
    const response = await this.request<PipedriveResponse<PipedriveFile>>(`/files/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return response.data;
  }

  async deleteFile(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/files/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Projects
  // ===========================================================================

  async listProjects(params?: PaginationParams): Promise<PaginatedResponse<Project>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<Project[]>>(`/projects?${queryParams.toString()}`);
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async getProject(id: number): Promise<Project> {
    const response = await this.request<PipedriveResponse<Project>>(`/projects/${id}`);
    return response.data;
  }

  async createProject(input: ProjectCreateInput): Promise<Project> {
    const body: Record<string, unknown> = { title: input.title, board_id: input.boardId };
    if (input.phaseId) body.phase_id = input.phaseId;
    if (input.description) body.description = input.description;
    if (input.ownerId) body.owner_id = input.ownerId;
    if (input.dealIds) body.deal_ids = input.dealIds;
    if (input.orgId) body.org_id = input.orgId;
    if (input.personId) body.person_id = input.personId;
    if (input.startDate) body.start_date = input.startDate;
    if (input.endDate) body.end_date = input.endDate;
    if (input.templateId) body.template_id = input.templateId;

    const response = await this.request<PipedriveResponse<Project>>('/projects', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateProject(id: number, input: ProjectUpdateInput): Promise<Project> {
    const body: Record<string, unknown> = {};
    if (input.title) body.title = input.title;
    if (input.phaseId) body.phase_id = input.phaseId;
    if (input.description) body.description = input.description;
    if (input.status) body.status = input.status;
    if (input.ownerId) body.owner_id = input.ownerId;
    if (input.dealIds) body.deal_ids = input.dealIds;
    if (input.orgId) body.org_id = input.orgId;
    if (input.personId) body.person_id = input.personId;
    if (input.startDate) body.start_date = input.startDate;
    if (input.endDate) body.end_date = input.endDate;

    const response = await this.request<PipedriveResponse<Project>>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteProject(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/projects/${id}`, { method: 'DELETE' });
  }

  async archiveProject(id: number): Promise<void> {
    await this.request<PipedriveResponse<Project>>(`/projects/${id}/archive`, { method: 'POST' });
  }

  async listProjectBoards(): Promise<ProjectBoard[]> {
    const response = await this.request<PipedriveResponse<ProjectBoard[]>>('/projects/boards');
    return response.data || [];
  }

  async listProjectPhases(boardId?: number): Promise<ProjectPhase[]> {
    const queryParams = boardId ? `?board_id=${boardId}` : '';
    const response = await this.request<PipedriveResponse<ProjectPhase[]>>(`/projects/phases${queryParams}`);
    return response.data || [];
  }

  async listProjectTasks(projectId: number): Promise<unknown[]> {
    const response = await this.request<PipedriveResponse<unknown[]>>(`/projects/${projectId}/tasks`);
    return response.data || [];
  }

  // ===========================================================================
  // Goals
  // ===========================================================================

  async listGoals(): Promise<Goal[]> {
    const response = await this.request<PipedriveResponse<Goal[]>>('/goals');
    return response.data || [];
  }

  async createGoal(input: GoalCreateInput): Promise<Goal> {
    const body: Record<string, unknown> = {
      title: input.title,
      assignee: input.assignee,
      type: input.type,
      expected_outcome: input.expectedOutcome,
      duration: input.duration,
      interval: input.interval,
    };

    const response = await this.request<PipedriveResponse<Goal>>('/goals', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateGoal(id: string, input: GoalUpdateInput): Promise<Goal> {
    const body: Record<string, unknown> = {};
    if (input.title) body.title = input.title;
    if (input.assignee) body.assignee = input.assignee;
    if (input.type) body.type = input.type;
    if (input.expectedOutcome) body.expected_outcome = input.expectedOutcome;
    if (input.duration) body.duration = input.duration;
    if (input.interval) body.interval = input.interval;

    const response = await this.request<PipedriveResponse<Goal>>(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteGoal(id: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: string }>>(`/goals/${id}`, { method: 'DELETE' });
  }

  async getGoalResults(id: string): Promise<GoalResult[]> {
    const response = await this.request<PipedriveResponse<GoalResult[]>>(`/goals/${id}/results`);
    return response.data || [];
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(): Promise<User[]> {
    const response = await this.request<PipedriveResponse<User[]>>('/users');
    return response.data || [];
  }

  async getUser(id: number): Promise<User> {
    const response = await this.request<PipedriveResponse<User>>(`/users/${id}`);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<PipedriveResponse<User>>('/users/me');
    return response.data;
  }

  async createUser(input: UserCreateInput): Promise<User> {
    const body: Record<string, unknown> = { name: input.name, email: input.email };
    if (input.activeFlag !== undefined) body.active_flag = input.activeFlag;

    const response = await this.request<PipedriveResponse<User>>('/users', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateUser(id: number, input: UserUpdateInput): Promise<User> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.email) body.email = input.email;
    if (input.activeFlag !== undefined) body.active_flag = input.activeFlag;

    const response = await this.request<PipedriveResponse<User>>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async getUserPermissions(id: number): Promise<UserPermission> {
    const response = await this.request<PipedriveResponse<UserPermission>>(`/users/${id}/permissions`);
    return response.data;
  }

  // ===========================================================================
  // Roles
  // ===========================================================================

  async listRoles(): Promise<Role[]> {
    const response = await this.request<PipedriveResponse<Role[]>>('/roles');
    return response.data || [];
  }

  async getRole(id: number): Promise<Role> {
    const response = await this.request<PipedriveResponse<Role>>(`/roles/${id}`);
    return response.data;
  }

  async createRole(input: RoleCreateInput): Promise<Role> {
    const body: Record<string, unknown> = { name: input.name };
    if (input.parentRoleId) body.parent_role_id = input.parentRoleId;

    const response = await this.request<PipedriveResponse<Role>>('/roles', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateRole(id: number, input: RoleUpdateInput): Promise<Role> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.parentRoleId) body.parent_role_id = input.parentRoleId;

    const response = await this.request<PipedriveResponse<Role>>(`/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteRole(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/roles/${id}`, { method: 'DELETE' });
  }

  async listPermissionSets(): Promise<PermissionSet[]> {
    const response = await this.request<PipedriveResponse<PermissionSet[]>>('/permissionSets');
    return response.data || [];
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(): Promise<Webhook[]> {
    const response = await this.request<PipedriveResponse<Webhook[]>>('/webhooks');
    return response.data || [];
  }

  async createWebhook(input: WebhookCreateInput): Promise<Webhook> {
    const body: Record<string, unknown> = {
      subscription_url: input.subscriptionUrl,
      event_action: input.eventAction,
      event_object: input.eventObject,
    };
    if (input.userId) body.user_id = input.userId;
    if (input.httpAuthUser) body.http_auth_user = input.httpAuthUser;
    if (input.httpAuthPassword) body.http_auth_password = input.httpAuthPassword;
    if (input.version) body.version = input.version;

    const response = await this.request<PipedriveResponse<Webhook>>('/webhooks', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteWebhook(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/webhooks/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Filters
  // ===========================================================================

  async listFilters(type?: string): Promise<Filter[]> {
    const queryParams = type ? `?type=${type}` : '';
    const response = await this.request<PipedriveResponse<Filter[]>>(`/filters${queryParams}`);
    return response.data || [];
  }

  async getFilter(id: number): Promise<Filter> {
    const response = await this.request<PipedriveResponse<Filter>>(`/filters/${id}`);
    return response.data;
  }

  async createFilter(input: FilterCreateInput): Promise<Filter> {
    const response = await this.request<PipedriveResponse<Filter>>('/filters', {
      method: 'POST',
      body: JSON.stringify({ name: input.name, type: input.type, conditions: input.conditions }),
    });
    return response.data;
  }

  async updateFilter(id: number, input: FilterUpdateInput): Promise<Filter> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.conditions) body.conditions = input.conditions;

    const response = await this.request<PipedriveResponse<Filter>>(`/filters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteFilter(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/filters/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Custom Fields
  // ===========================================================================

  async listPersonFields(): Promise<CustomField[]> {
    const response = await this.request<PipedriveResponse<CustomField[]>>('/personFields');
    return response.data || [];
  }

  async createPersonField(input: CustomFieldCreateInput): Promise<CustomField> {
    const body: Record<string, unknown> = { name: input.name, field_type: input.fieldType };
    if (input.options) body.options = input.options;
    if (input.addVisibleFlag !== undefined) body.add_visible_flag = input.addVisibleFlag;

    const response = await this.request<PipedriveResponse<CustomField>>('/personFields', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updatePersonField(id: number, input: CustomFieldUpdateInput): Promise<CustomField> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.options) body.options = input.options;
    if (input.addVisibleFlag !== undefined) body.add_visible_flag = input.addVisibleFlag;

    const response = await this.request<PipedriveResponse<CustomField>>(`/personFields/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deletePersonField(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/personFields/${id}`, { method: 'DELETE' });
  }

  async listDealFields(): Promise<CustomField[]> {
    const response = await this.request<PipedriveResponse<CustomField[]>>('/dealFields');
    return response.data || [];
  }

  async createDealField(input: CustomFieldCreateInput): Promise<CustomField> {
    const body: Record<string, unknown> = { name: input.name, field_type: input.fieldType };
    if (input.options) body.options = input.options;
    if (input.addVisibleFlag !== undefined) body.add_visible_flag = input.addVisibleFlag;

    const response = await this.request<PipedriveResponse<CustomField>>('/dealFields', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async listOrgFields(): Promise<CustomField[]> {
    const response = await this.request<PipedriveResponse<CustomField[]>>('/organizationFields');
    return response.data || [];
  }

  async listProductFields(): Promise<CustomField[]> {
    const response = await this.request<PipedriveResponse<CustomField[]>>('/productFields');
    return response.data || [];
  }

  // ===========================================================================
  // Currencies
  // ===========================================================================

  async listCurrencies(): Promise<Currency[]> {
    const response = await this.request<PipedriveResponse<Currency[]>>('/currencies');
    return response.data || [];
  }

  // ===========================================================================
  // Organization Relationships
  // ===========================================================================

  async listOrgRelationships(orgId: number): Promise<OrganizationRelationship[]> {
    const response = await this.request<PipedriveResponse<OrganizationRelationship[]>>(
      `/organizationRelationships?org_id=${orgId}`
    );
    return response.data || [];
  }

  async createOrgRelationship(input: OrganizationRelationshipCreateInput): Promise<OrganizationRelationship> {
    const response = await this.request<PipedriveResponse<OrganizationRelationship>>('/organizationRelationships', {
      method: 'POST',
      body: JSON.stringify({
        org_id: input.orgId,
        type: input.type,
        rel_owner_org_id: input.relOwnerOrgId,
        rel_linked_org_id: input.relLinkedOrgId,
      }),
    });
    return response.data;
  }

  async deleteOrgRelationship(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/organizationRelationships/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Enhanced Deal Operations
  // ===========================================================================

  async listDealFollowers(dealId: number): Promise<DealFollower[]> {
    const response = await this.request<{ success: boolean; data: DealFollower[] }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/followers`
    );
    return response.data || [];
  }

  async addDealFollower(dealId: number, userId: number): Promise<DealFollower> {
    const response = await this.request<{ success: boolean; data: DealFollower }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/followers`,
      { method: 'POST', body: JSON.stringify({ user_id: userId }) }
    );
    return response.data;
  }

  async removeDealFollower(dealId: number, userId: number): Promise<void> {
    await this.request<{ success: boolean }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/followers/${userId}`,
      { method: 'DELETE' }
    );
  }

  async listDealParticipants(dealId: number): Promise<DealParticipant[]> {
    const response = await this.request<PipedriveResponse<DealParticipant[]>>(`/deals/${dealId}/participants`);
    return response.data || [];
  }

  async addDealParticipant(dealId: number, personId: number): Promise<DealParticipant> {
    const response = await this.request<PipedriveResponse<DealParticipant>>(`/deals/${dealId}/participants`, {
      method: 'POST',
      body: JSON.stringify({ person_id: personId }),
    });
    return response.data;
  }

  async removeDealParticipant(dealId: number, personId: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/deals/${dealId}/participants/${personId}`, {
      method: 'DELETE',
    });
  }

  async listDealProducts(dealId: number): Promise<DealProduct[]> {
    const response = await this.request<{ success: boolean; data: DealProduct[] }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/products`
    );
    return response.data || [];
  }

  async addDealProduct(dealId: number, input: DealProductAddInput): Promise<DealProduct> {
    const body: Record<string, unknown> = {
      product_id: input.productId,
      item_price: input.itemPrice,
      quantity: input.quantity,
    };
    if (input.discount !== undefined) body.discount = input.discount;
    if (input.tax !== undefined) body.tax = input.tax;
    if (input.enabledFlag !== undefined) body.enabled_flag = input.enabledFlag;
    if (input.productVariationId) body.product_variation_id = input.productVariationId;
    if (input.comments) body.comments = input.comments;

    const response = await this.request<{ success: boolean; data: DealProduct }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/products`,
      { method: 'POST', body: JSON.stringify(body) }
    );
    return response.data;
  }

  async updateDealProduct(
    dealId: number,
    productAttachmentId: number,
    input: Partial<DealProductAddInput>
  ): Promise<DealProduct> {
    const body: Record<string, unknown> = {};
    if (input.itemPrice !== undefined) body.item_price = input.itemPrice;
    if (input.quantity !== undefined) body.quantity = input.quantity;
    if (input.discount !== undefined) body.discount = input.discount;
    if (input.tax !== undefined) body.tax = input.tax;
    if (input.enabledFlag !== undefined) body.enabled_flag = input.enabledFlag;
    if (input.comments) body.comments = input.comments;

    const response = await this.request<{ success: boolean; data: DealProduct }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/products/${productAttachmentId}`,
      { method: 'PATCH', body: JSON.stringify(body) }
    );
    return response.data;
  }

  async removeDealProduct(dealId: number, productAttachmentId: number): Promise<void> {
    await this.request<{ success: boolean }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/products/${productAttachmentId}`,
      { method: 'DELETE' }
    );
  }

  async listDealDiscounts(dealId: number): Promise<DealDiscount[]> {
    const response = await this.request<{ success: boolean; data: DealDiscount[] }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/discounts`
    );
    return response.data || [];
  }

  async addDealDiscount(dealId: number, input: DealDiscountAddInput): Promise<DealDiscount> {
    const response = await this.request<{ success: boolean; data: DealDiscount }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/discounts`,
      { method: 'POST', body: JSON.stringify({ type: input.type, value: input.value }) }
    );
    return response.data;
  }

  async mergeDeals(dealId: number, mergeWithId: number): Promise<Deal> {
    const response = await this.request<{ success: boolean; data: PipedriveDeal }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/deals/${dealId}/merge`,
      { method: 'PUT', body: JSON.stringify({ merge_with_id: mergeWithId }) }
    );
    return this.mapDeal(response.data);
  }

  async duplicateDeal(dealId: number): Promise<Deal> {
    const response = await this.request<PipedriveResponse<PipedriveDeal>>(`/deals/${dealId}/duplicate`, {
      method: 'POST',
    });
    return this.mapDeal(response.data);
  }

  async getDealChangelog(dealId: number): Promise<unknown[]> {
    const response = await this.request<PipedriveResponse<unknown[]>>(`/deals/${dealId}/changelog`);
    return response.data || [];
  }

  async listDealFiles(dealId: number): Promise<PipedriveFile[]> {
    const response = await this.request<PipedriveResponse<PipedriveFile[]>>(`/deals/${dealId}/files`);
    return response.data || [];
  }

  async listDealMailMessages(dealId: number): Promise<unknown[]> {
    const response = await this.request<PipedriveResponse<unknown[]>>(`/deals/${dealId}/mailMessages`);
    return response.data || [];
  }

  // ===========================================================================
  // Enhanced Person Operations
  // ===========================================================================

  async listPersonFollowers(personId: number): Promise<unknown[]> {
    const response = await this.request<{ success: boolean; data: unknown[] }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/persons/${personId}/followers`
    );
    return response.data || [];
  }

  async addPersonFollower(personId: number, userId: number): Promise<unknown> {
    const response = await this.request<{ success: boolean; data: unknown }>(
      `${this.baseUrl.replace('/v1', '')}/api/v2/persons/${personId}/followers`,
      { method: 'POST', body: JSON.stringify({ user_id: userId }) }
    );
    return response.data;
  }

  async listPersonDeals(personId: number): Promise<Deal[]> {
    const response = await this.request<PipedriveResponse<PipedriveDeal[]>>(`/persons/${personId}/deals`);
    return (response.data || []).map((d) => this.mapDeal(d));
  }

  async listPersonActivities(personId: number): Promise<Activity[]> {
    const response = await this.request<PipedriveResponse<PipedriveActivity[]>>(`/persons/${personId}/activities`);
    return (response.data || []).map((a) => this.mapActivity(a));
  }

  async listPersonFiles(personId: number): Promise<PipedriveFile[]> {
    const response = await this.request<PipedriveResponse<PipedriveFile[]>>(`/persons/${personId}/files`);
    return response.data || [];
  }

  async mergePersons(personId: number, mergeWithId: number): Promise<Contact> {
    const response = await this.request<PipedriveResponse<PipedrivePerson>>(`/persons/${personId}/merge`, {
      method: 'PUT',
      body: JSON.stringify({ merge_with_id: mergeWithId }),
    });
    return this.mapPerson(response.data);
  }

  // ===========================================================================
  // Call Logs
  // ===========================================================================

  async listCallLogs(): Promise<CallLog[]> {
    const response = await this.request<PipedriveResponse<CallLog[]>>('/callLogs');
    return response.data || [];
  }

  async getCallLog(id: string): Promise<CallLog> {
    const response = await this.request<PipedriveResponse<CallLog>>(`/callLogs/${id}`);
    return response.data;
  }

  async createCallLog(input: CallLogCreateInput): Promise<CallLog> {
    const body: Record<string, unknown> = {
      to_phone_number: input.toPhoneNumber,
      start_time: input.startTime,
      end_time: input.endTime,
    };
    if (input.fromPhoneNumber) body.from_phone_number = input.fromPhoneNumber;
    if (input.duration !== undefined) body.duration = input.duration;
    if (input.outcome) body.outcome = input.outcome;
    if (input.personId) body.person_id = input.personId;
    if (input.orgId) body.org_id = input.orgId;
    if (input.dealId) body.deal_id = input.dealId;
    if (input.note) body.note = input.note;

    const response = await this.request<PipedriveResponse<CallLog>>('/callLogs', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteCallLog(id: string): Promise<void> {
    await this.request<PipedriveResponse<{ id: string }>>(`/callLogs/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Mail
  // ===========================================================================

  async listMailThreads(params?: PaginationParams): Promise<PaginatedResponse<MailThread>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<MailThread[]>>(
      `/mailbox/mailThreads?${queryParams.toString()}`
    );
    const items = response.data || [];
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }

  async getMailThread(id: number): Promise<MailThread> {
    const response = await this.request<PipedriveResponse<MailThread>>(`/mailbox/mailThreads/${id}`);
    return response.data;
  }

  async getMailMessage(id: number): Promise<MailMessage> {
    const response = await this.request<PipedriveResponse<MailMessage>>(`/mailbox/mailMessages/${id}`);
    return response.data;
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async globalSearch(term: string, itemTypes?: string[], limit?: number): Promise<unknown[]> {
    const queryParams = new URLSearchParams();
    queryParams.set('term', term);
    if (itemTypes && itemTypes.length > 0) queryParams.set('item_types', itemTypes.join(','));
    if (limit) queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<{ items: unknown[] }>>(`/itemSearch?${queryParams.toString()}`);
    return response.data?.items || [];
  }

  async listRecents(sinceTimestamp: string, items?: string[], limit?: number): Promise<unknown[]> {
    const queryParams = new URLSearchParams();
    queryParams.set('since_timestamp', sinceTimestamp);
    if (items && items.length > 0) queryParams.set('items', items.join(','));
    if (limit) queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<unknown[]>>(`/recents?${queryParams.toString()}`);
    return response.data || [];
  }

  // ===========================================================================
  // Activity Types
  // ===========================================================================

  async listActivityTypes(): Promise<ActivityTypeEntity[]> {
    const response = await this.request<PipedriveResponse<ActivityTypeEntity[]>>('/activityTypes');
    return response.data || [];
  }

  async createActivityType(input: ActivityTypeCreateInput): Promise<ActivityTypeEntity> {
    const body: Record<string, unknown> = { name: input.name, icon_key: input.iconKey };
    if (input.color) body.color = input.color;

    const response = await this.request<PipedriveResponse<ActivityTypeEntity>>('/activityTypes', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateActivityType(id: number, input: ActivityTypeUpdateInput): Promise<ActivityTypeEntity> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.iconKey) body.icon_key = input.iconKey;
    if (input.color) body.color = input.color;
    if (input.orderNr !== undefined) body.order_nr = input.orderNr;

    const response = await this.request<PipedriveResponse<ActivityTypeEntity>>(`/activityTypes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteActivityType(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/activityTypes/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Stages
  // ===========================================================================

  async listStages(pipelineId?: number): Promise<Stage[]> {
    const queryParams = pipelineId ? `?pipeline_id=${pipelineId}` : '';
    const response = await this.request<PipedriveResponse<Stage[]>>(`/stages${queryParams}`);
    return response.data || [];
  }

  async getStage(id: number): Promise<Stage> {
    const response = await this.request<PipedriveResponse<Stage>>(`/stages/${id}`);
    return response.data;
  }

  async createStage(input: StageCreateInput): Promise<Stage> {
    const body: Record<string, unknown> = { name: input.name, pipeline_id: input.pipelineId };
    if (input.dealProbability !== undefined) body.deal_probability = input.dealProbability;
    if (input.rottenFlag !== undefined) body.rotten_flag = input.rottenFlag;
    if (input.rottenDays !== undefined) body.rotten_days = input.rottenDays;

    const response = await this.request<PipedriveResponse<Stage>>('/stages', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async updateStage(id: number, input: StageUpdateInput): Promise<Stage> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.orderNr !== undefined) body.order_nr = input.orderNr;
    if (input.dealProbability !== undefined) body.deal_probability = input.dealProbability;
    if (input.rottenFlag !== undefined) body.rotten_flag = input.rottenFlag;
    if (input.rottenDays !== undefined) body.rotten_days = input.rottenDays;

    const response = await this.request<PipedriveResponse<Stage>>(`/stages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return response.data;
  }

  async deleteStage(id: number): Promise<void> {
    await this.request<PipedriveResponse<{ id: number }>>(`/stages/${id}`, { method: 'DELETE' });
  }

  async listStageDeals(stageId: number, params?: PaginationParams): Promise<PaginatedResponse<Deal>> {
    const queryParams = new URLSearchParams();
    const limit = params?.limit || 20;
    const start = params?.offset || 0;
    queryParams.set('start', String(start));
    queryParams.set('limit', String(limit));

    const response = await this.request<PipedriveResponse<PipedriveDeal[]>>(
      `/stages/${stageId}/deals?${queryParams.toString()}`
    );
    const items = (response.data || []).map((d) => this.mapDeal(d));
    const hasMore = response.additional_data?.pagination?.more_items_in_collection ?? false;

    return { items, count: items.length, hasMore, nextCursor: hasMore ? String(start + limit) : undefined };
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a CRM client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createCrmClient(credentials: TenantCredentials): CrmClient {
  return new CrmClientImpl(credentials);
}
