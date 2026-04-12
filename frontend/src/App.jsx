import { useEffect, useState } from "react";

import CodingInterviewPage from "./pages/CodingInterviewPage";
import InterviewSelectionPage from "./pages/InterviewSelectionPage";
import LandingPage from "./pages/LandingPage";
import LiveInterviewPage from "./pages/LiveInterviewPage";
import QuestionAnswerInterviewPage from "./pages/QuestionAnswerInterviewPage";

const INTERVIEW_SELECTION_HASH = "#live-interview";
const VIDEO_INTERVIEW_HASH = "#video-interview";
const CODING_INTERVIEW_HASH = "#coding-interview";
const QUESTION_ANSWER_INTERVIEW_HASH = "#qa-interview";

function getRouteFromHash() {
  switch (window.location.hash) {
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

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRouteFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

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
