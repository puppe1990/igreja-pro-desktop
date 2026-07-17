import type {
  ChurchAsset,
  ChurchEvent,
  FinancialEntry,
  FinancialKind,
  Member,
  Ministry,
  MinistryMember,
  StaffMember,
  Team,
  Visitor,
} from "../db/types";

export type ServiceError = {
  code: string;
  message: string;
};

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ServiceError };

export type TeamDto = Team & { canDeleteTeam: boolean };
export type StaffDto = StaffMember;
export type MemberDto = Member;
export type VisitorDto = Visitor;
export type MinistryDto = Ministry;
export type MinistryMemberDto = MinistryMember;
export type FinancialEntryDto = FinancialEntry;
export type AssetDto = ChurchAsset;
export type EventDto = ChurchEvent;

export type SavedTeamDataFile = {
  filePath: string;
  fileName: string;
  directory: string;
};

export type TeamBackupImportSummary = {
  importedMembers: number;
  skippedMembers: number;
  updatedTeamSettings: boolean;
};

export type ReportStatsDto = {
  totalMembers: number;
  activeMembers: number;
  totalVisitors: number;
  totalEvents: number;
  totalAssets: number;
  assetValue: number;
  tithes: number;
  offerings: number;
  donations: number;
  expenses: number;
  balance: number;
  entriesByKind: Record<FinancialKind, number>;
  birthdaysThisMonth: Array<{
    id: number;
    name: string;
    birthDate: string;
  }>;
  upcomingEvents: Array<{
    id: number;
    title: string;
    startsAt: number;
    eventType: string | null;
  }>;
  recentEntries: Array<{
    id: number;
    kind: FinancialKind;
    amount: number;
    entryDate: string;
    memberName: string | null;
  }>;
};

export type DashboardDto = {
  activeMembers: number;
  visitors: number;
  monthTithes: number;
  monthOfferings: number;
  monthDonations: number;
  monthExpenses: number;
  monthBalance: number;
  birthdaysThisWeek: Array<{
    id: number;
    name: string;
    birthDate: string;
  }>;
  upcomingEvents: Array<{
    id: number;
    title: string;
    startsAt: number;
  }>;
};
