import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";

const questionAnswerChecklist = [
  "MCQ pattern questions can now be separated from live video and coding rounds",
  "This flow is suitable for screening tests, aptitude checks, and quick evaluation",
  "You now have a distinct frontend heading for question answer interviews",
];

function QuestionAnswerInterviewPage() {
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
              Back to types
            </Button>
          </div>
        </header>

        <section className="cta-section">
          <div className="cta-panel">
            <SectionHeading
              align="center"
              label="Question Answer Interview"
              title={
                <>
                  Question Answer Interview
                  <br />
                  MCQ Pattern Round
                </>
              }
            />

            <p className="cta-panel__description">
              This interview mode is now separated into its own frontend section for MCQ-style practice and screening
              rounds.
            </p>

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
                Go to video interview
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default QuestionAnswerInterviewPage;
