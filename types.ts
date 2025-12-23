/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { Video } from '@google/genai';

export enum AppState {
  IDLE,
  AUTH,
  DASHBOARD,
  LOADING,
  ERROR,
}

export enum UserRole {
  ADMIN = 'Admin',
  CLIENT = 'Client',
  PROVIDER = 'Provider',
  AGENT = 'Agent',
  REVIEWER = 'Reviewer',
  ACCOUNTANT = 'Accountant',
}

// --- SYSTEM AUDIT & SECURITY ---
export interface AuditEntry {
  id: string;
  action: string;
  user: string;
  userId: string;
  timestamp: string;
  entityType: 'User' | 'Account' | 'Claim' | 'Package' | 'Voucher' | 'Journal';
  entityId: string;
  note?: string;
  ipAddress?: string;
}

// Added Transaction interface
export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  status: string;
}

// Added SubUser interface
export interface SubUser {
  id: string;
  name: string;
  username: string;
  role: string;
  isActive: boolean;
}

// --- USERS & ENTITIES ---
export interface AccountantPermissions {
  canPostJournal: boolean;
  canManageCOA: boolean;
  canIssueVouchers: boolean;
  canViewReports: boolean;
  canManageCurrencies: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  username: string;
  password?: string;
  balance?: number;
  coverageLimit?: number;
  faceData?: string;
  packageId?: string;
  createdBy?: string;
  createdAt: string;
  permissions?: AccountantPermissions; 
  isActive: boolean;
}

export type ProviderType = 'Hospital' | 'Lab' | 'Pharmacy' | 'Clinic' | 'Imaging';
export type ProviderStatus = 'Verified' | 'Pending' | 'Suspended';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface ProviderProduct {
  id: string;
  name: string;
  price: number;
  commissionPercent: number;
}

export interface ProviderCategory {
  id: string;
  name: string;
  products: ProviderProduct[];
}

export interface ProviderDocument {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  description: string;
  pages: string[];
}

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  status: ProviderStatus;
  licenseNumber: string;
  city: string;
  facilityPhone: string;
  contactPerson: string;
  phone: string;
  email: string;
  bankAccount: string;
  riskLevel: RiskLevel;
  createdBy: string;
  creatorName?: string; // Added creatorName
  createdAt: string;
  categories: ProviderCategory[];
  balance: number;
  userId: string; // Links to User record
  documents: ProviderDocument[];
  username?: string; // Added username
  password?: string; // Added password
  isUserActive?: boolean; // Added isUserActive
  subUsers?: SubUser[]; // Added subUsers
  auditLog?: AuditEntry[]; // Added auditLog
}

// --- ACCOUNTING ENGINE ---
export interface Currency {
  code: string;
  name: string;
  rate: number;
  symbol: string;
  isBase: boolean;
}

export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

export interface ChartOfAccount {
  id: string;
  code: string; // Hierarchical code (e.g., 1100.01)
  name: string;
  type: AccountType;
  balance: number;
  currencyCode: string;
  parentId?: string;
  isSystem: boolean;
  linkedEntityId?: string; // Links to ProviderId, ClientId, or AgentId
  linkedEntityType?: 'Provider' | 'Client' | 'Agent' | 'Staff';
}

export interface JournalEntryLine {
  accountId: string;
  debit: number;
  credit: number;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  lines: JournalEntryLine[];
  attachments: string[];
  status: 'Draft' | 'Posted';
  createdBy: string;
  aiVerified: boolean;
}

export interface Voucher {
  id: string;
  type: 'Receipt' | 'Payment';
  date: string;
  amount: number;
  currencyCode: string;
  fromToAccountId: string;
  contraAccountId: string;
  description: string;
  attachments: string[];
  status: 'Pending' | 'Approved';
  referenceNo: string;
}

// --- INSURANCE CORE ---
export interface MasterProduct {
  id: string;
  name: string;
  categoryType: string;
}

export interface CategoryConfig {
  active: boolean;
  limit: number;
  visitLimit: number;
  productIds: string[];
}

export type PaymentMethod = 'Full' | 'Installments';
export type CeilingDistribution = 'LumpSum' | 'Monthly';

export interface InsurancePackage {
  id: string;
  name: string;
  status: 'Active' | 'Inactive';
  price: number;
  coverageLimit: number;
  visitLimit: number;
  deductible: number;
  paymentMethod: PaymentMethod;
  distributionType: CeilingDistribution;
  createdBy: string;
  creatorName?: string; // Added creatorName
  createdAt: string;
  auditLog?: AuditEntry[]; // Added auditLog
  categories: {
    hospital: CategoryConfig;
    lab: CategoryConfig;
    imaging: CategoryConfig;
    pharmacy: CategoryConfig;
    clinic: CategoryConfig;
  };
}

export interface Claim {
  id: string;
  providerId: string;
  clientId: string;
  productId: string;
  amount: number;
  commissionAmount: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Manual_Review';
  date: string;
  prescriptionImage?: string;
  aiNotes?: string;
  serviceType: string;
}

// --- DATABASE STATE CONTAINER ---
export interface SystemDatabase {
  users: User[];
  providers: Provider[];
  accounts: ChartOfAccount[];
  journalEntries: JournalEntry[];
  vouchers: Voucher[];
  packages: InsurancePackage[];
  claims: Claim[];
  currencies: Currency[];
  inventory: MasterProduct[];
  auditLogs: AuditEntry[];
}

// --- MISC ---
export interface ImageFile {
  file: File;
  base64: string;
}

export interface VideoFile {
  file: File;
  base64: string;
}

export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
}

export enum Resolution {
  P720 = '720p',
  P1080 = '1080p',
}

export enum VeoModel {
  VEO = 'veo-3.1-generate-preview',
  VEO_FAST = 'veo-3.1-fast-generate-preview',
}

export enum GenerationMode {
  TEXT_TO_VIDEO = 'Text-to-Video',
  FRAMES_TO_VIDEO = 'Frames-to-Video',
  REFERENCES_TO_VIDEO = 'References-to-Video',
  EXTEND_VIDEO = 'Extend-Video',
}

export interface GenerateVideoParams {
  prompt: string;
  model: VeoModel;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  mode: GenerationMode;
  startFrame?: ImageFile | null;
  endFrame?: ImageFile | null;
  referenceImages?: ImageFile[];
  styleImage?: ImageFile | null;
  inputVideo?: VideoFile | null;
  inputVideoObject?: Video | null;
  isLooping?: boolean;
}