import { useEffect, useState } from "react";

import aiHostStageIllustration from "../../assets/impage.webp";
import { useInterviewSession } from "../../hooks/useInterviewSession";
import { useRealtimeInterview } from "../../hooks/useRealtimeInterview";

const statusCopy = {
  idle: "Ready to start",
  "requesting-microphone": "Waiting for mic access",
  connecting: "Connecting to live AI interviewer",
  connected: "Live interview in progress",
  ended: "Interview ended",
  error: "Something needs attention",
};

function formatSessionTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getInitials(value) {
  const words = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) {
    return "AI";
  }

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");
}

function StageIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="call-control__icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
    >
      {name === "mic" ? (
        <>
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0" />
          <path d="M12 17v3.5" />
          <path d="M8.5 20.5h7" />
        </>
      ) : null}

      {name === "mic-off" ? (
        <>
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M6.5 11.5a5.5 5.5 0 0 0 7.2 5.2" />
          <path d="M12 17v3.5" />
          <path d="M8.5 20.5h7" />
          <path d="M4.5 4.5 19.5 19.5" />
        </>
      ) : null}

      {name === "camera" ? (
        <>
          <rect x="3.5" y="6.5" width="11" height="11" rx="2.4" />
          <path d="M14.5 10 20.5 7.5v9l-6-2.5Z" />
        </>
      ) : null}

      {name === "camera-off" ? (
        <>
          <rect x="3.5" y="6.5" width="11" height="11" rx="2.4" />
          <path d="M14.5 10 20.5 7.5v9l-6-2.5Z" />
          <path d="M4.5 4.5 19.5 19.5" />
        </>
      ) : null}

      {name === "chat" ? (
        <>
          <path d="M5.5 6.5h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-4.5 3v-3h-1.5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" />
        </>
      ) : null}

      {name === "more" ? (
        <>
          <circle cx="6.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
        </>
      ) : null}

      {name === "end" ? (
        <>
          <path d="M6 15.5c2-2 4-3 6-3s4 1 6 3" />
          <path d="M8.5 14.5 6 18" />
          <path d="M15.5 14.5 18 18" />
        </>
      ) : null}

      {name === "wave" ? (
        <>
          <path d="M7 14v-4" />
          <path d="M10 17V7" />
          <path d="M13 19V5" />
          <path d="M16 16V8" />
        </>
      ) : null}
    </svg>
  );
}

