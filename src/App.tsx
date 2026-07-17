import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RouteChangeSpinner } from "@/components/RouteChangeSpinner";
import { I18nProvider } from "@/lib/i18n";
import { NewTeamPage } from "@/pages/NewTeamPage";
import { TeamSelectionPage } from "@/pages/TeamSelectionPage";
import { TeamAssetsPage } from "@/pages/team/TeamAssetsPage";
import { TeamBirthdaysPage } from "@/pages/team/TeamBirthdaysPage";
import { TeamCertificatesPage } from "@/pages/team/TeamCertificatesPage";
import { TeamDashboardPage } from "@/pages/team/TeamDashboardPage";
import { TeamEventsPage } from "@/pages/team/TeamEventsPage";
import { TeamFinancePage } from "@/pages/team/TeamFinancePage";
import { TeamMembersPage } from "@/pages/team/TeamMembersPage";
import { TeamMinistriesPage } from "@/pages/team/TeamMinistriesPage";
import { TeamReportsPage } from "@/pages/team/TeamReportsPage";
import { TeamSettingsPage } from "@/pages/team/TeamSettingsPage";
import { TeamStaffPage } from "@/pages/team/TeamStaffPage";
import { TeamVisitorsPage } from "@/pages/team/TeamVisitorsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<TeamSelectionPage />} />
      <Route path="/teams/new" element={<NewTeamPage />} />
      <Route
        path="/teams/:teamId"
        element={<Navigate to="dashboard" replace />}
      />
      <Route path="/teams/:teamId/dashboard" element={<TeamDashboardPage />} />
      <Route path="/teams/:teamId/members" element={<TeamMembersPage />} />
      <Route path="/teams/:teamId/visitors" element={<TeamVisitorsPage />} />
      <Route
        path="/teams/:teamId/ministries"
        element={<TeamMinistriesPage />}
      />
      <Route path="/teams/:teamId/events" element={<TeamEventsPage />} />
      <Route path="/teams/:teamId/finance" element={<TeamFinancePage />} />
      <Route path="/teams/:teamId/assets" element={<TeamAssetsPage />} />
      <Route
        path="/teams/:teamId/certificates"
        element={<TeamCertificatesPage />}
      />
      <Route path="/teams/:teamId/birthdays" element={<TeamBirthdaysPage />} />
      <Route path="/teams/:teamId/reports" element={<TeamReportsPage />} />
      <Route path="/teams/:teamId/staff" element={<TeamStaffPage />} />
      <Route path="/teams/:teamId/settings" element={<TeamSettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <RouteChangeSpinner />
        <AppRoutes />
      </BrowserRouter>
    </I18nProvider>
  );
}
