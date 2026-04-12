import { useEffect, useState } from "react";

import Loader from "./components/common/Loader";
import CodingInterviewPage from "./pages/CodingInterviewPage";
import InterviewSelectionPage from "./pages/InterviewSelectionPage";
import LandingPage from "./pages/LandingPage";
import LiveInterviewPage from "./pages/LiveInterviewPage";
import LoginPage from "./pages/LoginPage";
import QuestionAnswerInterviewPage from "./pages/QuestionAnswerInterviewPage";
import { useAuth } from "./hooks/useAuth";

const SIGNUP_HASH = "#signup";
const LOGIN_HASH = "#login";
const INTERVIEW_SELECTION_HASH = "#live-interview";
const VIDEO_INTERVIEW_HASH = "#video-interview";
const CODING_INTERVIEW_HASH = "#coding-interview";
const QUESTION_ANSWER_INTERVIEW_HASH = "#qa-interview";
const PROTECTED_ROUTES = new Set(["selection", "video", "coding", "question-answer"]);

function getRouteFromHash() {
  switch (window.location.hash) {
    case SIGNUP_HASH:
      return "signup";
    case LOGIN_HASH:
      return "login";
    case INTERVIEW_SELECTION_HASH:
      return "selection";
    case VIDEO_INTERVIEW_HASH:
      return "video";
    case CODING_INTERVIEW_HASH:
      return "coding";
    case QUESTION_ANSWER_INTERVIEW_HASH:
      return "question-answer";
    default:
      return "landing";
  }
}

function App() {
  const [route, setRoute] = useState(getRouteFromHash());
  const { user, token, loading } = useAuth();
  const isProtectedRoute = PROTECTED_ROUTES.has(route);

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRouteFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!loading && isProtectedRoute && !user && !token) {
      window.location.hash = SIGNUP_HASH;
    }
  }, [isProtectedRoute, loading, token, user]);

  if (route === "signup") {
    return <LoginPage mode="signup" />;
  }

  if (route === "login") {
    return <LoginPage mode="login" />;
  }

  if (isProtectedRoute && token && !user) {
    return (
      <main className="landing-shell auth-page">
        <div className="landing-shell__grid" aria-hidden="true" />
        <div className="landing-shell__content auth-page__content">
          <div className="auth-card auth-card--compact">
            <Loader label="Loading your account" />
          </div>
        </div>
      </main>
    );
  }

  if (isProtectedRoute && !user) {
    return <LoginPage mode="signup" />;
  }

  if (route === "selection") {
    return <InterviewSelectionPage />;
  }

  if (route === "video") {
    return <LiveInterviewPage />;
  }

  if (route === "coding") {
    return <CodingInterviewPage />;
  }

  if (route === "question-answer") {
    return <QuestionAnswerInterviewPage />;
  }

  return <LandingPage />;
}

export default App;
