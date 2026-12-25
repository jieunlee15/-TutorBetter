
import { useState } from 'react';
import { ArrowLeft, BookOpen, Plus } from 'lucide-react';
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';
import { calculatePercentage } from '../utils/assessmentUtils';
import AssessmentForm from '../components/AssessmentForm';
import LearningInsights from '../components/LearningInsights';

interface StudentProfileProps {
  student: Student;
  assessments: Assessment[];
  onBack: () => void;
  onAddAssessment: (assessment: Assessment) => void;
}

export default function StudentProfile({
  student,
  assessments,
  onBack,
  onAddAssessment,
}: StudentProfileProps) {
  const [showForm, setShowForm] = useState(false);

  const initials = student.name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="student-profile-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to students
      </button>

      <header className="profile-header">
        <div className="profile-avatar">{initials}</div>

        <div className="profile-heading">
          <h1>{student.name}</h1>
          <p>
            {student.grade} · {student.subjects.length} subjects
          </p>
        </div>

        <span className={`student-status ${student.status}`}>
          {student.status}
        </span>
      </header>

      <section className="profile-section">
        <h2>Enrolled subjects</h2>

        <div className="subject-grid">
          {student.subjects.map((subject) => {
            const count = assessments.filter(
              (assessment) => assessment.subject === subject
            ).length;

            return (
              <article className="subject-card" key={subject}>
                <div className="subject-card-header">
                  <BookOpen size={20} />
                  <h3>{subject}</h3>
                </div>

                <p>{count} assessments recorded</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-header">
          <LearningInsights assessments={assessments} />
          <h2>Assessment history</h2>

          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} />
            Record assessment
          </button>
        </div>

        {showForm && (
          <AssessmentForm
            student={student}
            onSave={(assessment) => {
              onAddAssessment(assessment);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}

        {assessments.length === 0 ? (
          <div className="panel assessment-empty">
            <h3>No assessments recorded</h3>
            <p>
              Record assessment results to start tracking
              learning progress.
            </p>
          </div>
        ) : (
          <div className="assessment-list">
            {assessments.map((assessment) => (
              <article
                className="assessment-card"
                key={assessment.id}
              >
                <div className="assessment-details">
                  <h3>{assessment.topic}</h3>

                  <p>
                    {assessment.subject} · {assessment.date}
                  </p>

                  {assessment.notes && (
                    <p className="assessment-notes">
                      {assessment.notes}
                    </p>
                  )}
                </div>

                <div className="assessment-score">
                  <strong>
                    {calculatePercentage(assessment)}%
                  </strong>
                  <p>
                    {assessment.earnedPoints}/
                    {assessment.totalPoints} points
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
