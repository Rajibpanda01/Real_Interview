export const DEFAULT_INTERVIEW_SETUP = {
  candidateName: "Rajib",
  role: "python",
  experienceLevel: "Final-year student",
  focusTopics: "python",
  interviewStyle: "Technical + behavioral",
  durationMinutes: 10,
};

export function normalizeInterviewSetup(payload = {}) {
  const durationMinutes = Number(payload.durationMinutes);

  return {
    candidateName:
      String(payload.candidateName ?? DEFAULT_INTERVIEW_SETUP.candidateName).trim() ||
      DEFAULT_INTERVIEW_SETUP.candidateName,
    role:
      String(payload.role ?? DEFAULT_INTERVIEW_SETUP.role).trim() ||
      DEFAULT_INTERVIEW_SETUP.role,
    experienceLevel:
      String(
        payload.experienceLevel ?? DEFAULT_INTERVIEW_SETUP.experienceLevel,
      ).trim() || DEFAULT_INTERVIEW_SETUP.experienceLevel,
    focusTopics:
      String(payload.focusTopics ?? DEFAULT_INTERVIEW_SETUP.focusTopics).trim() ||
      DEFAULT_INTERVIEW_SETUP.focusTopics,
    interviewStyle:
      String(
        payload.interviewStyle ?? DEFAULT_INTERVIEW_SETUP.interviewStyle,
      ).trim() || DEFAULT_INTERVIEW_SETUP.interviewStyle,
    durationMinutes:
      Number.isFinite(durationMinutes) && durationMinutes > 0
        ? durationMinutes
        : DEFAULT_INTERVIEW_SETUP.durationMinutes,
  };
}
