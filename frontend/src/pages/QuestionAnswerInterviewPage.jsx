import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";
import { useInterviewSession } from "../hooks/useInterviewSession";

const questionAnswerChecklist = [
  "Use this round for screening-style question-answer and MCQ practice",
  "Keep the MCQ flow separate from live video and coding rounds",
  "Reuse the same candidate details that were entered on the first setup screen",
];

function QuestionAnswerInterviewPage() {
  const { setupComplete, setupDraft } = useInterviewSession();

  if (!setupComplete) {
    return (
      <main className="landing-shell" id="top">
        <div className="landing-shell__grid" aria-hidden="true" />

        <div className="landing-shell__content">
          <section className="cta-section">
            <div className="cta-panel">
              <SectionHeading
                align="center"
                label="MCQ Pattern"
                title={
                  <>
                    Complete the setup first,
                    <br />
                    then choose MCQ pattern
                  </>
                }
              />

              <p className="cta-panel__description">
                The setup form needs to be completed before the student can choose the MCQ Pattern round.
              </p>

              <div className="cta-panel__actions">
                <Button href="#live-interview">Open setup flow</Button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="landing-shell" id="top">
      <div className="landing-shell__grid" aria-hidden="true" />

      <div className="landing-shell__content">
        <header className="site-header">
          <a className="brand" href="#top">
            <span className="brand__mark">◼</span>
            RealInterview AI
          </a>

          <div className="site-header__actions">
            <Button href="#live-interview" variant="secondary">
              Back to setup
            </Button>
          </div>
        </header>

        <section className="cta-section">
          <div className="cta-panel">
            <SectionHeading
              align="center"
              label="MCQ Pattern"
              title={
                <>
                  MCQ Pattern Interview
                  <br />
                  for {setupDraft.role}
                </>
              }
            />

            <p className="cta-panel__description">
              This page keeps the MCQ-style flow separate, while still using the same candidate details that were
              entered on the setup screen.
            </p>

            <div className="selection-summary__grid selection-summary__grid--compact">
              <article className="selection-summary__item">
                <span>Candidate</span>
                <strong>{setupDraft.candidateName}</strong>
              </article>
              <article className="selection-summary__item">
                <span>Experience</span>
                <strong>{setupDraft.experienceLevel}</strong>
              </article>
              <article className="selection-summary__item">
                <span>Duration</span>
                <strong>{setupDraft.durationMinutes} minutes</strong>
              </article>
              <article className="selection-summary__item">
                <span>Focus topics</span>
                <strong>{setupDraft.focusTopics}</strong>
              </article>
            </div>

            <div className="start-checklist">
              {questionAnswerChecklist.map((item, index) => (
                <div className="start-checklist__item" key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>

            <div className="cta-panel__actions">
              <Button href="#coding-interview">Go to coding interview</Button>
              <Button href="#video-interview" variant="secondary">
                Go to live video interview
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default QuestionAnswerInterviewPage;
