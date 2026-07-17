use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Value};

fn optional_string(payload: &Value, key: &str) -> Option<String> {
    payload.get(key).and_then(|value| {
        if value.is_null() {
            None
        } else {
            value.as_str().map(str::to_string)
        }
    })
}

fn optional_f64(payload: &Value, key: &str) -> Option<f64> {
    payload.get(key).and_then(|value| {
        if value.is_null() {
            None
        } else {
            value.as_f64()
        }
    })
}

fn optional_i64(payload: &Value, key: &str) -> Option<i64> {
    payload.get(key).and_then(|value| {
        if value.is_null() {
            None
        } else {
            value.as_i64().or_else(|| value.as_f64().map(|n| n as i64))
        }
    })
}

fn require_name(payload: &Value, field: &str, label: &str) -> Result<String, String> {
    payload
        .get(field)
        .and_then(|v| v.as_str())
        .map(str::trim)
        .filter(|v| !v.is_empty())
        .map(str::to_string)
        .ok_or_else(|| format!("{label} is required"))
}

// ---- Members ----

fn member_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "name": row.get::<_, String>(2)?,
        "phone": row.get::<_, Option<String>>(3)?,
        "email": row.get::<_, Option<String>>(4)?,
        "document": row.get::<_, Option<String>>(5)?,
        "memberCode": row.get::<_, Option<String>>(6)?,
        "status": row.get::<_, String>(7)?,
        "birthDate": row.get::<_, Option<String>>(8)?,
        "baptismDate": row.get::<_, Option<String>>(9)?,
        "membershipDate": row.get::<_, Option<String>>(10)?,
        "address": row.get::<_, Option<String>>(11)?,
        "notes": row.get::<_, Option<String>>(12)?,
        "createdAt": row.get::<_, i64>(13)? * 1000,
        "updatedAt": row.get::<_, i64>(14)? * 1000,
    }))
}

const MEMBER_COLS: &str = "id, team_id, name, phone, email, document, member_code, status,
    birth_date, baptism_date, membership_date, address, notes, created_at, updated_at";

