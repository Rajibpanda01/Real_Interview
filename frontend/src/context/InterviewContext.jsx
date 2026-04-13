import { createContext, useEffect, useMemo, useState } from "react";

import {
  createInterview,
  fetchInterviewFeedback,
  fetchInterviewSessions,
  updateInterview,
} from "../services/interviewService";
import { STORAGE_KEYS } from "../utils/constants";
import { getStoredValue, removeStoredValue, setStoredValue } from "../utils/storage";
import {
  DEFAULT_INTERVIEW_SETUP,
  normalizeInterviewSetup,
} from "../utils/interviewSetup";

export const InterviewContext = createContext(null);

function readStoredSetupDraft() {
  const rawValue = getStoredValue(STORAGE_KEYS.interviewSetupDraft, "");
  if (!rawValue) {
    return DEFAULT_INTERVIEW_SETUP;
  }

  try {
    return normalizeInterviewSetup(JSON.parse(rawValue));
  } catch {
    return DEFAULT_INTERVIEW_SETUP;
  }
}

function InterviewProvider({ children }) {
  const [interviews, setInterviews] = useState([]);
  const [activeInterview, setActiveInterview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [setupDraft, setSetupDraft] = useState(readStoredSetupDraft);
  const [setupComplete, setSetupComplete] = useState(
    () => getStoredValue(STORAGE_KEYS.interviewSetupComplete, "false") === "true",
  );

  useEffect(() => {
    setStoredValue(STORAGE_KEYS.interviewSetupDraft, JSON.stringify(setupDraft));
  }, [setupDraft]);

  useEffect(() => {
    setStoredValue(
      STORAGE_KEYS.interviewSetupComplete,
      setupComplete ? "true" : "false",
    );
  }, [setupComplete]);

  const value = useMemo(
    () => ({
      interviews,
      activeInterview,
      loading,
      setupDraft,
      setupComplete,
      setActiveInterview,
      updateSetupDraft(payload) {
        const nextValue =
          typeof payload === "function" ? payload(setupDraft) : payload;
        setSetupDraft(normalizeInterviewSetup(nextValue));
      },
      completeSetup(payload) {
        const nextValue = normalizeInterviewSetup(payload ?? setupDraft);
        setSetupDraft(nextValue);
        setSetupComplete(true);
        return nextValue;
      },
      resetSetupFlow() {
        setSetupComplete(false);
      },
      clearSetupFlow() {
        setSetupDraft(DEFAULT_INTERVIEW_SETUP);
        setSetupComplete(false);
        removeStoredValue(STORAGE_KEYS.interviewSetupDraft);
        removeStoredValue(STORAGE_KEYS.interviewSetupComplete);
      },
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
    [activeInterview, interviews, loading, setupComplete, setupDraft],
  );

  return (
    <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>
  );
}

export default InterviewProvider;
