import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CalendarDays,
  Cake,
  ChevronLeft,
  ChevronRight,
  Church,
  FileBadge,
  HandCoins,
  Home,
  Menu,
  Package,
  Settings,
  UserCog,
  Users,
  UserPlus,
  X,
} from "lucide-react";

interface TeamLayoutProps {
  team: { id: number; name: string };
  activeMenuItem?: string;
  children: React.ReactNode;
}

export function TeamLayout({
  team,
  activeMenuItem,
  children,
}: TeamLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const teamId = team.id.toString();

  const menuItems = [
    {
      icon: Home,
      label: "Início",
      href: `/teams/${teamId}/dashboard`,
      key: "dashboard",
    },
    {
      icon: Users,
      label: "Membros",
      href: `/teams/${teamId}/members`,
      key: "members",
    },
    {
      icon: UserPlus,
      label: "Visitantes",
      href: `/teams/${teamId}/visitors`,
      key: "visitors",
    },
    {
      icon: Church,
      label: "Ministérios",
      href: `/teams/${teamId}/ministries`,
      key: "ministries",
    },
    {
      icon: CalendarDays,
      label: "Agenda",
      href: `/teams/${teamId}/events`,
      key: "events",
    },
    {
      icon: HandCoins,
      label: "Financeiro",
      href: `/teams/${teamId}/finance`,
      key: "finance",
    },
    {
      icon: Package,
      label: "Patrimônio",
      href: `/teams/${teamId}/assets`,
      key: "assets",
    },
    {
      icon: FileBadge,
      label: "Certificados",
      href: `/teams/${teamId}/certificates`,
      key: "certificates",
    },
    {
      icon: Cake,
      label: "Aniversariantes",
      href: `/teams/${teamId}/birthdays`,
      key: "birthdays",
    },
    {
      icon: BarChart3,
      label: "Relatórios",
      href: `/teams/${teamId}/reports`,
      key: "reports",
    },
    {
      icon: UserCog,
      label: "Usuários",
      href: `/teams/${teamId}/staff`,
      key: "staff",
    },
    {
      icon: Settings,
      label: "Configurações",
      href: `/teams/${teamId}/settings`,
      key: "settings",
    },
  ];

  const linkClass = (key: string) =>
    activeMenuItem === key
      ? "bg-violet-100 text-[#4C1D95] font-semibold"
      : "text-gray-700 hover:bg-violet-50 hover:text-[#4C1D95]";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50">
      <header className="bg-white border-b border-gray-200 shadow-sm px-3 sm:px-4 md:px-6 py-3 sm:py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            className="lg:hidden p-2 text-gray-700 hover:text-[#4C1D95] hover:bg-violet-50 rounded-lg"
            onClick={() => setIsMobileSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
            <Church className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Igreja Pro</p>
            <h1 className="font-semibold text-gray-900 truncate">
              {team.name}
            </h1>
          </div>
        </div>
        <Link
          to="/"
          className="text-sm text-[#4C1D95] hover:underline whitespace-nowrap"
        >
          Trocar igreja
        </Link>
      </header>

      <div className="flex">
        {isMobileSidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Fechar menu"
          />
        )}

        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-200 ${
            isSidebarCollapsed ? "w-16" : "w-64"
          } ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        >
          <div className="flex items-center justify-between p-3 border-b border-gray-100">
            {!isSidebarCollapsed && (
              <span className="text-sm font-semibold text-gray-700">Menu</span>
            )}
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-violet-50 text-gray-600"
              onClick={() => {
                setIsSidebarCollapsed((v) => !v);
                setIsMobileSidebarOpen(false);
              }}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg hover:bg-violet-50"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="p-2 space-y-1 overflow-y-auto h-[calc(100vh-56px)]">
            {menuItems.map((item) => (
              <Link
                key={item.key}
                to={item.href}
                onClick={() => setIsMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${linkClass(item.key)}`}
                title={item.label}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="text-sm">{item.label}</span>
                )}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 p-3 sm:p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
