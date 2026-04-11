import { useEffect, useState } from "react";

import LandingPage from "./pages/LandingPage";
import LiveInterviewPage from "./pages/LiveInterviewPage";

const LIVE_INTERVIEW_HASH = "#live-interview";

function getRouteFromHash() {
  return window.location.hash === LIVE_INTERVIEW_HASH ? "live" : "landing";
}

function App() {
  const [route, setRoute] = useState(getRouteFromHash());

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRouteFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return route === "live" ? <LiveInterviewPage /> : <LandingPage />;
}

export default App;
