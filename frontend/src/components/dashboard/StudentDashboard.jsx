import InterviewList from "./InterviewList";

function StudentDashboard({ dashboard, onSelectInterview }) {
  if (!dashboard) {
    return null;
  }

  return (
    <section className="student-dashboard">
      <div className="student-dashboard__hero">
        <div>
          <p>Dashboard</p>
          <h1>{dashboard.user.full_name}</h1>
          <span>{dashboard.user.target_role}</span>
        </div>
        <div className="student-dashboard__stats">
          <article>
            <strong>{dashboard.stats.completed_interviews}</strong>
            <span>Completed</span>
          </article>
          <article>
            <strong>{dashboard.stats.upcoming_interviews}</strong>
            <span>Upcoming</span>
          </article>
          <article>
            <strong>{dashboard.stats.average_score}</strong>
            <span>Avg score</span>
          </article>
        </div>
      </div>

      <InterviewList
        interviews={dashboard.recent_interviews}
        onSelect={onSelectInterview}
      />
    </section>
  );
}

export default StudentDashboard;
