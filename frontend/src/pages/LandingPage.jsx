import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";
import { useAuth } from "../hooks/useAuth";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Start Interview", href: "#practice" },
  { label: "Pricing", href: "#pricing" },
  { label: "For Colleges", href: "#colleges" },
];

const heroSignals = [
  "Role-based mock interviews",
  "Smart follow-up questions",
  "Real-time performance evaluation",
];

const features = [
  {
    icon: "AI",
    title: "Adaptive AI interviewer",
    description:
      "The interviewer listens, reacts to your answer, and asks focused follow-ups instead of reading from a script.",
  },
  {
    icon: "LV",
    title: "Live voice session",
    description:
      "Practice as if you were already in the room. Speak naturally and let the AI continue the round in real time.",
  },
  {
    icon: "FB",
    title: "Actionable feedback",
    description:
      "Get clear strengths, weak spots, and next-step improvements after each interview session.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "Free",
    description: "Try live AI interviews and practice short rounds.",
    features: ["1 guided session weekly", "Basic score summary", "Student profile setup"],
  },
  {
    name: "Pro",
    price: "Rs 499/mo",
    description: "Best for job preparation and placement season.",
    features: ["Unlimited interviews", "Technical + HR rounds", "Transcript and session history"],
    featured: true,
  },
  {
    name: "Campus",
    price: "Custom",
    description: "For colleges and training teams running mock drives.",
    features: ["Batch analytics", "Mentor dashboards", "Role-specific interview tracks"],
  },
];

const campusPoints = [
  "Placement-ready interview templates",
  "Student-level progress tracking",
  "Reports mentors can use immediately",
];

const startChecklist = [
  "Choose your target role and experience level",
  "Let the AI greet you and ask the opening question",
  "Answer live while the AI follows up like a real interviewer",
];

function LandingPage() {
  const { user, token } = useAuth();
  const startHref = user || token ? "#live-interview" : "#login";

  return (
    <main className="landing-shell" id="top">
      <div className="landing-shell__grid" aria-hidden="true" />

      <div className="landing-shell__content">
        <header className="site-header">
          <a className="brand" href="#top">
            <span className="brand__mark">◼</span>
            RealInterview AI
          </a>

          <nav className="site-nav" aria-label="Primary">
            {navLinks.map((link) => (
              <a href={link.href} key={link.label}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <span className="site-header__score">350</span>
            <Button className="site-header__cta" href={startHref}>
              {user ? "Continue" : "Log in"}
            </Button>
          </div>
        </header>

        <section className="hero">
          <p className="hero__badge">AI Powered Smart Interview Platform</p>

          <h1>
            Practice Interviews with
            <span> AI Intelligence</span>
          </h1>

          <p className="hero__description">
            Role-based mock interviews with smart follow-ups, adaptive
            difficulty, and real-time performance evaluation.
          </p>

          <div className="hero__actions">
            <Button href={startHref}>
              {user ? "Continue interview" : "Log in to start"}{" "}
              <span className="button__arrow">→</span>
            </Button>
            <Button href="#features" variant="secondary">
              Explore platform
            </Button>
          </div>

          <div className="hero__signals">
            {heroSignals.map((signal) => (
              <span className="hero__signal" key={signal}>
                {signal}
              </span>
            ))}
          </div>
        </section>

        <section className="start-section" id="practice">
          <div className="start-section__copy">
            <SectionHeading
              label="Start Interview"
              title={
                <>
                  Let the AI speak with you
                  <br />
                  like a real interviewer
                </>
              }
            />

            <p className="start-section__description">
              Once you start, the AI greets you, asks the first question, waits
              for your answer, and keeps the interview moving with realistic
              follow-ups.
            </p>

            <div className="start-checklist">
              {startChecklist.map((item, index) => (
                <div className="start-checklist__item" key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>

            <div className="start-section__actions">
              <Button href={startHref}>
                {user ? "Start live interview" : "Log in to continue"}{" "}
                <span className="button__arrow">→</span>
              </Button>
            </div>
          </div>

          <div className="start-preview-card">
            <div className="start-preview-card__header">
              <div className="start-preview-card__brand">
                <span className="start-preview-card__camera">◼</span>
                Interview Session
              </div>
              <span className="start-preview-card__role">Frontend Developer</span>
            </div>

            <div className="start-preview-card__stage">
              <div className="stage-tile stage-tile--ai">
                <div className="stage-tile__portrait stage-tile__portrait--ai">
                  <div className="portrait portrait--ai">
                    <div className="portrait__halo" />
                    <div className="portrait__head" />
                    <div className="portrait__body" />
                  </div>
                </div>
                <div className="stage-tile__meta">
                  <strong>AI Interviewer</strong>
                  <span>Speaking live</span>
                </div>
              </div>

              <div className="stage-tile stage-tile--student">
                <div className="stage-tile__portrait stage-tile__portrait--student">
                  <span>R</span>
                </div>
                <div className="stage-tile__meta">
                  <strong>Student</strong>
                  <span>Answering in real time</span>
                </div>
              </div>
            </div>

            <div className="question-card">
              <p className="question-card__label">Opening question</p>
              <p className="question-card__text">
                Hi Rajib, welcome. You are interviewing for a Frontend Developer
                role today. To begin, can you walk me through a React project
                where you improved performance and explain the decisions you made?
              </p>
            </div>
          </div>
        </section>

        <section className="feature-section" id="features">
          <SectionHeading
            label="What you get"
            title={
              <>
                Built for realistic practice,
                <br />
                not just generic Q&A
              </>
            }
          />

          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <div className="feature-card__icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="pricing-section" id="pricing">
          <SectionHeading
            label="Pricing"
            title={
              <>
                Flexible for students,
                <br />
                scalable for teams
              </>
            }
          />

          <div className="pricing-grid">
            {pricingPlans.map((plan) => (
              <article
                className={`pricing-card${plan.featured ? " pricing-card--featured" : ""}`}
                key={plan.name}
              >
                <p className="pricing-card__name">{plan.name}</p>
                <h3>{plan.price}</h3>
                <p className="pricing-card__description">{plan.description}</p>
                <div className="pricing-card__list">
                  {plan.features.map((feature) => (
                    <p key={feature}>{feature}</p>
                  ))}
                </div>
                <Button
                  href={startHref}
                  variant={plan.featured ? "primary" : "secondary"}
                >
                  Choose {plan.name}
                </Button>
              </article>
            ))}
          </div>
        </section>

        <section className="colleges-section" id="colleges">
          <div className="colleges-panel">
            <div>
              <p className="colleges-panel__label">For colleges</p>
              <h2>
                Give every student a smarter
                <br />
                mock interview workflow
              </h2>
              <p className="colleges-panel__description">
                Run guided placement practice at scale and help mentors see who
                needs confidence coaching, technical depth, or communication work.
              </p>
            </div>

            <div className="colleges-panel__points">
              {campusPoints.map((point) => (
                <div className="colleges-point" key={point}>
                  <span className="colleges-point__dot" />
                  <p>{point}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section" id="cta">
          <div className="cta-panel">
            <SectionHeading
              align="center"
              label="Ready when you are"
              title={
                <>
                  Start your first live mock
                  <br />
                  interview now
                </>
              }
            />
            <p className="cta-panel__description">
              Open the live room, let the AI ask the first question, and respond
              like you would in the real interview.
            </p>
            <div className="cta-panel__actions">
              <Button href={startHref}>
                {user ? "Start for free" : "Login for free"}{" "}
                <span className="button__arrow">→</span>
              </Button>
              <Button href="#pricing" variant="secondary">
                See pricing
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LandingPage;
