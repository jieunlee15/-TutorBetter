
import {
  Users,
  TrendingUp,
  ClipboardList,
} from 'lucide-react';

import StatCard from '../components/StatCard';
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';

import {
  calculatePercentage,
  calculateTopicPerformance,
} from '../utils/assessmentUtils';

interface DashboardProps {
  students: Student[];
  assessments: Assessment[];
}

export default function Dashboard({
  students,
  assessments,
}: DashboardProps) {
  const activeStudents = students.filter(
    (student) => student.status === 'active'
  );

  const totalEarned = assessments.reduce(
    (sum, assessment) => sum + assessment.earnedPoints,
    0
  );

  const totalPossible = assessments.reduce(
    (sum, assessment) => sum + assessment.totalPoints,
    0
  );

  const overallPerformance = totalPossible > 0
    ? `${Math.round((totalEarned / totalPossible) * 100)}%`
    : '—';

  const attentionItems = activeStudents.flatMap((student) => {
    const studentAssessments = assessments.filter(
      (assessment) => assessment.studentId === student.id
    );

    return calculateTopicPerformance(studentAssessments)
      .filter((topic) => topic.percentage < 75)
      .map((topic) => ({
        ...topic,
        studentId: student.id,
        studentName: student.name,
      }));
  })
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 5);

  const recentAssessments = [...assessments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <h1>Your teaching overview.</h1>
          <p>Track student performance and learning progress.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          title="Active students"
          value={String(activeStudents.length)}
          description={`${students.length} enrolled students`}
          icon={Users}
        />

        <StatCard
          title="Overall performance"
          value={overallPerformance}
          description="Across recorded assessments"
          icon={TrendingUp}
        />

        <StatCard
          title="Assessments"
          value={String(assessments.length)}
          description="Total recorded assessments"
          icon={ClipboardList}
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <h3>Students needing attention</h3>

          {attentionItems.length === 0 ? (
            <p>No assessed topics are below 75%.</p>
          ) : (
            attentionItems.map((item) => (
              <div
                className="dashboard-list-item"
                key={JSON.stringify([
                  item.studentId,
                  item.subject,
                  item.topic,
                ])}
              >
                <div className="dashboard-list-details">
                  <strong>{item.studentName}</strong>

                  <p>{item.subject} · {item.topic}</p>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${item.percentage}%`,
                        background: '#B76E68',
                      }}
                    />
                  </div>
                </div>

                <strong>{item.percentage}%</strong>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <h3>Recent assessments</h3>

          {recentAssessments.length === 0 ? (
            <p>No assessments recorded yet.</p>
          ) : (
            recentAssessments.map((assessment) => {
              const student = students.find(
                (item) => item.id === assessment.studentId
              );

              return (
                <div
                  className="dashboard-list-item"
                  key={assessment.id}
                >
                  <div className="dashboard-list-details">
                    <strong>{assessment.topic}</strong>
                    <p>{student?.name ?? 'Unknown student'}</p>
                  </div>

                  <strong>
                    {calculatePercentage(assessment)}%
                  </strong>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