pub fn list_members(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {MEMBER_COLS} FROM members WHERE team_id = ? ORDER BY name ASC"
        ))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], member_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_member(conn: &Connection, team_id: i64, member_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {MEMBER_COLS} FROM members WHERE id = ? AND team_id = ?"
        ))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![member_id, team_id], member_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_member(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let name = require_name(payload, "name", "Member name")?;
    conn.execute(
        "INSERT INTO members (
            team_id, name, phone, email, document, member_code, status,
            birth_date, baptism_date, membership_date, address, notes, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            name,
            optional_string(payload, "phone"),
            optional_string(payload, "email"),
            optional_string(payload, "document"),
            optional_string(payload, "memberCode"),
            optional_string(payload, "status").unwrap_or_else(|| "active".into()),
            optional_string(payload, "birthDate"),
            optional_string(payload, "baptismDate"),
            optional_string(payload, "membershipDate"),
            optional_string(payload, "address"),
            optional_string(payload, "notes"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_member(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load member".into())
}

pub fn update_member(
    conn: &Connection,
    team_id: i64,
    member_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_member(conn, team_id, member_id)?.is_none() {
        return Ok(None);
    }
    let fields = [
        ("name", "name"),
        ("phone", "phone"),
        ("email", "email"),
        ("document", "document"),
        ("memberCode", "member_code"),
        ("status", "status"),
        ("birthDate", "birth_date"),
        ("baptismDate", "baptism_date"),
        ("membershipDate", "membership_date"),
        ("address", "address"),
        ("notes", "notes"),
    ];
    for (json_key, col) in fields {
        if payload.get(json_key).is_some() {
            let value = optional_string(payload, json_key);
            if json_key == "name" {
                let name = value.filter(|v| !v.is_empty()).ok_or_else(|| "Member name is required".to_string())?;
                conn.execute(
                    &format!("UPDATE members SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                    params![name, member_id, team_id],
                )
                .map_err(|e| e.to_string())?;
            } else {
                conn.execute(
                    &format!("UPDATE members SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                    params![value, member_id, team_id],
                )
                .map_err(|e| e.to_string())?;
            }
        }
    }
    get_member(conn, team_id, member_id)
}

pub fn delete_member(conn: &Connection, team_id: i64, member_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM members WHERE id = ? AND team_id = ?",
            params![member_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

pub fn list_birthdays(conn: &Connection, team_id: i64, month: i64) -> Result<Vec<Value>, String> {
    let month_pad = format!("{:02}", month);
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {MEMBER_COLS} FROM members
             WHERE team_id = ? AND birth_date IS NOT NULL AND substr(birth_date, 6, 2) = ?
             ORDER BY substr(birth_date, 9, 2) ASC, name ASC"
        ))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id, month_pad], member_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

// ---- Visitors ----

fn visitor_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "name": row.get::<_, String>(2)?,
        "phone": row.get::<_, Option<String>>(3)?,
        "email": row.get::<_, Option<String>>(4)?,
        "firstVisitAt": row.get::<_, Option<i64>>(5)?.map(|v| v * 1000),
        "howKnew": row.get::<_, Option<String>>(6)?,
        "notes": row.get::<_, Option<String>>(7)?,
        "convertedMemberId": row.get::<_, Option<i64>>(8)?,
        "createdAt": row.get::<_, i64>(9)? * 1000,
        "updatedAt": row.get::<_, i64>(10)? * 1000,
    }))
}

const VISITOR_COLS: &str = "id, team_id, name, phone, email, first_visit_at, how_knew, notes, converted_member_id, created_at, updated_at";

pub fn list_visitors(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {VISITOR_COLS} FROM visitors WHERE team_id = ? ORDER BY created_at DESC, name ASC"
        ))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], visitor_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_visitor(conn: &Connection, team_id: i64, visitor_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {VISITOR_COLS} FROM visitors WHERE id = ? AND team_id = ?"
        ))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![visitor_id, team_id], visitor_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_visitor(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let name = require_name(payload, "name", "Visitor name")?;
    let first_visit = optional_i64(payload, "firstVisitAt").map(|ms| ms / 1000);
    conn.execute(
        "INSERT INTO visitors (
            team_id, name, phone, email, first_visit_at, how_knew, notes, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            name,
            optional_string(payload, "phone"),
            optional_string(payload, "email"),
            first_visit,
            optional_string(payload, "howKnew"),
            optional_string(payload, "notes"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_visitor(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load visitor".into())
}

pub fn update_visitor(
    conn: &Connection,
    team_id: i64,
    visitor_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_visitor(conn, team_id, visitor_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("name").is_some() {
        let name = require_name(payload, "name", "Visitor name")?;
        conn.execute(
            "UPDATE visitors SET name = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![name, visitor_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    for (json_key, col) in [
        ("phone", "phone"),
        ("email", "email"),
        ("howKnew", "how_knew"),
        ("notes", "notes"),
    ] {
        if payload.get(json_key).is_some() {
            conn.execute(
                &format!("UPDATE visitors SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                params![optional_string(payload, json_key), visitor_id, team_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }
    if payload.get("firstVisitAt").is_some() {
        let first_visit = optional_i64(payload, "firstVisitAt").map(|ms| ms / 1000);
        conn.execute(
            "UPDATE visitors SET first_visit_at = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![first_visit, visitor_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("convertedMemberId").is_some() {
        conn.execute(
            "UPDATE visitors SET converted_member_id = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_i64(payload, "convertedMemberId"), visitor_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    get_visitor(conn, team_id, visitor_id)
}

pub fn delete_visitor(conn: &Connection, team_id: i64, visitor_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM visitors WHERE id = ? AND team_id = ?",
            params![visitor_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

pub fn convert_visitor(conn: &Connection, team_id: i64, visitor_id: i64) -> Result<Value, String> {
    let visitor = get_visitor(conn, team_id, visitor_id)?
        .ok_or_else(|| "Visitor not found".to_string())?;
    if visitor.get("convertedMemberId").and_then(|v| v.as_i64()).is_some() {
        return Err("Visitor already converted".into());
    }
    let member_payload = json!({
        "name": visitor.get("name"),
        "phone": visitor.get("phone"),
        "email": visitor.get("email"),
        "notes": visitor.get("notes"),
        "status": "active",
        "membershipDate": chrono_today(),
    });
    let member = create_member(conn, team_id, &member_payload)?;
    let member_id = member.get("id").and_then(|v| v.as_i64()).unwrap_or(0);
    conn.execute(
        "UPDATE visitors SET converted_member_id = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
        params![member_id, visitor_id, team_id],
    )
    .map_err(|e| e.to_string())?;
    let updated = get_visitor(conn, team_id, visitor_id)?.ok_or_else(|| "Visitor not found".to_string())?;
    Ok(json!({ "member": member, "visitor": updated }))
}

fn chrono_today() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    // approximate YYYY-MM-DD via UTC
    let days = secs / 86400;
    let z = days + 719468;
    let era = z / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = if m <= 2 { y + 1 } else { y };
    format!("{:04}-{:02}-{:02}", y, m, d)
}

// ---- Staff ----

fn staff_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "name": row.get::<_, String>(2)?,
        "role": row.get::<_, String>(3)?,
        "phone": row.get::<_, Option<String>>(4)?,
        "commissionPercent": row.get::<_, f64>(5)?,
        "active": row.get::<_, i64>(6)? == 1,
        "notes": row.get::<_, Option<String>>(7)?,
        "createdAt": row.get::<_, i64>(8)? * 1000,
        "updatedAt": row.get::<_, i64>(9)? * 1000,
    }))
}

pub fn list_staff(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT id, team_id, name, role, phone, commission_percent, active, notes, created_at, updated_at
             FROM staff WHERE team_id = ? ORDER BY name ASC",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], staff_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_staff(conn: &Connection, team_id: i64, staff_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT id, team_id, name, role, phone, commission_percent, active, notes, created_at, updated_at
             FROM staff WHERE id = ? AND team_id = ?",
        )
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![staff_id, team_id], staff_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_staff(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let name = require_name(payload, "name", "Staff name")?;
    let active = payload
        .get("active")
        .and_then(|v| v.as_bool())
        .unwrap_or(true);
    conn.execute(
        "INSERT INTO staff (team_id, name, role, phone, commission_percent, active, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            name,
            optional_string(payload, "role").unwrap_or_else(|| "secretary".into()),
            optional_string(payload, "phone"),
            optional_f64(payload, "commissionPercent").unwrap_or(0.0),
            if active { 1 } else { 0 },
            optional_string(payload, "notes"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_staff(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load staff".into())
}

pub fn update_staff(
    conn: &Connection,
    team_id: i64,
    staff_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_staff(conn, team_id, staff_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("name").is_some() {
        let name = require_name(payload, "name", "Staff name")?;
        conn.execute(
            "UPDATE staff SET name = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![name, staff_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    for (json_key, col) in [("role", "role"), ("phone", "phone"), ("notes", "notes")] {
        if payload.get(json_key).is_some() {
            conn.execute(
                &format!("UPDATE staff SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                params![optional_string(payload, json_key), staff_id, team_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }
    if payload.get("active").is_some() {
        let active = payload.get("active").and_then(|v| v.as_bool()).unwrap_or(true);
        conn.execute(
            "UPDATE staff SET active = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![if active { 1 } else { 0 }, staff_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    get_staff(conn, team_id, staff_id)
}

pub fn delete_staff(conn: &Connection, team_id: i64, staff_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM staff WHERE id = ? AND team_id = ?",
            params![staff_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

// ---- Ministries ----

fn ministry_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "name": row.get::<_, String>(2)?,
        "description": row.get::<_, Option<String>>(3)?,
        "leaderStaffId": row.get::<_, Option<i64>>(4)?,
        "leaderName": row.get::<_, Option<String>>(5)?,
        "memberCount": row.get::<_, i64>(6)?,
        "createdAt": row.get::<_, i64>(7)? * 1000,
        "updatedAt": row.get::<_, i64>(8)? * 1000,
    }))
}

const MINISTRY_SELECT: &str = "SELECT mi.id, mi.team_id, mi.name, mi.description, mi.leader_staff_id,
    s.name, (SELECT COUNT(*) FROM ministry_members mm WHERE mm.ministry_id = mi.id),
    mi.created_at, mi.updated_at
 FROM ministries mi
 LEFT JOIN staff s ON s.id = mi.leader_staff_id";

pub fn list_ministries(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(&format!("{MINISTRY_SELECT} WHERE mi.team_id = ? ORDER BY mi.name ASC"))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], ministry_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_ministry(conn: &Connection, team_id: i64, ministry_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!("{MINISTRY_SELECT} WHERE mi.id = ? AND mi.team_id = ?"))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![ministry_id, team_id], ministry_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_ministry(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let name = require_name(payload, "name", "Ministry name")?;
    conn.execute(
        "INSERT INTO ministries (team_id, name, description, leader_staff_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            name,
            optional_string(payload, "description"),
            optional_i64(payload, "leaderStaffId"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_ministry(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load ministry".into())
}

pub fn update_ministry(
    conn: &Connection,
    team_id: i64,
    ministry_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_ministry(conn, team_id, ministry_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("name").is_some() {
        let name = require_name(payload, "name", "Ministry name")?;
        conn.execute(
            "UPDATE ministries SET name = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![name, ministry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("description").is_some() {
        conn.execute(
            "UPDATE ministries SET description = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_string(payload, "description"), ministry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("leaderStaffId").is_some() {
        conn.execute(
            "UPDATE ministries SET leader_staff_id = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_i64(payload, "leaderStaffId"), ministry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    get_ministry(conn, team_id, ministry_id)
}

pub fn delete_ministry(conn: &Connection, team_id: i64, ministry_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM ministries WHERE id = ? AND team_id = ?",
            params![ministry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

pub fn list_ministry_members(conn: &Connection, ministry_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT mm.id, mm.ministry_id, mm.member_id, mm.role, m.name, mm.created_at, mm.updated_at
             FROM ministry_members mm
             JOIN members m ON m.id = mm.member_id
             WHERE mm.ministry_id = ?
             ORDER BY m.name ASC",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![ministry_id], |row| {
            Ok(json!({
                "id": row.get::<_, i64>(0)?,
                "ministryId": row.get::<_, i64>(1)?,
                "memberId": row.get::<_, i64>(2)?,
                "role": row.get::<_, String>(3)?,
                "memberName": row.get::<_, String>(4)?,
                "createdAt": row.get::<_, i64>(5)? * 1000,
                "updatedAt": row.get::<_, i64>(6)? * 1000,
            }))
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn add_ministry_member(
    conn: &Connection,
    ministry_id: i64,
    payload: &Value,
) -> Result<Value, String> {
    let member_id = optional_i64(payload, "memberId").ok_or_else(|| "Member is required".to_string())?;
    let role = optional_string(payload, "role").unwrap_or_else(|| "member".into());
    conn.execute(
        "INSERT INTO ministry_members (ministry_id, member_id, role, created_at, updated_at)
         VALUES (?, ?, ?, unixepoch(), unixepoch())
         ON CONFLICT(ministry_id, member_id) DO UPDATE SET role = excluded.role, updated_at = unixepoch()",
        params![ministry_id, member_id, role],
    )
    .map_err(|e| e.to_string())?;
    list_ministry_members(conn, ministry_id)?
        .into_iter()
        .find(|row| row.get("memberId").and_then(|v| v.as_i64()) == Some(member_id))
        .ok_or_else(|| "Failed to load ministry member".into())
}

pub fn remove_ministry_member(
    conn: &Connection,
    ministry_id: i64,
    member_id: i64,
) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM ministry_members WHERE ministry_id = ? AND member_id = ?",
            params![ministry_id, member_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

// ---- Financial ----

fn financial_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "kind": row.get::<_, String>(2)?,
        "memberId": row.get::<_, Option<i64>>(3)?,
        "amount": row.get::<_, f64>(4)?,
        "entryDate": row.get::<_, String>(5)?,
        "category": row.get::<_, Option<String>>(6)?,
        "paymentMethod": row.get::<_, Option<String>>(7)?,
        "notes": row.get::<_, Option<String>>(8)?,
        "receiptCode": row.get::<_, Option<String>>(9)?,
        "createdAt": row.get::<_, i64>(10)? * 1000,
        "updatedAt": row.get::<_, i64>(11)? * 1000,
        "memberName": row.get::<_, Option<String>>(12)?,
    }))
}

const FIN_SELECT: &str = "SELECT f.id, f.team_id, f.kind, f.member_id, f.amount, f.entry_date,
    f.category, f.payment_method, f.notes, f.receipt_code, f.created_at, f.updated_at, m.name
 FROM financial_entries f
 LEFT JOIN members m ON m.id = f.member_id";

pub fn list_financial_entries(
    conn: &Connection,
    team_id: i64,
    filters: Option<&Value>,
) -> Result<Vec<Value>, String> {
    let mut sql = format!("{FIN_SELECT} WHERE f.team_id = ?");
    let mut params_vec: Vec<Value> = vec![json!(team_id)];
    if let Some(filters) = filters {
        if let Some(kind) = filters.get("kind").and_then(|v| v.as_str()) {
            sql.push_str(" AND f.kind = ?");
            params_vec.push(json!(kind));
        }
        if let Some(start) = filters.get("startDate").and_then(|v| v.as_str()) {
            sql.push_str(" AND f.entry_date >= ?");
            params_vec.push(json!(start));
        }
        if let Some(end) = filters.get("endDate").and_then(|v| v.as_str()) {
            sql.push_str(" AND f.entry_date <= ?");
            params_vec.push(json!(end));
        }
    }
    sql.push_str(" ORDER BY f.entry_date DESC, f.id DESC");
    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let params_refs: Vec<Box<dyn rusqlite::ToSql>> = params_vec
        .iter()
        .map(|v| -> Box<dyn rusqlite::ToSql> {
            if let Some(n) = v.as_i64() {
                Box::new(n)
            } else if let Some(s) = v.as_str() {
                Box::new(s.to_string())
            } else {
                Box::new(v.to_string())
            }
        })
        .collect();
    let param_slice: Vec<&dyn rusqlite::ToSql> = params_refs.iter().map(|b| b.as_ref()).collect();
    let rows = stmt
        .query_map(param_slice.as_slice(), financial_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_financial_entry(
    conn: &Connection,
    team_id: i64,
    entry_id: i64,
) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!("{FIN_SELECT} WHERE f.id = ? AND f.team_id = ?"))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![entry_id, team_id], financial_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_financial_entry(
    conn: &Connection,
    team_id: i64,
    payload: &Value,
) -> Result<Value, String> {
    let kind = optional_string(payload, "kind").ok_or_else(|| "Kind is required".to_string())?;
    let amount = optional_f64(payload, "amount").ok_or_else(|| "Amount is required".to_string())?;
    if amount <= 0.0 {
        return Err("Amount must be greater than zero".into());
    }
    let entry_date =
        optional_string(payload, "entryDate").ok_or_else(|| "Entry date is required".to_string())?;
    conn.execute(
        "INSERT INTO financial_entries (
            team_id, kind, member_id, amount, entry_date, category, payment_method, notes, receipt_code,
            created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            kind,
            optional_i64(payload, "memberId"),
            amount,
            entry_date,
            optional_string(payload, "category"),
            optional_string(payload, "paymentMethod"),
            optional_string(payload, "notes"),
            optional_string(payload, "receiptCode"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_financial_entry(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load financial entry".into())
}

pub fn update_financial_entry(
    conn: &Connection,
    team_id: i64,
    entry_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_financial_entry(conn, team_id, entry_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("kind").is_some() {
        conn.execute(
            "UPDATE financial_entries SET kind = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_string(payload, "kind"), entry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("amount").is_some() {
        let amount = optional_f64(payload, "amount").unwrap_or(0.0);
        if amount <= 0.0 {
            return Err("Amount must be greater than zero".into());
        }
        conn.execute(
            "UPDATE financial_entries SET amount = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![amount, entry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("entryDate").is_some() {
        conn.execute(
            "UPDATE financial_entries SET entry_date = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_string(payload, "entryDate"), entry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("memberId").is_some() {
        conn.execute(
            "UPDATE financial_entries SET member_id = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_i64(payload, "memberId"), entry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    for (json_key, col) in [
        ("category", "category"),
        ("paymentMethod", "payment_method"),
        ("notes", "notes"),
        ("receiptCode", "receipt_code"),
    ] {
        if payload.get(json_key).is_some() {
            conn.execute(
                &format!("UPDATE financial_entries SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                params![optional_string(payload, json_key), entry_id, team_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }
    get_financial_entry(conn, team_id, entry_id)
}

pub fn delete_financial_entry(
    conn: &Connection,
    team_id: i64,
    entry_id: i64,
) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM financial_entries WHERE id = ? AND team_id = ?",
            params![entry_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

// ---- Assets ----

fn asset_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "name": row.get::<_, String>(2)?,
        "category": row.get::<_, Option<String>>(3)?,
        "acquisitionDate": row.get::<_, Option<String>>(4)?,
        "value": row.get::<_, f64>(5)?,
        "locationLabel": row.get::<_, Option<String>>(6)?,
        "conditionLabel": row.get::<_, Option<String>>(7)?,
        "notes": row.get::<_, Option<String>>(8)?,
        "photoData": row.get::<_, Option<String>>(9)?,
        "createdAt": row.get::<_, i64>(10)? * 1000,
        "updatedAt": row.get::<_, i64>(11)? * 1000,
    }))
}

const ASSET_COLS: &str = "id, team_id, name, category, acquisition_date, value, location_label, condition_label, notes, photo_data, created_at, updated_at";

pub fn list_assets(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {ASSET_COLS} FROM assets WHERE team_id = ? ORDER BY name ASC"
        ))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], asset_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_asset(conn: &Connection, team_id: i64, asset_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!(
            "SELECT {ASSET_COLS} FROM assets WHERE id = ? AND team_id = ?"
        ))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![asset_id, team_id], asset_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_asset(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let name = require_name(payload, "name", "Asset name")?;
    conn.execute(
        "INSERT INTO assets (
            team_id, name, category, acquisition_date, value, location_label, condition_label, notes, photo_data,
            created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            name,
            optional_string(payload, "category"),
            optional_string(payload, "acquisitionDate"),
            optional_f64(payload, "value").unwrap_or(0.0),
            optional_string(payload, "locationLabel"),
            optional_string(payload, "conditionLabel"),
            optional_string(payload, "notes"),
            optional_string(payload, "photoData"),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_asset(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load asset".into())
}

pub fn update_asset(
    conn: &Connection,
    team_id: i64,
    asset_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_asset(conn, team_id, asset_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("name").is_some() {
        let name = require_name(payload, "name", "Asset name")?;
        conn.execute(
            "UPDATE assets SET name = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![name, asset_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("value").is_some() {
        conn.execute(
            "UPDATE assets SET value = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_f64(payload, "value").unwrap_or(0.0), asset_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    for (json_key, col) in [
        ("category", "category"),
        ("acquisitionDate", "acquisition_date"),
        ("locationLabel", "location_label"),
        ("conditionLabel", "condition_label"),
        ("notes", "notes"),
        ("photoData", "photo_data"),
    ] {
        if payload.get(json_key).is_some() {
            conn.execute(
                &format!("UPDATE assets SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                params![optional_string(payload, json_key), asset_id, team_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }
    get_asset(conn, team_id, asset_id)
}

pub fn delete_asset(conn: &Connection, team_id: i64, asset_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM assets WHERE id = ? AND team_id = ?",
            params![asset_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

// ---- Events ----

fn event_json(row: &rusqlite::Row<'_>) -> Result<Value, rusqlite::Error> {
    Ok(json!({
        "id": row.get::<_, i64>(0)?,
        "teamId": row.get::<_, i64>(1)?,
        "title": row.get::<_, String>(2)?,
        "startsAt": row.get::<_, i64>(3)? * 1000,
        "endsAt": row.get::<_, Option<i64>>(4)?.map(|v| v * 1000),
        "eventType": row.get::<_, Option<String>>(5)?,
        "ministryId": row.get::<_, Option<i64>>(6)?,
        "locationLabel": row.get::<_, Option<String>>(7)?,
        "notes": row.get::<_, Option<String>>(8)?,
        "status": row.get::<_, String>(9)?,
        "createdAt": row.get::<_, i64>(10)? * 1000,
        "updatedAt": row.get::<_, i64>(11)? * 1000,
        "ministryName": row.get::<_, Option<String>>(12)?,
    }))
}

const EVENT_SELECT: &str = "SELECT e.id, e.team_id, e.title, e.starts_at, e.ends_at, e.event_type,
    e.ministry_id, e.location_label, e.notes, e.status, e.created_at, e.updated_at, mi.name
 FROM events e
 LEFT JOIN ministries mi ON mi.id = e.ministry_id";

pub fn list_events(conn: &Connection, team_id: i64) -> Result<Vec<Value>, String> {
    let mut stmt = conn
        .prepare(&format!("{EVENT_SELECT} WHERE e.team_id = ? ORDER BY e.starts_at ASC"))
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![team_id], event_json)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub fn get_event(conn: &Connection, team_id: i64, event_id: i64) -> Result<Option<Value>, String> {
    let mut stmt = conn
        .prepare(&format!("{EVENT_SELECT} WHERE e.id = ? AND e.team_id = ?"))
        .map_err(|e| e.to_string())?;
    stmt.query_row(params![event_id, team_id], event_json)
        .optional()
        .map_err(|e| e.to_string())
}

pub fn create_event(conn: &Connection, team_id: i64, payload: &Value) -> Result<Value, String> {
    let title = require_name(payload, "title", "Event title")?;
    let starts_at = optional_i64(payload, "startsAt").ok_or_else(|| "Start date is required".to_string())? / 1000;
    let ends_at = optional_i64(payload, "endsAt").map(|v| v / 1000);
    conn.execute(
        "INSERT INTO events (
            team_id, title, starts_at, ends_at, event_type, ministry_id, location_label, notes, status,
            created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())",
        params![
            team_id,
            title,
            starts_at,
            ends_at,
            optional_string(payload, "eventType"),
            optional_i64(payload, "ministryId"),
            optional_string(payload, "locationLabel"),
            optional_string(payload, "notes"),
            optional_string(payload, "status").unwrap_or_else(|| "scheduled".into()),
        ],
    )
    .map_err(|e| e.to_string())?;
    get_event(conn, team_id, conn.last_insert_rowid())?
        .ok_or_else(|| "Failed to load event".into())
}

pub fn update_event(
    conn: &Connection,
    team_id: i64,
    event_id: i64,
    payload: &Value,
) -> Result<Option<Value>, String> {
    if get_event(conn, team_id, event_id)?.is_none() {
        return Ok(None);
    }
    if payload.get("title").is_some() {
        let title = require_name(payload, "title", "Event title")?;
        conn.execute(
            "UPDATE events SET title = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![title, event_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("startsAt").is_some() {
        let starts_at = optional_i64(payload, "startsAt").unwrap_or(0) / 1000;
        conn.execute(
            "UPDATE events SET starts_at = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![starts_at, event_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("endsAt").is_some() {
        let ends_at = optional_i64(payload, "endsAt").map(|v| v / 1000);
        conn.execute(
            "UPDATE events SET ends_at = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![ends_at, event_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    if payload.get("ministryId").is_some() {
        conn.execute(
            "UPDATE events SET ministry_id = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?",
            params![optional_i64(payload, "ministryId"), event_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    }
    for (json_key, col) in [
        ("eventType", "event_type"),
        ("locationLabel", "location_label"),
        ("notes", "notes"),
        ("status", "status"),
    ] {
        if payload.get(json_key).is_some() {
            conn.execute(
                &format!("UPDATE events SET {col} = ?, updated_at = unixepoch() WHERE id = ? AND team_id = ?"),
                params![optional_string(payload, json_key), event_id, team_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }
    get_event(conn, team_id, event_id)
}

pub fn delete_event(conn: &Connection, team_id: i64, event_id: i64) -> Result<bool, String> {
    let changed = conn
        .execute(
            "DELETE FROM events WHERE id = ? AND team_id = ?",
            params![event_id, team_id],
        )
        .map_err(|e| e.to_string())?;
    Ok(changed > 0)
}

// ---- Dashboard / Reports ----

pub fn get_dashboard(conn: &Connection, team_id: i64) -> Result<Value, String> {
    let members = list_members(conn, team_id)?;
    let visitors = list_visitors(conn, team_id)?;
    let events = list_events(conn, team_id)?;
    let today = chrono_today();
    let month_prefix = &today[0..7];
    let entries = list_financial_entries(
        conn,
        team_id,
        Some(&json!({
            "startDate": format!("{month_prefix}-01"),
            "endDate": format!("{month_prefix}-31"),
        })),
    )?;
    let sum = |kind: &str| {
        entries
            .iter()
            .filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some(kind))
            .map(|e| e.get("amount").and_then(|v| v.as_f64()).unwrap_or(0.0))
            .sum::<f64>()
    };
    let tithes = sum("tithe");
    let offerings = sum("offering");
    let donations = sum("donation");
    let expenses = sum("expense");
    let month_num: i64 = today[5..7].parse().unwrap_or(1);
    let birthdays = list_birthdays(conn, team_id, month_num)?;
    let now_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0);

    Ok(json!({
        "activeMembers": members.iter().filter(|m| m.get("status").and_then(|v| v.as_str()) == Some("active")).count(),
        "visitors": visitors.iter().filter(|v| v.get("convertedMemberId").and_then(|x| x.as_i64()).is_none()).count(),
        "monthTithes": tithes,
        "monthOfferings": offerings,
        "monthDonations": donations,
        "monthExpenses": expenses,
        "monthBalance": tithes + offerings + donations - expenses,
        "birthdaysThisWeek": birthdays.into_iter().take(10).map(|m| json!({
            "id": m.get("id"),
            "name": m.get("name"),
            "birthDate": m.get("birthDate"),
        })).collect::<Vec<_>>(),
        "upcomingEvents": events.into_iter().filter(|e| {
            e.get("startsAt").and_then(|v| v.as_i64()).unwrap_or(0) >= now_ms
                && e.get("status").and_then(|v| v.as_str()) == Some("scheduled")
        }).take(5).map(|e| json!({
            "id": e.get("id"),
            "title": e.get("title"),
            "startsAt": e.get("startsAt"),
        })).collect::<Vec<_>>(),
    }))
}

pub fn get_report_stats(
    conn: &Connection,
    team_id: i64,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Value, String> {
    let mut filters = json!({});
    if let Some(start) = start_date {
        filters["startDate"] = json!(start);
    }
    if let Some(end) = end_date {
        filters["endDate"] = json!(end);
    }
    let members = list_members(conn, team_id)?;
    let visitors = list_visitors(conn, team_id)?;
    let events = list_events(conn, team_id)?;
    let assets = list_assets(conn, team_id)?;
    let entries = list_financial_entries(conn, team_id, Some(&filters))?;
    let sum = |kind: &str| {
        entries
            .iter()
            .filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some(kind))
            .map(|e| e.get("amount").and_then(|v| v.as_f64()).unwrap_or(0.0))
            .sum::<f64>()
    };
    let tithes = sum("tithe");
    let offerings = sum("offering");
    let donations = sum("donation");
    let expenses = sum("expense");
    let today = chrono_today();
    let month_num: i64 = today[5..7].parse().unwrap_or(1);
    let birthdays = list_birthdays(conn, team_id, month_num)?;
    let now_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0);

    Ok(json!({
        "totalMembers": members.len(),
        "activeMembers": members.iter().filter(|m| m.get("status").and_then(|v| v.as_str()) == Some("active")).count(),
        "totalVisitors": visitors.len(),
        "totalEvents": events.len(),
        "totalAssets": assets.len(),
        "assetValue": assets.iter().map(|a| a.get("value").and_then(|v| v.as_f64()).unwrap_or(0.0)).sum::<f64>(),
        "tithes": tithes,
        "offerings": offerings,
        "donations": donations,
        "expenses": expenses,
        "balance": tithes + offerings + donations - expenses,
        "entriesByKind": {
            "tithe": entries.iter().filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some("tithe")).count(),
            "offering": entries.iter().filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some("offering")).count(),
            "donation": entries.iter().filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some("donation")).count(),
            "expense": entries.iter().filter(|e| e.get("kind").and_then(|v| v.as_str()) == Some("expense")).count(),
        },
        "birthdaysThisMonth": birthdays.into_iter().map(|m| json!({
            "id": m.get("id"),
            "name": m.get("name"),
            "birthDate": m.get("birthDate"),
        })).collect::<Vec<_>>(),
        "upcomingEvents": events.into_iter().filter(|e| {
            e.get("startsAt").and_then(|v| v.as_i64()).unwrap_or(0) >= now_ms
                && e.get("status").and_then(|v| v.as_str()) == Some("scheduled")
        }).take(10).map(|e| json!({
            "id": e.get("id"),
            "title": e.get("title"),
            "startsAt": e.get("startsAt"),
            "eventType": e.get("eventType"),
        })).collect::<Vec<_>>(),
        "recentEntries": entries.into_iter().take(15).map(|e| json!({
            "id": e.get("id"),
            "kind": e.get("kind"),
            "amount": e.get("amount"),
            "entryDate": e.get("entryDate"),
            "memberName": e.get("memberName"),
        })).collect::<Vec<_>>(),
    }))
}
