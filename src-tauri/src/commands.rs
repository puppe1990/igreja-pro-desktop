use crate::db::DbState;
use serde_json::{json, Value};
use tauri::State;

fn ok<T: serde::Serialize>(data: T) -> Value {
    json!({ "ok": true, "data": data })
}

fn err(code: &str, message: &str) -> Value {
    json!({
        "ok": false,
        "error": { "code": code, "message": message }
    })
}

#[tauri::command]
pub fn init_database(state: State<'_, DbState>) -> Result<(), String> {
    let _guard = state.conn.lock().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_teams(state: State<'_, DbState>) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let teams = crate::db::list_teams(&conn)?;
    Ok(ok(json!({ "teams": teams })))
}

#[tauri::command]
pub fn get_team(state: State<'_, DbState>, team_id: i64) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    match crate::db::get_team(&conn, team_id)? {
        Some(team) => Ok(ok(json!({ "team": team }))),
        None => Ok(err("NOT_FOUND", "Team not found")),
    }
}

#[tauri::command]
pub fn create_team(state: State<'_, DbState>, payload: Value) -> Result<Value, String> {
    let name = payload
        .get("name")
        .and_then(|v| v.as_str())
        .map(str::trim)
        .filter(|v| !v.is_empty())
        .ok_or_else(|| "Team name is required".to_string())?;
    let notes = payload.get("notes").and_then(|v| v.as_str());
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let team = crate::db::create_team(&conn, name, notes)?;
    Ok(ok(json!({ "team": team })))
}

#[tauri::command]
pub fn update_team(state: State<'_, DbState>, team_id: i64, payload: Value) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    match crate::db::update_team(&conn, team_id, &payload) {
        Ok(Some(team)) => Ok(ok(json!({ "team": team }))),
        Ok(None) => Ok(err("NOT_FOUND", "Team not found")),
        Err(message) => Ok(err("VALIDATION_ERROR", &message)),
    }
}

#[tauri::command]
pub fn delete_team(state: State<'_, DbState>, team_id: i64) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    if crate::db::delete_team(&conn, team_id)? {
        Ok(ok(Value::Null))
    } else {
        Ok(err("NOT_FOUND", "Team not found"))
    }
}

macro_rules! list_cmd {
    ($name:ident, $fn:path, $key:literal) => {
        #[tauri::command]
        pub fn $name(state: State<'_, DbState>, team_id: i64) -> Result<Value, String> {
            let conn = state.conn.lock().map_err(|e| e.to_string())?;
            let rows = $fn(&conn, team_id)?;
            Ok(ok(json!({ $key: rows })))
        }
    };
}

macro_rules! create_cmd {
    ($name:ident, $fn:path, $key:literal) => {
        #[tauri::command]
        pub fn $name(
            state: State<'_, DbState>,
            team_id: i64,
            payload: Value,
        ) -> Result<Value, String> {
            let conn = state.conn.lock().map_err(|e| e.to_string())?;
            match $fn(&conn, team_id, &payload) {
                Ok(row) => Ok(ok(json!({ $key: row }))),
                Err(message) => Ok(err("VALIDATION_ERROR", &message)),
            }
        }
    };
}

macro_rules! update_cmd {
    ($name:ident, $fn:path, $id:ident, $key:literal) => {
        #[tauri::command]
        pub fn $name(
            state: State<'_, DbState>,
            team_id: i64,
            $id: i64,
            payload: Value,
        ) -> Result<Value, String> {
            let conn = state.conn.lock().map_err(|e| e.to_string())?;
            match $fn(&conn, team_id, $id, &payload) {
                Ok(Some(row)) => Ok(ok(json!({ $key: row }))),
                Ok(None) => Ok(err("NOT_FOUND", "Not found")),
                Err(message) => Ok(err("VALIDATION_ERROR", &message)),
            }
        }
    };
}

macro_rules! delete_cmd {
    ($name:ident, $fn:path, $id:ident) => {
        #[tauri::command]
        pub fn $name(state: State<'_, DbState>, team_id: i64, $id: i64) -> Result<Value, String> {
            let conn = state.conn.lock().map_err(|e| e.to_string())?;
            if $fn(&conn, team_id, $id)? {
                Ok(ok(Value::Null))
            } else {
                Ok(err("NOT_FOUND", "Not found"))
            }
        }
    };
}

list_cmd!(list_team_members, crate::igreja::list_members, "members");
create_cmd!(create_team_member, crate::igreja::create_member, "member");
update_cmd!(
    update_team_member,
    crate::igreja::update_member,
    member_id,
    "member"
);
delete_cmd!(
    delete_team_member,
    crate::igreja::delete_member,
    member_id
);

#[tauri::command]
pub fn list_team_birthdays(
    state: State<'_, DbState>,
    team_id: i64,
    month: i64,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let members = crate::igreja::list_birthdays(&conn, team_id, month)?;
    Ok(ok(json!({ "members": members })))
}

