import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";

const interviewTypes = [
  {
    label: "Video Round",
    title: "Video Interview",
    description:
      "Live interviewer experience with camera, microphone, and real-time follow-up questions.",
    actionLabel: "Open video interview",
    href: "#video-interview",
    featured: true,
  },
  {
    label: "DSA Round",
    title: "Coding Interview",
    description:
      "Separate coding round for LeetCode and DSA-style questions without mixing it with the video session.",
    actionLabel: "Open coding interview",
    href: "#coding-interview",
  },
  {
    label: "MCQ Round",
    title: "Question Answer Interview",
    description:
      "MCQ pattern question-answer round for screening-style practice in a separate flow.",
    actionLabel: "Open MCQ interview",
    href: "#qa-interview",
  },
];

function InterviewSelectionPage() {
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
            <span className="site-header__score">3 types</span>
            <Button href="#top" variant="secondary">
              Back home
            </Button>
          </div>
        </header>

        <section className="hero">
          <p className="hero__badge">Interview Type Selection</p>

          <h1>
            Choose your
            <span> interview format</span>
          </h1>

          <p className="hero__description">
            Clicking Start now opens three separated interview headings:
            Video Interview, Coding Interview, and Question Answer Interview.
          </p>
        </section>

        <section className="pricing-section">
          <SectionHeading
            align="center"
            label="Interview Modes"
            title={
              <>
                Start with the round
                <br />
                you want to practice
              </>
            }
          />

          <div className="pricing-grid">
            {interviewTypes.map((interviewType) => (
              <article
                className={`pricing-card${interviewType.featured ? " pricing-card--featured" : ""}`}
                key={interviewType.title}
              >
                <p className="pricing-card__name">{interviewType.label}</p>
                <h3>{interviewType.title}</h3>
                <p className="pricing-card__description">{interviewType.description}</p>
                <Button href={interviewType.href}>{interviewType.actionLabel}</Button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default InterviewSelectionPage;
