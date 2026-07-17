PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  notes TEXT,
  label_company_info TEXT,
  label_logo_url TEXT,
  item_custom_field_schema TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'secretary',
  phone TEXT,
  commission_percent REAL NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  document TEXT,
  member_code TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  birth_date TEXT,
  baptism_date TEXT,
  membership_date TEXT,
  address TEXT,
  notes TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS visitors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  first_visit_at INTEGER,
  how_knew TEXT,
  notes TEXT,
  converted_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS ministries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  leader_staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS ministry_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ministry_id INTEGER NOT NULL REFERENCES ministries(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(ministry_id, member_id)
);

CREATE TABLE IF NOT EXISTS financial_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  amount REAL NOT NULL DEFAULT 0,
  entry_date TEXT NOT NULL,
  category TEXT,
  payment_method TEXT,
  notes TEXT,
  receipt_code TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  acquisition_date TEXT,
  value REAL DEFAULT 0,
  location_label TEXT,
  condition_label TEXT,
  notes TEXT,
  photo_data TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER,
  event_type TEXT,
  ministry_id INTEGER REFERENCES ministries(id) ON DELETE SET NULL,
  location_label TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS index_staff_on_team_id ON staff(team_id);
CREATE INDEX IF NOT EXISTS index_members_on_team_id ON members(team_id);
CREATE INDEX IF NOT EXISTS index_members_on_birth_date ON members(birth_date);
CREATE INDEX IF NOT EXISTS index_members_on_member_code ON members(member_code);
CREATE INDEX IF NOT EXISTS index_visitors_on_team_id ON visitors(team_id);
CREATE INDEX IF NOT EXISTS index_ministries_on_team_id ON ministries(team_id);
CREATE INDEX IF NOT EXISTS index_ministry_members_on_ministry_id ON ministry_members(ministry_id);
CREATE INDEX IF NOT EXISTS index_ministry_members_on_member_id ON ministry_members(member_id);
CREATE INDEX IF NOT EXISTS index_financial_entries_on_team_id ON financial_entries(team_id);
CREATE INDEX IF NOT EXISTS index_financial_entries_on_entry_date ON financial_entries(entry_date);
CREATE INDEX IF NOT EXISTS index_financial_entries_on_kind ON financial_entries(kind);
CREATE INDEX IF NOT EXISTS index_assets_on_team_id ON assets(team_id);
CREATE INDEX IF NOT EXISTS index_events_on_team_id ON events(team_id);
CREATE INDEX IF NOT EXISTS index_events_on_starts_at ON events(starts_at);
