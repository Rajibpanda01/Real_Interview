import { useContext } from "react";

import { InterviewContext } from "../context/InterviewContext";

export function useInterviewSession() {
  return useContext(InterviewContext);
}
