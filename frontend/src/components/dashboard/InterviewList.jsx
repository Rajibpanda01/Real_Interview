import { formatInterviewDate, formatInterviewStatus } from "../../utils/formatters";

function InterviewList({ interviews = [], onSelect }) {
  if (!interviews.length) {
    return <div className="dashboard-list__empty">No interview sessions yet.</div>;
  }

  return (
    <div className="dashboard-list">
      {interviews.map((interview) => (
        <button
          className="dashboard-list__item"
          key={interview.id}
          onClick={() => onSelect?.(interview)}
          type="button"
        >
          <div>
            <strong>{interview.title}</strong>
            <p>{interview.target_role}</p>
          </div>
          <div>
            <span>{formatInterviewStatus(interview.status)}</span>
            <p>{formatInterviewDate(interview.scheduled_at)}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

export default InterviewList;
