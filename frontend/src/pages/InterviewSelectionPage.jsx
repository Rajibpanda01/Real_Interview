import { useEffect, useState } from "react";

import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";
import { useInterviewSession } from "../hooks/useInterviewSession";

const interviewTypes = [
  {
    label: "Live AI Round",
    title: "Live Video Interview",
    description:
      "Speak with the AI interviewer in real time with camera, microphone, and follow-up questions.",
    actionLabel: "Open live video interview",
    href: "#video-interview",
    featured: true,
  },
  {
    label: "Coding Round",
    title: "Coding Interview",
    description:
      "Choose a separate coding round for DSA and LeetCode-style practice without mixing it with the video room.",
    actionLabel: "Open coding interview",
    href: "#coding-interview",
  },
  {
    label: "MCQ Round",
    title: "MCQ Pattern",
    description:
      "Use a separate MCQ-style interview flow for quick screening, aptitude checks, and question-answer practice.",
    actionLabel: "Open MCQ pattern",
    href: "#qa-interview",
  },
];

function InterviewSelectionPage() {
  const {
    completeSetup,
    setupComplete,
    setupDraft,
    updateSetupDraft,
  } = useInterviewSession();
  const [showSetupPanel, setShowSetupPanel] = useState(!setupComplete);

  useEffect(() => {
    if (!setupComplete) {
      setShowSetupPanel(true);
    }
  }, [setupComplete]);

  function updateField(event) {
    const { name, value } = event.target;
    updateSetupDraft({
      ...setupDraft,
      [name]: name === "durationMinutes" ? Number(value) : value,
    });
  }

  function handleSetupSubmit(event) {
    event.preventDefault();
    completeSetup(setupDraft);
    setShowSetupPanel(false);
  }

  function hideSetupPanel() {
    completeSetup(setupDraft);
    setShowSetupPanel(false);
  }

  const summaryItems = [
    { label: "Candidate", value: setupDraft.candidateName },
    { label: "Target role", value: setupDraft.role },
    { label: "Experience", value: setupDraft.experienceLevel },
    { label: "Duration", value: `${setupDraft.durationMinutes} minutes` },
    { label: "Focus topics", value: setupDraft.focusTopics },
  ];

  return (
    <main className="landing-shell selection-shell" id="top">
      <div className="landing-shell__grid" aria-hidden="true" />

      <div className="landing-shell__content">
        <header className="site-header">
          <a className="brand" href="#top">
            <span className="brand__mark">◼</span>
            RealInterview AI
          </a>

          <div className="site-header__actions">
            <span className="site-header__score">3 types</span>
            <Button href="#top" variant="secondary">
              Back home
            </Button>
          </div>
        </header>

        <section className="selection-shell__hero">
          <p className="hero__badge">Interview Flow</p>

          <h1>
            Set up once,
            <span> then choose your round</span>
          </h1>

          <p className="hero__description">
            First open the setup screen, fill the details manually, and click Start interview.
            After that, the student can choose Live Video Interview, Coding Interview, or MCQ Pattern.
          </p>
        </section>

        {showSetupPanel ? (
          <section className="selection-shell__setup">
            <form className="setup-sheet" onSubmit={handleSetupSubmit}>
              <div className="setup-sheet__header">
                <div>
                  <p className="setup-sheet__eyebrow">Interview Setup</p>
                  <h2>Keep your room details ready</h2>
                </div>

                {setupComplete ? (
                  <button
                    className="setup-sheet__hide"
                    onClick={() => setShowSetupPanel(false)}
                    type="button"
                  >
                    Hide panel
                  </button>
                ) : null}
              </div>

              <div className="setup-sheet__grid">
                <label className="setup-sheet__field">
                  <span>Candidate name</span>
                  <input
                    name="candidateName"
                    onChange={updateField}
                    type="text"
                    value={setupDraft.candidateName}
                  />
                </label>

                <label className="setup-sheet__field">
                  <span>Target role</span>
                  <input
                    name="role"
                    onChange={updateField}
                    type="text"
                    value={setupDraft.role}
                  />
                </label>

                <label className="setup-sheet__field">
                  <span>Experience level</span>
                  <input
                    name="experienceLevel"
                    onChange={updateField}
                    type="text"
                    value={setupDraft.experienceLevel}
                  />
                </label>

                <label className="setup-sheet__field">
                  <span>Duration</span>
                  <select
                    name="durationMinutes"
                    onChange={updateField}
                    value={setupDraft.durationMinutes}
                  >
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={20}>20 minutes</option>
                    <option value={30}>30 minutes</option>
                  </select>
                </label>
              </div>

              <label className="setup-sheet__field setup-sheet__field--full">
                <span>Focus topics</span>
                <textarea
                  name="focusTopics"
                  onChange={updateField}
                  rows="4"
                  value={setupDraft.focusTopics}
                />
              </label>

              <div className="setup-sheet__actions">
                <button className="button button--primary" type="submit">
                  Start interview
                </button>
                <button
                  className="button button--secondary"
                  onClick={hideSetupPanel}
                  type="button"
                >
                  Keep stage only
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="selection-summary">
            <div className="selection-summary__header">
              <div>
                <p className="selection-summary__eyebrow">Setup Saved</p>
                <h2>Your details are ready. Choose the interview type you want.</h2>
              </div>

              <button
                className="selection-summary__edit"
                onClick={() => setShowSetupPanel(true)}
                type="button"
              >
                Edit details
              </button>
            </div>

            <div className="selection-summary__grid">
              {summaryItems.map((item) => (
                <article className="selection-summary__item" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </article>
              ))}
            </div>
          </section>
        )}

        {setupComplete ? (
          <section className="pricing-section selection-shell__modes">
            <SectionHeading
              align="center"
              label="Interview Modes"
              title={
                <>
                  Choose the round
                  <br />
                  the student wants
                </>
              }
            />

            <p className="selection-shell__mode-description">
              Your setup details will stay available while the student moves between Live Video Interview,
              Coding Interview, and MCQ Pattern pages.
            </p>

            <div className="pricing-grid">
              {interviewTypes.map((interviewType) => (
                <article
                  className={`pricing-card selection-mode-card${
                    interviewType.featured ? " pricing-card--featured" : ""
                  }`}
                  key={interviewType.title}
                >
                  <p className="pricing-card__name">{interviewType.label}</p>
                  <h3>{interviewType.title}</h3>
                  <p className="pricing-card__description">{interviewType.description}</p>
                  <div className="selection-mode-card__meta">
                    <span>{setupDraft.role}</span>
                    <span>{setupDraft.durationMinutes} min</span>
                  </div>
                  <Button href={interviewType.href}>{interviewType.actionLabel}</Button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="selection-shell__placeholder">
            <div className="cta-panel">
              <SectionHeading
                align="center"
                label="Next Step"
                title={
                  <>
                    Fill the setup first,
                    <br />
                    then the three options open
                  </>
                }
              />

              <p className="cta-panel__description">
                Enter the student details above and click Start interview. After that, the student can choose the
                round they want to practice.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default InterviewSelectionPage;