list_cmd!(list_team_visitors, crate::igreja::list_visitors, "visitors");
create_cmd!(create_team_visitor, crate::igreja::create_visitor, "visitor");
update_cmd!(
    update_team_visitor,
    crate::igreja::update_visitor,
    visitor_id,
    "visitor"
);
delete_cmd!(
    delete_team_visitor,
    crate::igreja::delete_visitor,
    visitor_id
);

#[tauri::command]
pub fn convert_team_visitor(
    state: State<'_, DbState>,
    team_id: i64,
    visitor_id: i64,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    match crate::igreja::convert_visitor(&conn, team_id, visitor_id) {
        Ok(data) => Ok(ok(data)),
        Err(message) => Ok(err("VALIDATION_ERROR", &message)),
    }
}

list_cmd!(list_team_staff, crate::igreja::list_staff, "staff");
create_cmd!(create_team_staff, crate::igreja::create_staff, "staff");
update_cmd!(
    update_team_staff,
    crate::igreja::update_staff,
    staff_id,
    "staff"
);
delete_cmd!(delete_team_staff, crate::igreja::delete_staff, staff_id);

list_cmd!(
    list_team_ministries,
    crate::igreja::list_ministries,
    "ministries"
);
create_cmd!(
    create_team_ministry,
    crate::igreja::create_ministry,
    "ministry"
);
update_cmd!(
    update_team_ministry,
    crate::igreja::update_ministry,
    ministry_id,
    "ministry"
);
delete_cmd!(
    delete_team_ministry,
    crate::igreja::delete_ministry,
    ministry_id
);

#[tauri::command]
pub fn list_team_ministry_members(
    state: State<'_, DbState>,
    team_id: i64,
    ministry_id: i64,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    if crate::igreja::get_ministry(&conn, team_id, ministry_id)?.is_none() {
        return Ok(err("NOT_FOUND", "Ministry not found"));
    }
    let members = crate::igreja::list_ministry_members(&conn, ministry_id)?;
    Ok(ok(json!({ "members": members })))
}

#[tauri::command]
pub fn add_team_ministry_member(
    state: State<'_, DbState>,
    team_id: i64,
    ministry_id: i64,
    payload: Value,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    if crate::igreja::get_ministry(&conn, team_id, ministry_id)?.is_none() {
        return Ok(err("NOT_FOUND", "Ministry not found"));
    }
    match crate::igreja::add_ministry_member(&conn, ministry_id, &payload) {
        Ok(member) => Ok(ok(json!({ "member": member }))),
        Err(message) => Ok(err("VALIDATION_ERROR", &message)),
    }
}

#[tauri::command]
pub fn remove_team_ministry_member(
    state: State<'_, DbState>,
    team_id: i64,
    ministry_id: i64,
    member_id: i64,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    if crate::igreja::get_ministry(&conn, team_id, ministry_id)?.is_none() {
        return Ok(err("NOT_FOUND", "Ministry not found"));
    }
    if crate::igreja::remove_ministry_member(&conn, ministry_id, member_id)? {
        Ok(ok(Value::Null))
    } else {
        Ok(err("NOT_FOUND", "Not found"))
    }
}

#[tauri::command]
pub fn list_team_financial_entries(
    state: State<'_, DbState>,
    team_id: i64,
    filters: Option<Value>,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let entries = crate::igreja::list_financial_entries(&conn, team_id, filters.as_ref())?;
    Ok(ok(json!({ "entries": entries })))
}

create_cmd!(
    create_team_financial_entry,
    crate::igreja::create_financial_entry,
    "entry"
);
update_cmd!(
    update_team_financial_entry,
    crate::igreja::update_financial_entry,
    entry_id,
    "entry"
);
delete_cmd!(
    delete_team_financial_entry,
    crate::igreja::delete_financial_entry,
    entry_id
);

list_cmd!(list_team_assets, crate::igreja::list_assets, "assets");
create_cmd!(create_team_asset, crate::igreja::create_asset, "asset");
update_cmd!(
    update_team_asset,
    crate::igreja::update_asset,
    asset_id,
    "asset"
);
delete_cmd!(delete_team_asset, crate::igreja::delete_asset, asset_id);

list_cmd!(list_team_events, crate::igreja::list_events, "events");
create_cmd!(create_team_event, crate::igreja::create_event, "event");
update_cmd!(
    update_team_event,
    crate::igreja::update_event,
    event_id,
    "event"
);
delete_cmd!(delete_team_event, crate::igreja::delete_event, event_id);

#[tauri::command]
pub fn get_team_dashboard(state: State<'_, DbState>, team_id: i64) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let dashboard = crate::igreja::get_dashboard(&conn, team_id)?;
    Ok(ok(json!({ "dashboard": dashboard })))
}

#[tauri::command]
pub fn get_team_report_stats(
    state: State<'_, DbState>,
    team_id: i64,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let stats = crate::igreja::get_report_stats(&conn, team_id, start_date, end_date)?;
    Ok(ok(json!({ "stats": stats })))
}