function LiveInterviewRoom() {
  const { completeSetup, setupComplete, setupDraft, updateSetupDraft } = useInterviewSession();
  const [detailsOpen, setDetailsOpen] = useState(!setupComplete);
  const {
    assistantResponding,
    cameraEnabled,
    candidateSpeaking,
    error,
    events,
    hasLocalVideo,
    localVideoRef,
    messages,
    microphoneEnabled,
    remoteAudioRef,
    requestWrapUp,
    sessionInfo,
    sessionSeconds,
    startInterview,
    status,
    stopInterview,
    toggleCamera,
    toggleMicrophone,
  } = useRealtimeInterview();

  useEffect(() => {
    if (!setupComplete) {
      setDetailsOpen(true);
    }
  }, [setupComplete]);

  function updateField(event) {
    const { name, value } = event.target;
    updateSetupDraft({
      ...setupDraft,
      [name]: name === "durationMinutes" ? Number(value) : value,
    });
  }

  function beginInterview() {
    setDetailsOpen(false);
    startInterview(completeSetup(setupDraft));
  }

  function handleSubmit(event) {
    event.preventDefault();
    beginInterview();
  }

  const form = setupDraft;

  const assistantMessages = messages.filter((message) => message.speaker === "assistant");
  const latestAssistantMessage =
    assistantMessages[assistantMessages.length - 1]?.text ||
    `Hi ${form.candidateName}, welcome to your ${form.role} interview. Tell me about a recent project you're proud of.`;
  const recentMessages = messages.slice(-6).reverse();
  const latestEvents = events.slice(0, 4);
  const isConnected = status === "connected";
  const stageStatus = assistantResponding
    ? "AI speaking"
    : candidateSpeaking
      ? "Listening to you"
      : statusCopy[status] || status;
  const stageSummary =
    status === "connected"
      ? latestAssistantMessage
      : status === "requesting-microphone"
        ? "Allow microphone access so the interviewer can hear you."
        : status === "connecting"
          ? "Creating a secure Gemini Live room and preparing the AI interviewer."
          : status === "ended"
            ? "The session is complete. Start again whenever you are ready."
            : status === "error"
              ? error || "Review the setup below and try again."
              : "Use the setup panel below, then start the interview in this live call layout.";
  const interviewerVisualLabel = "AI Interviewer";
  const interviewerInitials = getInitials(interviewerVisualLabel);
  const candidateInitials = getInitials(form.candidateName);
  const studentVideoActive = hasLocalVideo && cameraEnabled && isConnected;
  const canEndInterview = status !== "idle" && status !== "ended";
  const durationLabel = formatSessionTime(sessionSeconds);

  return (
    <main className="call-room">
      <div className="call-room__grid" aria-hidden="true" />

      <section className="call-room__content">
        <header className="call-room__topbar">
          <a className="call-room__back" href="#top">
            Back to landing page
          </a>

          <div className="call-room__chips" aria-label="Interview metadata">
            <span>{form.role}</span>
            <span>{form.experienceLevel}</span>
            <span>{durationLabel}</span>
          </div>
        </header>

        {error ? (
          <div className="call-room__error" role="alert">
            {error}
          </div>
        ) : null}

        <section className={`call-stage${assistantResponding ? " call-stage--speaking" : ""}`}>
          <div className="call-stage__media">
            <img
              alt={`${interviewerVisualLabel} stage`}
              className="call-stage__image"
              src={aiHostStageIllustration}
            />
          </div>

          <div className="call-stage__scrim" aria-hidden="true" />

          <div className="participant-pill participant-pill--host">
            <span className="participant-pill__avatar">{interviewerInitials}</span>
            <span className="participant-pill__name">{interviewerVisualLabel}</span>
          </div>

          <div className="call-stage__status-pill">
            <span
              className={`call-stage__status-dot${
                isConnected ? " call-stage__status-dot--live" : ""
              }`}
            />
            <span>{stageStatus}</span>
          </div>

          <aside className="call-stage__self-tile">
            <div
              className={`call-stage__voice-indicator${
                assistantResponding ? " call-stage__voice-indicator--active" : ""
              }`}
              aria-hidden="true"
            >
              <StageIcon name="wave" />
            </div>

            {studentVideoActive ? (
              <video autoPlay muted playsInline ref={localVideoRef} />
            ) : (
              <div className="call-stage__self-placeholder">
                <strong>{candidateInitials}</strong>
                <span>{cameraEnabled ? "Waiting for video" : "Camera off"}</span>
              </div>
            )}

            <div className="participant-pill participant-pill--self">
              <span className="participant-pill__avatar">{candidateInitials}</span>
              <span className="participant-pill__name">{form.candidateName}</span>
            </div>
          </aside>

          {status !== "connected" ? (
            <div className="call-stage__center-card">
              <p className="call-stage__center-eyebrow">AI Smart Interview</p>
              <h1>
                {status === "ended"
                  ? "Interview complete"
                  : status === "error"
                    ? "Room needs attention"
                    : status === "connecting"
                      ? "Connecting your interview room"
                      : status === "requesting-microphone"
                        ? "Waiting for microphone access"
                        : "Start your live interview"}
              </h1>
              <p>{stageSummary}</p>

              <div className="call-stage__center-actions">
                <button
                  className="button button--primary"
                  disabled={status === "requesting-microphone" || status === "connecting"}
                  onClick={beginInterview}
                  type="button"
                >
                  {status === "ended" ? "Start again" : "Start interview"}
                </button>
                <button
                  className="button button--secondary"
                  onClick={() => setDetailsOpen(true)}
                  type="button"
                >
                  Open details
                </button>
              </div>
            </div>
          ) : null}

          <div className="call-stage__caption">
            <span className="call-stage__caption-label">
              {assistantResponding
                ? "Current AI prompt"
                : candidateSpeaking
                  ? "Listening now"
                  : "Interview note"}
            </span>
            <p>{stageSummary}</p>
          </div>

          <div className="call-stage__controls" aria-label="Interview controls">
            <button
              className={`call-control${microphoneEnabled ? "" : " call-control--muted"}`}
              disabled={!isConnected}
              onClick={toggleMicrophone}
              title={microphoneEnabled ? "Mute microphone" : "Turn microphone on"}
              type="button"
            >
              <StageIcon name={microphoneEnabled ? "mic" : "mic-off"} />
            </button>

            <button
              className={`call-control${cameraEnabled ? "" : " call-control--muted"}`}
              disabled={!isConnected || !hasLocalVideo}
              onClick={toggleCamera}
              title={cameraEnabled ? "Turn camera off" : "Turn camera on"}
              type="button"
            >
              <StageIcon name={cameraEnabled ? "camera" : "camera-off"} />
            </button>

            <button
              className={`call-control${detailsOpen ? " call-control--active" : ""}`}
              onClick={() => setDetailsOpen((previousState) => !previousState)}
              title={detailsOpen ? "Hide details" : "Show details"}
              type="button"
            >
              <StageIcon name="chat" />
            </button>

            <button
              className="call-control call-control--dark"
              disabled={!isConnected}
              onClick={requestWrapUp}
              title="Ask for final feedback"
              type="button"
            >
              <StageIcon name="more" />
            </button>

            <button
              className="call-control call-control--danger"
              disabled={!canEndInterview}
              onClick={() => stopInterview("ended")}
              title="End interview"
              type="button"
            >
              <StageIcon name="end" />
            </button>
          </div>
        </section>

        {detailsOpen ? (
          <section className="call-details">
            <form className="call-card call-card--setup" onSubmit={handleSubmit}>
              <div className="call-card__header">
                <div>
                  <p className="call-card__eyebrow">Interview setup</p>
                  <h2>Keep your room details ready</h2>
                </div>

                <button
                  className="call-card__toggle"
                  onClick={() => setDetailsOpen(false)}
                  type="button"
                >
                  Hide panel
                </button>
              </div>

              <div className="call-form__grid">
                <label className="call-field">
                  <span>Candidate name</span>
                  <input
                    name="candidateName"
                    onChange={updateField}
                    type="text"
                    value={form.candidateName}
                  />
                </label>

                <label className="call-field">
                  <span>Target role</span>
                  <input name="role" onChange={updateField} type="text" value={form.role} />
                </label>

                <label className="call-field">
                  <span>Experience level</span>
                  <input
                    name="experienceLevel"
                    onChange={updateField}
                    type="text"
                    value={form.experienceLevel}
                  />
                </label>

                <label className="call-field">
                  <span>Duration</span>
                  <select
                    name="durationMinutes"
                    onChange={updateField}
                    value={form.durationMinutes}
                  >
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={20}>20 minutes</option>
                    <option value={30}>30 minutes</option>
                  </select>
                </label>
              </div>

              <label className="call-field call-field--full">
                <span>Focus topics</span>
                <textarea
                  name="focusTopics"
                  onChange={updateField}
                  rows="3"
                  value={form.focusTopics}
                />
              </label>

              <div className="call-card__actions">
                <button className="button button--primary" type="submit">
                  {isConnected ? "Restart interview" : "Start interview"}
                </button>
                <button
                  className="button button--secondary"
                  onClick={() => setDetailsOpen(false)}
                  type="button"
                >
                  Keep stage only
                </button>
              </div>
            </form>

            <section className="call-card call-card--transcript">
              <div className="call-card__header">
                <div>
                  <p className="call-card__eyebrow">Live transcript</p>
                  <h2>Conversation and session activity</h2>
                </div>

                <div className="call-card__meta">
                  <span>{sessionInfo?.session?.model || "gemini-live"}</span>
                  <span>{sessionInfo?.session?.audio?.output?.voice || "Aoede"}</span>
                </div>
              </div>

              <div className="call-insights">
                <article className="call-insight">
                  <span>Current AI prompt</span>
                  <p>{latestAssistantMessage}</p>
                </article>

                <article className="call-insight">
                  <span>Recent activity</span>
                  {latestEvents.length ? (
                    latestEvents.map((event) => (
                      <div className="call-activity-row" key={event.id}>
                        <strong>{event.type}</strong>
                        <p>{event.text}</p>
                      </div>
                    ))
                  ) : (
                    <div className="call-activity-row">
                      <strong>ready</strong>
                      <p>Start the session to connect with the interviewer.</p>
                    </div>
                  )}
                </article>
              </div>

              <div className="call-message-list">
                {recentMessages.length ? (
                  recentMessages.map((message) => (
                    <article
                      className={`call-message call-message--${message.speaker}`}
                      key={message.id}
                    >
                      <div className="call-message__meta">
                        <span>{message.speaker === "assistant" ? "AI Interviewer" : "You"}</span>
                        <span>{message.timestamp}</span>
                      </div>
                      <p>{message.text}</p>
                      {message.streaming ? (
                        <span className="call-message__live">Listening...</span>
                      ) : null}
                    </article>
                  ))
                ) : (
                  <div className="call-message-list__empty">
                    Start the interview and the live transcript will appear here.
                  </div>
                )}
              </div>
            </section>
          </section>
        ) : (
          <button
            className="call-room__details-toggle"
            onClick={() => setDetailsOpen(true)}
            type="button"
          >
            Open setup and transcript
          </button>
        )}

        <audio autoPlay playsInline ref={remoteAudioRef} />
      </section>
    </main>
  );
}

export default LiveInterviewRoom;
