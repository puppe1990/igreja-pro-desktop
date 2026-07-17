export type TeamItemCustomFieldSchemaEntry = {
  key: string;
  label: string;
  active: boolean;
};

export type Team = {
  id: number;
  name: string;
  notes: string | null;
  labelCompanyInfo: string | null;
  labelLogoUrl: string | null;
  itemCustomFieldSchema: TeamItemCustomFieldSchemaEntry[] | null;
  createdAt: Date;
  updatedAt: Date;
  memberCount?: number;
  eventCount?: number;
};

export type StaffRole =
  | "admin"
  | "pastor"
  | "secretary"
  | "leader"
  | "other";

export type StaffMember = {
  id: number;
  teamId: number;
  name: string;
  role: StaffRole;
  phone: string | null;
  commissionPercent: number;
  active: boolean;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type MemberStatus = "active" | "inactive" | "transferred";

export type Member = {
  id: number;
  teamId: number;
  name: string;
  phone: string | null;
  email: string | null;
  document: string | null;
  memberCode: string | null;
  status: MemberStatus;
  birthDate: string | null;
  baptismDate: string | null;
  membershipDate: string | null;
  address: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Visitor = {
  id: number;
  teamId: number;
  name: string;
  phone: string | null;
  email: string | null;
  firstVisitAt: number | null;
  howKnew: string | null;
  notes: string | null;
  convertedMemberId: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Ministry = {
  id: number;
  teamId: number;
  name: string;
  description: string | null;
  leaderStaffId: number | null;
  leaderName?: string | null;
  memberCount?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type MinistryMember = {
  id: number;
  ministryId: number;
  memberId: number;
  role: string;
  memberName?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type FinancialKind = "tithe" | "offering" | "donation" | "expense";

export type FinancialEntry = {
  id: number;
  teamId: number;
  kind: FinancialKind;
  memberId: number | null;
  memberName?: string | null;
  amount: number;
  entryDate: string;
  category: string | null;
  paymentMethod: string | null;
  notes: string | null;
  receiptCode: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ChurchAsset = {
  id: number;
  teamId: number;
  name: string;
  category: string | null;
  acquisitionDate: string | null;
  value: number;
  locationLabel: string | null;
  conditionLabel: string | null;
  notes: string | null;
  photoData: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type EventStatus = "scheduled" | "done" | "cancelled";

export type ChurchEvent = {
  id: number;
  teamId: number;
  title: string;
  startsAt: number;
  endsAt: number | null;
  eventType: string | null;
  ministryId: number | null;
  ministryName?: string | null;
  locationLabel: string | null;
  notes: string | null;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
};
