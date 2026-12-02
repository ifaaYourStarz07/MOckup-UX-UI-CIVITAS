/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { CivitasProvider } from "./context/CivitasContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ToastContainer } from "./components/ToastContainer";
import { LandingPage } from "./pages/LandingPage";
import { ReportPage } from "./pages/ReportPage";
import { TrackPage } from "./pages/TrackPage";
import { TransparencyPage } from "./pages/TransparencyPage";
import { LoginPage } from "./pages/LoginPage";
import { PortalPage } from "./pages/PortalPage";
import { AppRoute } from "./types/civitas";

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  if (hash.startsWith("/report")) return { page: "report" };
  if (hash.startsWith("/track/")) {
    const code = decodeURIComponent(hash.replace("/track/", "").trim());
    return { page: "track", code: code || undefined };
  }
  if (hash.startsWith("/track")) return { page: "track" };
  if (hash.startsWith("/transparency")) {
    const [, query] = hash.split("?");
    const params = new URLSearchParams(query || "");
    return {
      page: "transparency",
      agencyFilter: params.get("agency") || undefined,
    };
  }
  if (hash.startsWith("/login")) {
    return { page: "login" };
  }
  if (
    hash.startsWith("/portal") ||
    hash.startsWith("/demo") ||
    hash.startsWith("/officer") ||
    hash.startsWith("/admin")
  ) {
    return { page: "portal" };
  }
  return { page: "landing" };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case "report":
      return "#/report";
    case "track":
      return route.code
        ? `#/track/${encodeURIComponent(route.code)}`
        : "#/track";
    case "transparency":
      return route.agencyFilter
        ? `#/transparency?agency=${encodeURIComponent(route.agencyFilter)}`
        : "#/transparency";
    case "login":
      return "#/login";
    case "portal":
      return "#/portal";
    default:
      return "#/";
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(parseHashRoute);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleNavigate = (next: AppRoute) => {
    setRoute(next);
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <CivitasProvider>
      <div className="flex min-h-screen flex-col bg-[#F6F8FC] text-[#010038]">
        <Navbar route={route} onNavigate={handleNavigate} />

        <main className="flex-1">
          {route.page === "landing" && (
            <LandingPage onNavigate={handleNavigate} />
          )}
          {route.page === "report" && (
            <ReportPage onNavigate={handleNavigate} />
          )}
          {route.page === "track" && (
            <TrackPage initialCode={route.code} onNavigate={handleNavigate} />
          )}
          {route.page === "transparency" && (
            <TransparencyPage
              initialAgencyFilter={route.agencyFilter}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === "login" && <LoginPage onNavigate={handleNavigate} />}
          {route.page === "portal" && (
            <PortalPage onNavigate={handleNavigate} />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
        <ToastContainer />
      </div>
    </CivitasProvider>
  );
}
