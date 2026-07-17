import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/desktop-api";
import { I18nProvider } from "@/lib/i18n";
import { TeamSettingsPage } from "@/pages/team/TeamSettingsPage";

vi.mock("@/api/desktop-api", () => ({
  getTeam: vi.fn(),
  updateTeam: vi.fn(),
  exportFullBackup: vi.fn(),
  deleteAllData: vi.fn(),
  importTeamBackup: vi.fn(),
}));

describe("TeamSettingsPage", () => {
  beforeEach(() => {
    vi.mocked(api.getTeam).mockResolvedValue({
      ok: true,
      data: {
        team: {
          id: 1,
          name: "Igreja Central",
          notes: "Local",
          labelCompanyInfo: "Igreja Pro",
          labelLogoUrl: null,
          itemCustomFieldSchema: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          canDeleteTeam: true,
        },
      },
    });
    vi.mocked(api.updateTeam).mockResolvedValue({
      ok: true,
      data: {
        team: {
          id: 1,
          name: "Igreja Atualizada",
          notes: "Local",
          labelCompanyInfo: "Igreja Pro",
          labelLogoUrl: null,
          itemCustomFieldSchema: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          canDeleteTeam: true,
        },
      },
    });
  });

  it("renders settings and saves church name", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <MemoryRouter initialEntries={["/teams/1/settings"]}>
          <Routes>
            <Route
              path="/teams/:teamId/settings"
              element={<TeamSettingsPage />}
            />
          </Routes>
        </MemoryRouter>
      </I18nProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("Igreja Central")).toBeInTheDocument();
    });

    const nameInput = screen.getByDisplayValue("Igreja Central");
    await user.clear(nameInput);
    await user.type(nameInput, "Igreja Atualizada");
    await user.click(screen.getByRole("button", { name: /salvar/i }));

    await waitFor(() => {
      expect(api.updateTeam).toHaveBeenCalled();
    });
  });
});
