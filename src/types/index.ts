// Common Types used across the application

export type Channel = 'WHATSAPP' | 'SMS' | 'EMAIL';

export type BorrowerStatus = 'NEW' | 'CONTACTED' | 'PTP' | 'DISPUTE' | 'UNRESPONSIVE';

export type CampaignStatus = 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED';

export type MessageDirection = 'INCOMING' | 'OUTGOING';

export type MessageAction = 'ASK_INFO' | 'CONFIRM_PLAN' | 'REMIND_GENTLY' | 'ESCALATE_HUMAN';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalBorrowers: number;
  contacted: number;
  ptp: number;
  disputes: number;
  unresponsive: number;
  statusBreakdown: {
    NEW: number;
    CONTACTED: number;
    PTP: number;
    DISPUTE: number;
    UNRESPONSIVE: number;
  };
}

// LLM Generation Result
export interface LLMGenerationResult {
  replyText: string;
  subject?: string;
  action?: MessageAction | null;
  rawOutput?: string;
}

// CSV Upload Result
export interface CSVUploadResult {
  total: number;
  success: number;
  failed: number;
  errors: string[];
}
