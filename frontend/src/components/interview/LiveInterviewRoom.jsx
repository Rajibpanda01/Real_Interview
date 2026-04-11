import { useState } from "react";

import { useRealtimeInterview } from "../../hooks/useRealtimeInterview";

const initialForm = {
  candidateName: "Rajib",
  role: "Frontend Developer",
  experienceLevel: "Final-year student",
  focusTopics: "React, JavaScript, APIs, problem solving",
  interviewStyle: "Technical + behavioral",
  durationMinutes: 15,
};

const statusCopy = {
  idle: "Ready to start",
  "requesting-microphone": "Waiting for mic access",
  connecting: "Connecting to live AI interviewer",
  connected: "Live interview in progress",
  ended: "Interview ended",
  error: "Something needs attention",
};

function LiveInterviewRoom() {
  const [form, setForm] = useState(initialForm);
  const {
    avatarConfig,
    avatarError,
    avatarPrompt,
    avatarStatus,
    avatarThumbnailUrl,
    avatarVideoUrl,
    assistantResponding,
    candidateSpeaking,
    error,
    events,
    hasLocalVideo,
    localVideoRef,
    messages,
    remoteAudioRef,
    requestWrapUp,
    sessionInfo,
    sessionSeconds,
    startInterview,
    status,
    stopInterview,
  } = useRealtimeInterview();

  function updateField(event) {
    const { name, value } = event.target;
    setForm((previousForm) => ({
      ...previousForm,
      [name]: name === "durationMinutes" ? Number(value) : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    startInterview(form);
  }

  const assistantMessages = messages.filter((message) => message.speaker === "assistant");
  const candidateMessages = messages.filter((message) => message.speaker === "candidate");
  const latestAssistantMessage =
    assistantMessages[assistantMessages.length - 1]?.text ||
    `Hi ${form.candidateName}, it's great to meet you today. I hope you're feeling confident and ready.`;
  const latestEvents = events.slice(0, 3);
  const candidateInitials = form.candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
  const stageStatus = assistantResponding
    ? "AI speaking"
    : candidateSpeaking
      ? "Listening to you"
      : statusCopy[status] || status;
  const avatarStatusLabel = !avatarConfig?.available
    ? "Avatar off"
    : avatarStatus === "rendering"
      ? "Rendering lip-sync"
      : avatarStatus === "ready"
        ? "Avatar ready"
        : avatarStatus === "error"
          ? "Avatar issue"
          : "Waiting for reply";

  return (
    <main className="interview-shell">
      <div className="interview-shell__grid" aria-hidden="true" />

      <section className="interview-shell__content">
        <header className="interview-topbar">
          <a className="interview-topbar__back" href="#top">
            ← Back to landing page
          </a>
          <div className="interview-topbar__meta">
            <span>{form.role}</span>
            <span>{form.experienceLevel}</span>
          </div>
        </header>

        <div className="interview-board">
          <aside className="interview-board__sidebar">
            <div className="stage-card">
              <div className="stage-card__badge">
                <span className="stage-card__dot" />
                Neural proctors active
              </div>

              <div className="stage-card__provider">
                <span>{avatarConfig?.display_name || "Illustrated interviewer"}</span>
                <strong>{avatarStatusLabel}</strong>
              </div>

              <div className={`stage-card__ai-scene${assistantResponding ? " stage-card__ai-scene--speaking" : ""}`}>
                <div className="stage-card__ai-backdrop">
                  <div className="stage-card__window stage-card__window--left" />
                  <div className="stage-card__window stage-card__window--right" />
                  <div className="stage-card__desk" />
                </div>
                 <div className="ai-portrait">
                  <div className="ai-portrait__hair" />
                  <div className="ai-portrait__face">
                    <span className="ai-portrait__eye ai-portrait__eye--left" />
                    <span className="ai-portrait__eye ai-portrait__eye--right" />
                    <span className="ai-portrait__smile" />
                  </div>
                  <div className="ai-portrait__neck" />
                  <div className="ai-portrait__shirt" />
                  <div className="ai-portrait__arm ai-portrait__arm--left" />
                  <div className="ai-portrait__arm ai-portrait__arm--right" />
                </div>
                

                <div className="stage-card__student-inset">
                  <span className="stage-card__student-live">Live</span>
                  {hasLocalVideo ? (
                    <video
                      autoPlay
                      muted
                      playsInline
                      ref={localVideoRef}
                    />
                  ) : (
                    <div className="stage-card__student-fallback">
                      {candidateInitials || "YOU"}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="quote-card">
             
              <p>"{latestAssistantMessage}"</p>
              
            </div>

            <div className="status-card">
              <div className="status-card__header">
                <span>Interview status</span>
                <span>{stageStatus}</span>
              </div>

              <div className="status-card__timer">
                <div className="status-card__ring">
                  <strong>{sessionSeconds}s</strong>
                </div>
              </div>

              <div className="status-card__stats">
                <div>
                  <strong>{assistantResponding ? "On" : "Off"}</strong>
                  <span>AI voice</span>
                </div>
                <div>
                  <strong>{candidateSpeaking ? "Live" : "Idle"}</strong>
                  <span>Your response</span>
                </div>
        
              </div>
            </div>

            <form className="setup-panel" onSubmit={handleSubmit}>
              <div className="setup-panel__grid">
                <label>
                  Candidate name
                  <input
                    name="candidateName"
                    onChange={updateField}
                    type="text"
                    value={form.candidateName}
                  />
                </label>

                <label>
                  Target role
                  <input name="role" onChange={updateField} type="text" value={form.role} />
                </label>

                <label>
                  Experience level
                  <input
                    name="experienceLevel"
                    onChange={updateField}
                    type="text"
                    value={form.experienceLevel}
                  />
                </label>

                <label>
                  Duration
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

              <label className="setup-panel__topics">
                Focus topics
                <textarea
                  name="focusTopics"
                  onChange={updateField}
                  rows="3"
                  value={form.focusTopics}
                />
              </label>

              <div className="setup-panel__actions">
                <button className="button button--primary" type="submit">
                  Start interview
                </button>
                <button
                  className="button button--secondary"
                  onClick={() => stopInterview("ended")}
                  type="button"
                >
                  End
                </button>
                <button
                  className="button button--secondary"
                  onClick={requestWrapUp}
                  type="button"
                >
                  Final feedback
                </button>
              </div>
            </form>
          </aside>

          <section className="transcript-stage">
            <div className="transcript-stage__heading">
              <div>
                <p className="transcript-stage__eyebrow">Step 2 / Stage</p>
                <h1>
                  AI Smart <span>Interview</span>
                </h1>
              </div>
              {sessionInfo ? (
                <div className="transcript-stage__session-meta">
                  <span>{sessionInfo.session?.model || "gemini-2.5-flash-native-audio-preview-12-2025"}</span>
                  <span>{sessionInfo.session?.audio?.output?.voice || "Aoede"}</span>
                </div>
              ) : null}
            </div>

            {error ? <div className="transcript-stage__error">{error}</div> : null}

            <div className="answer-board">
              <p className="answer-board__placeholder">
                Your answer will be transcribed here or type manually...
              </p>

              {candidateMessages.length ? (
                <div className="answer-board__messages">
                  {candidateMessages.map((message) => (
                    <article className="answer-chip" key={message.id}>
                      <div className="answer-chip__meta">
                        <span>You</span>
                        <span>{message.timestamp}</span>
                      </div>
                      <p>{message.text}</p>
                      {message.streaming ? (
                        <span className="answer-chip__live">Listening...</span>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="answer-board__empty">
                  <div className="answer-board__mic">🎙</div>
                  <p>Start the interview and speak your answer. It will appear here live.</p>
                </div>
              )}
            </div>

            <div className="transcript-stage__footer">
              <div className="transcript-stage__question-card">
                <span>Current AI prompt</span>
                <p>{latestAssistantMessage}</p>
              </div>

              <div className="transcript-stage__activity">
                <span>Live activity</span>
                {latestEvents.length ? (
                  latestEvents.map((event) => (
                    <div className="activity-row" key={event.id}>
                      <strong>{event.type}</strong>
                      <p>{event.text}</p>
                    </div>
                  ))
                ) : (
                  <div className="activity-row">
                    <strong>ready</strong>
                    <p>Start the session to connect with the interviewer.</p>
                  </div>
                )}
              </div>
            </div>

            <audio autoPlay playsInline ref={remoteAudioRef} />
          </section>
        </div>
      </section>
    </main>
  );
}

export default LiveInterviewRoom;
