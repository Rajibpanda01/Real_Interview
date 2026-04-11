import { createContext, useMemo, useState } from "react";

import {
  createInterview,
  fetchInterviewFeedback,
  fetchInterviewSessions,
  updateInterview,
} from "../services/interviewService";

export const InterviewContext = createContext(null);

function InterviewProvider({ children }) {
  const [interviews, setInterviews] = useState([]);
  const [activeInterview, setActiveInterview] = useState(null);
  const [loading, setLoading] = useState(false);

  const value = useMemo(
    () => ({
      interviews,
      activeInterview,
      loading,
      setActiveInterview,
      async loadInterviews(token) {
        setLoading(true);
        try {
          const items = await fetchInterviewSessions(token);
          setInterviews(items);
          return items;
        } finally {
          setLoading(false);
        }
      },
      async scheduleInterview(token, payload) {
        const item = await createInterview(token, payload);
        setInterviews((previous) => [item, ...previous]);
        return item;
      },
      async completeInterview(token, interviewId, payload) {
        const item = await updateInterview(token, interviewId, payload);
        setInterviews((previous) =>
          previous.map((interview) => (interview.id === interviewId ? item : interview)),
        );
        setActiveInterview(item);
        return item;
      },
      async getFeedback(token, interviewId) {
        return fetchInterviewFeedback(token, interviewId);
      },
    }),
    [activeInterview, interviews, loading],
  );

  return (
    <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>
  );
}

export default InterviewProvider;
