import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";
import { useInterviewSession } from "../hooks/useInterviewSession";

const codingChecklist = [
  "Use this round for DSA, LeetCode, and coding-problem practice",
  "Keep coding evaluation separate from the live video interviewer",
  "Return to the setup flow anytime if you want to change role, duration, or topics",
];

function CodingInterviewPage() {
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
                label="Coding Interview"
                title={
                  <>
                    Complete the setup first,
                    <br />
                    then choose coding interview
                  </>
                }
              />

              <p className="cta-panel__description">
                The student details have not been saved yet. Open the setup page first, fill the form, and then pick
                Coding Interview from the three options.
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
              label="Coding Interview"
              title={
                <>
                  Coding Interview
                  <br />
                  for {setupDraft.role}
                </>
              }
            />

            <p className="cta-panel__description">
              The student selected a dedicated coding round. The setup details entered on the first screen are carried
              here automatically.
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
              {codingChecklist.map((item, index) => (
                <div className="start-checklist__item" key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>

            <div className="cta-panel__actions">
              <Button href="#video-interview">Go to live video interview</Button>
              <Button href="#qa-interview" variant="secondary">
                Go to MCQ pattern
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default CodingInterviewPage;
