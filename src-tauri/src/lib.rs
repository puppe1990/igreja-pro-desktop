mod commands;
mod db;
mod igreja;
mod labels_export;
mod team_data_export;

use db::{init_connection, DbState};
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let conn = init_connection(&app.handle())?;
            app.manage(DbState {
                conn: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::init_database,
            commands::list_teams,
            commands::get_team,
            commands::create_team,
            commands::update_team,
            commands::delete_team,
            commands::list_team_members,
            commands::create_team_member,
            commands::update_team_member,
            commands::delete_team_member,
            commands::list_team_birthdays,
            commands::list_team_visitors,
            commands::create_team_visitor,
            commands::update_team_visitor,
            commands::delete_team_visitor,
            commands::convert_team_visitor,
            commands::list_team_staff,
            commands::create_team_staff,
            commands::update_team_staff,
            commands::delete_team_staff,
            commands::list_team_ministries,
            commands::create_team_ministry,
            commands::update_team_ministry,
            commands::delete_team_ministry,
            commands::list_team_ministry_members,
            commands::add_team_ministry_member,
            commands::remove_team_ministry_member,
            commands::list_team_financial_entries,
            commands::create_team_financial_entry,
            commands::update_team_financial_entry,
            commands::delete_team_financial_entry,
            commands::list_team_assets,
            commands::create_team_asset,
            commands::update_team_asset,
            commands::delete_team_asset,
            commands::list_team_events,
            commands::create_team_event,
            commands::update_team_event,
            commands::delete_team_event,
            commands::get_team_dashboard,
            commands::get_team_report_stats,
            labels_export::save_labels_pdf,
            labels_export::open_labels_pdf,
            labels_export::reveal_labels_pdf,
            team_data_export::export_full_backup,
            team_data_export::delete_all_data,
            team_data_export::import_team_backup,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
