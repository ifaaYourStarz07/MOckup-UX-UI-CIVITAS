import { useCallback, useEffect, useState } from "react";
import { CivitasProvider, useCivitas } from "./context/CivitasContext";
import { SimTopBar } from "./components/SimTopBar";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SidebarLayout } from "./components/SidebarLayout";
import { ToastContainer } from "./components/ToastContainer";

// Public Portal (8 pages)
import { LandingPage } from "./pages/public/LandingPage";
import { ReportPage } from "./pages/public/ReportPage";
import { ReportSuccessPage } from "./pages/public/ReportSuccessPage";
import { TrackSearchPage } from "./pages/public/TrackSearchPage";
import { TrackDetailPage } from "./pages/public/TrackDetailPage";
import { TransparencyPage } from "./pages/public/TransparencyPage";
import { DemoPage } from "./pages/public/DemoPage";
import { LoginPage } from "./pages/public/LoginPage";

// Officer Portal (4 pages)
import { OfficerDashboardPage } from "./pages/officer/OfficerDashboardPage";
import { OfficerTicketsPage } from "./pages/officer/OfficerTicketsPage";
import { OfficerTicketDetailPage } from "./pages/officer/OfficerTicketDetailPage";
import { OfficerProfilePage } from "./pages/officer/OfficerProfilePage";

// Admin Portal (9 pages)
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminTicketsPage } from "./pages/admin/AdminTicketsPage";
import { AdminSlaPage } from "./pages/admin/AdminSlaPage";
import { AdminEscalationsPage } from "./pages/admin/AdminEscalationsPage";
import { AdminAgenciesPage } from "./pages/admin/AdminAgenciesPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminTriageRulesPage } from "./pages/admin/AdminTriageRulesPage";
import { AdminAuditLogsPage } from "./pages/admin/AdminAuditLogsPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";

interface ParsedLocation {
  path: string;
  query: Record<string, string>;
}

function parseHashLocation(): ParsedLocation {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const normalized = raw.startsWith("/") ? raw : `/${raw}`;
  const [rawPath, rawSearch = ""] = normalized.split("?");
  const cleanPath =
    rawPath.length > 1 && rawPath.endsWith("/")
      ? rawPath.slice(0, -1)
      : rawPath || "/";
  const params = new URLSearchParams(rawSearch);
  const query: Record<string, string> = {};
  params.forEach((value, key) => {
    query[key] = value;
  });
  return { path: cleanPath, query };
}

function CivitasAppShell() {
  const { role, setRole } = useCivitas();
  const [loc, setLoc] = useState<ParsedLocation>(() => parseHashLocation());

  const syncRoleForPath = useCallback(
    (nextPath: string) => {
      if (nextPath.startsWith("/admin")) {
        setRole("ADMIN");
      } else if (
        nextPath === "/officer" ||
        nextPath === "/officer/tickets" ||
        nextPath === "/officer/profile"
      ) {
        setRole("OFFICER");
      } else if (
        nextPath.startsWith("/officer/tickets/") &&
        role === "PUBLIC"
      ) {
        setRole("OFFICER");
      } else if (
        nextPath === "/" ||
        nextPath.startsWith("/report") ||
        nextPath.startsWith("/track") ||
        nextPath === "/demo" ||
        nextPath === "/login"
      ) {
        if (role !== "PUBLIC") setRole("PUBLIC");
      }
    },
    [role, setRole],
  );

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashLocation();
      setLoc(parsed);
      syncRoleForPath(parsed.path);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [syncRoleForPath]);

  // Initial sync if user lands directly on #/admin or #/officer
  useEffect(() => {
    syncRoleForPath(loc.path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback(
    (target: string) => {
      const normalized = target.startsWith("/") ? target : `/${target}`;
      const [nextPath] = normalized.split("?");
      syncRoleForPath(nextPath);
      if (window.location.hash !== `#${normalized}`) {
        window.location.hash = `#${normalized}`;
      } else {
        setLoc(parseHashLocation());
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [syncRoleForPath],
  );

  const { path, query } = loc;

  const renderPage = () => {
    // Public routes
    if (path === "/") return <LandingPage onNavigate={navigate} />;
    if (path === "/report") return <ReportPage onNavigate={navigate} />;
    if (path === "/report/success")
      return <ReportSuccessPage onNavigate={navigate} />;
    if (path === "/track") return <TrackSearchPage onNavigate={navigate} />;
    if (path.startsWith("/track/")) {
      const code = decodeURIComponent(path.slice("/track/".length));
      return <TrackDetailPage code={code} onNavigate={navigate} />;
    }
    if (path === "/transparency") {
      return (
        <TransparencyPage
          initialAgency={query.agency}
          onNavigate={navigate}
        />
      );
    }
    if (path === "/demo") return <DemoPage onNavigate={navigate} />;
    if (path === "/login") return <LoginPage onNavigate={navigate} />;

    // Officer routes
    if (path === "/officer")
      return <OfficerDashboardPage onNavigate={navigate} />;
    if (path === "/officer/tickets")
      return <OfficerTicketsPage query={query} onNavigate={navigate} />;
    if (path.startsWith("/officer/tickets/")) {
      const ticketId = decodeURIComponent(
        path.slice("/officer/tickets/".length),
      );
      return (
        <OfficerTicketDetailPage ticketId={ticketId} onNavigate={navigate} />
      );
    }
    if (path === "/officer/profile") return <OfficerProfilePage />;

    // Admin routes
    if (path === "/admin") return <AdminDashboardPage onNavigate={navigate} />;
    if (path === "/admin/tickets")
      return <AdminTicketsPage onNavigate={navigate} />;
    if (path === "/admin/sla") return <AdminSlaPage onNavigate={navigate} />;
    if (path === "/admin/escalations")
      return <AdminEscalationsPage onNavigate={navigate} />;
    if (path === "/admin/agencies") return <AdminAgenciesPage />;
    if (path === "/admin/users") return <AdminUsersPage />;
    if (path === "/admin/triage-rules") return <AdminTriageRulesPage />;
    if (path === "/admin/audit-logs")
      return <AdminAuditLogsPage query={query} />;
    if (path === "/admin/settings") return <AdminSettingsPage />;

    // Fallback
    return <LandingPage onNavigate={navigate} />;
  };

  const isAdminLayout =
    path.startsWith("/admin") ||
    (role === "ADMIN" && path.startsWith("/officer/tickets/"));

  const isOfficerLayout =
    !isAdminLayout &&
    (path.startsWith("/officer") ||
      (role === "OFFICER" && path === "/transparency"));

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#010038] flex flex-col">
      <SimTopBar onNavigate={navigate} />

      {isAdminLayout ? (
        <SidebarLayout
          mode="ADMIN"
          currentPath={path}
          currentQuery={query}
          onNavigate={navigate}
        >
          {renderPage()}
        </SidebarLayout>
      ) : isOfficerLayout ? (
        <SidebarLayout
          mode="OFFICER"
          currentPath={path}
          currentQuery={query}
          onNavigate={navigate}
        >
          {renderPage()}
        </SidebarLayout>
      ) : (
        <>
          <Navbar currentPath={path} onNavigate={navigate} />
          <main className="flex-1">{renderPage()}</main>
          <Footer onNavigate={navigate} />
        </>
      )}

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <CivitasProvider>
      <CivitasAppShell />
    </CivitasProvider>
  );
}
