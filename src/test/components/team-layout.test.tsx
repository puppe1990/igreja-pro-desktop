import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { TeamLayout } from "../../components/shared/TeamLayout";
import { I18nProvider } from "../../lib/i18n";

const menuLabels = [
  "Início",
  "Membros",
  "Visitantes",
  "Ministérios",
  "Agenda",
  "Financeiro",
  "Patrimônio",
  "Certificados",
  "Aniversariantes",
  "Relatórios",
  "Usuários",
  "Configurações",
];

describe("TeamLayout", () => {
  it("renders igreja pro branding and church menu", () => {
    const { container } = render(
      <I18nProvider>
        <MemoryRouter>
          <TeamLayout
            team={{ id: 1, name: "Igreja Central" }}
            activeMenuItem="members"
          >
            <div>Page content</div>
          </TeamLayout>
        </MemoryRouter>
      </I18nProvider>
    );

    expect(screen.getByText("Igreja Pro")).toBeInTheDocument();
    expect(screen.getAllByText("Igreja Central").length).toBeGreaterThan(0);
    for (const label of menuLabels) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    expect(screen.getByText("Page content")).toBeInTheDocument();
    expect(container.firstChild).toHaveClass(
      "bg-gradient-to-br",
      "from-slate-50"
    );
  });
});
