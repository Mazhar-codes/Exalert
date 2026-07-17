import { useEffect, useState } from "react";
import { StoreProvider, useStore } from "./lib/store.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Services from "./components/Services.jsx";
import Configurator from "./components/Configurator.jsx";
import TrustProof from "./components/TrustProof.jsx";
import Footer from "./components/Footer.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import WorkerDashboard from "./pages/WorkerDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

/*
 * Lightweight hash router: "#/auth", "#/user", … are app routes, while
 * plain anchors like "#services" keep their native scroll behavior on
 * the landing page. Hash-based so it works on GitHub Pages.
 */
function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash.startsWith("#/") ? hash.slice(1) : "/";
}

function Landing() {
  return (
    <>
      <a
        href="#services"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:bg-emerald-900 focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Configurator />
        <TrustProof />
      </main>
      <Footer />
    </>
  );
}

function Guarded({ role, children }) {
  const { currentUser } = useStore();
  useEffect(() => {
    if (!currentUser) window.location.hash = "#/auth";
    else if (currentUser.role !== role) window.location.hash = `#/${currentUser.role}`;
  }, [currentUser, role]);
  if (!currentUser || currentUser.role !== role) return null;
  return children;
}

function Router() {
  const route = useHashRoute();

  useEffect(() => {
    if (route !== "/") window.scrollTo(0, 0);
  }, [route]);

  switch (route) {
    case "/auth":
      return <AuthPage />;
    case "/user":
      return (
        <Guarded role="user">
          <UserDashboard />
        </Guarded>
      );
    case "/worker":
      return (
        <Guarded role="worker">
          <WorkerDashboard />
        </Guarded>
      );
    case "/admin":
      return (
        <Guarded role="admin">
          <AdminDashboard />
        </Guarded>
      );
    default:
      return <Landing />;
  }
}

export default function App() {
  return (
    <StoreProvider>
      <Router />
    </StoreProvider>
  );
}
