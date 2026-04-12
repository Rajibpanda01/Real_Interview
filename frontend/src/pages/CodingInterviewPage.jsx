import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";

const codingChecklist = [
  "LeetCode and DSA style problems can live in this dedicated coding round",
  "You can keep code editor and test cases separate from the video interview flow",
  "This page now gives coding interview its own frontend entry point",
];

function CodingInterviewPage() {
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
              label="Coding Interview"
              title={
                <>
                  Coding Interview
                  <br />
                  LeetCode / DSA Round
                </>
              }
            />

            <p className="cta-panel__description">
              This interview mode is now separated from the video interview flow, so coding questions can be handled
              in their own frontend section.
            </p>

            <div className="start-checklist">
              {codingChecklist.map((item, index) => (
                <div className="start-checklist__item" key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>

            <div className="cta-panel__actions">
              <Button href="#video-interview">Go to video interview</Button>
              <Button href="#qa-interview" variant="secondary">
                Go to MCQ interview
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default CodingInterviewPage;
