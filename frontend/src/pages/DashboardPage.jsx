import StudentDashboard from "../components/dashboard/StudentDashboard";

const demoDashboard = {
  user: {
    full_name: "Rajib Panda",
    target_role: "Frontend Developer",
  },
  stats: {
    completed_interviews: 6,
    upcoming_interviews: 2,
    average_score: 81,
  },
  recent_interviews: [],
};

function DashboardPage() {
  return (
    <main className="dashboard-page">
      <StudentDashboard dashboard={demoDashboard} />
    </main>
  );
}

export default DashboardPage;
