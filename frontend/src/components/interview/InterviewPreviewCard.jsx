const metrics = [
  { value: "88", label: "Clarity", tone: "good" },
  { value: "72", label: "Confidence", tone: "ok" },
  { value: "91", label: "Accuracy", tone: "good" },
];

function InterviewPreviewCard() {
  return (
    <article className="interview-card">
      <div className="interview-card__topbar">
        <div className="interview-card__dots" aria-hidden="true">
          <span className="interview-card__dot interview-card__dot--red" />
          <span className="interview-card__dot interview-card__dot--amber" />
          <span className="interview-card__dot interview-card__dot--green" />
        </div>
        <p className="interview-card__title">Mock Interview - Data Structures</p>
        <span className="record-badge">
          <span className="record-badge__dot" />
          REC
        </span>
      </div>

      <div className="interview-card__body">
        <div className="interview-card__video-grid">
          <div className="video-box video-box--student">
            <div className="video-box__avatar video-box__avatar--student">JS</div>
            <span className="video-box__label">You</span>
          </div>

          <div className="video-box video-box--ai">
            <div className="video-box__avatar video-box__avatar--ai">AI</div>
            <span className="video-box__label">AI Interviewer</span>
            <div className="voice-wave" aria-hidden="true">
              {Array.from({ length: 7 }).map((_, index) => (
                <span
                  key={index}
                  className="voice-wave__bar"
                  style={{ animationDelay: `${index * 0.1}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="question-panel">
          <p className="question-panel__label">Current question</p>
          <p className="question-panel__text">
            Explain the difference between a stack and a queue. When would you
            use each?
          </p>
        </div>

        <div className="metric-grid">
          {metrics.map((metric) => (
            <div className="metric-chip" key={metric.label}>
              <p className={`metric-chip__value metric-chip__value--${metric.tone}`}>
                {metric.value}
              </p>
              <p className="metric-chip__label">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export default InterviewPreviewCard;
