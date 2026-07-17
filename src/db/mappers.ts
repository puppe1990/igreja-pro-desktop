import type {
  ChurchAsset,
  ChurchEvent,
  EventStatus,
  FinancialEntry,
  FinancialKind,
  Member,
  MemberStatus,
  Ministry,
  MinistryMember,
  StaffMember,
  StaffRole,
  Team,
  TeamItemCustomFieldSchemaEntry,
  Visitor,
} from "./types";

function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value * 1000);
  if (typeof value === "string") return new Date(value);
  return new Date();
}

function parseJson<T>(value: unknown): T | null {
  if (value == null || value === "") return null;
  if (typeof value === "object") return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return null;
  }
}

export function mapTeamRow(row: Record<string, unknown>): Team {
  return {
    id: Number(row.id),
    name: String(row.name),
    notes: row.notes == null ? null : String(row.notes),
    labelCompanyInfo:
      row.label_company_info == null ? null : String(row.label_company_info),
    labelLogoUrl:
      row.label_logo_url == null ? null : String(row.label_logo_url),
    itemCustomFieldSchema: parseJson<TeamItemCustomFieldSchemaEntry[]>(
      row.item_custom_field_schema
    ),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
    memberCount:
      row.member_count == null ? undefined : Number(row.member_count),
    eventCount: row.event_count == null ? undefined : Number(row.event_count),
  };
}

export function mapStaffRow(row: Record<string, unknown>): StaffMember {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    name: String(row.name),
    role: String(row.role ?? "secretary") as StaffRole,
    phone: row.phone == null ? null : String(row.phone),
    commissionPercent: Number(row.commission_percent ?? 0),
    active: Number(row.active ?? 1) === 1,
    notes: row.notes == null ? null : String(row.notes),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapMemberRow(row: Record<string, unknown>): Member {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    name: String(row.name),
    phone: row.phone == null ? null : String(row.phone),
    email: row.email == null ? null : String(row.email),
    document: row.document == null ? null : String(row.document),
    memberCode: row.member_code == null ? null : String(row.member_code),
    status: String(row.status ?? "active") as MemberStatus,
    birthDate: row.birth_date == null ? null : String(row.birth_date),
    baptismDate: row.baptism_date == null ? null : String(row.baptism_date),
    membershipDate:
      row.membership_date == null ? null : String(row.membership_date),
    address: row.address == null ? null : String(row.address),
    notes: row.notes == null ? null : String(row.notes),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapVisitorRow(row: Record<string, unknown>): Visitor {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    name: String(row.name),
    phone: row.phone == null ? null : String(row.phone),
    email: row.email == null ? null : String(row.email),
    firstVisitAt:
      row.first_visit_at == null ? null : Number(row.first_visit_at) * 1000,
    howKnew: row.how_knew == null ? null : String(row.how_knew),
    notes: row.notes == null ? null : String(row.notes),
    convertedMemberId:
      row.converted_member_id == null
        ? null
        : Number(row.converted_member_id),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapMinistryRow(row: Record<string, unknown>): Ministry {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    name: String(row.name),
    description: row.description == null ? null : String(row.description),
    leaderStaffId:
      row.leader_staff_id == null ? null : Number(row.leader_staff_id),
    leaderName: row.leader_name == null ? null : String(row.leader_name),
    memberCount:
      row.member_count == null ? undefined : Number(row.member_count),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapMinistryMemberRow(
  row: Record<string, unknown>
): MinistryMember {
  return {
    id: Number(row.id),
    ministryId: Number(row.ministry_id),
    memberId: Number(row.member_id),
    role: String(row.role ?? "member"),
    memberName: row.member_name == null ? null : String(row.member_name),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapFinancialEntryRow(
  row: Record<string, unknown>
): FinancialEntry {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    kind: String(row.kind) as FinancialKind,
    memberId: row.member_id == null ? null : Number(row.member_id),
    memberName: row.member_name == null ? null : String(row.member_name),
    amount: Number(row.amount ?? 0),
    entryDate: String(row.entry_date),
    category: row.category == null ? null : String(row.category),
    paymentMethod:
      row.payment_method == null ? null : String(row.payment_method),
    notes: row.notes == null ? null : String(row.notes),
    receiptCode: row.receipt_code == null ? null : String(row.receipt_code),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapAssetRow(row: Record<string, unknown>): ChurchAsset {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    name: String(row.name),
    category: row.category == null ? null : String(row.category),
    acquisitionDate:
      row.acquisition_date == null ? null : String(row.acquisition_date),
    value: Number(row.value ?? 0),
    locationLabel:
      row.location_label == null ? null : String(row.location_label),
    conditionLabel:
      row.condition_label == null ? null : String(row.condition_label),
    notes: row.notes == null ? null : String(row.notes),
    photoData: row.photo_data == null ? null : String(row.photo_data),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function mapEventRow(row: Record<string, unknown>): ChurchEvent {
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    title: String(row.title),
    startsAt: Number(row.starts_at) * 1000,
    endsAt: row.ends_at == null ? null : Number(row.ends_at) * 1000,
    eventType: row.event_type == null ? null : String(row.event_type),
    ministryId: row.ministry_id == null ? null : Number(row.ministry_id),
    ministryName: row.ministry_name == null ? null : String(row.ministry_name),
    locationLabel:
      row.location_label == null ? null : String(row.location_label),
    notes: row.notes == null ? null : String(row.notes),
    status: String(row.status ?? "scheduled") as EventStatus,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}
