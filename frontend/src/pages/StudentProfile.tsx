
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
  onAddAssessment: (assessment: Assessment) => Promise<void>;
}

export default function StudentProfile({
  student,
  assessments,
  onBack,
  onAddAssessment,
}: StudentProfileProps) {
  const [showForm, setShowForm] = useState(false);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [assessmentError, setAssessmentError] = useState('');

  const initials = student.name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  async function handleSaveAssessment(assessment: Assessment) {
    if (savingAssessment) return;

    setSavingAssessment(true);
    setAssessmentError('');

    try {
      await onAddAssessment(assessment);
      setShowForm(false);
    } catch (error) {
      setAssessmentError(
        error instanceof Error
          ? error.message
          : 'Unable to save assessment'
      );
    } finally {
      setSavingAssessment(false);
    }
  }

  return (
    <div className="student-profile-page">

      {/* Back navigation */}

      <button
        className="back-button"
        onClick={onBack}
        disabled={savingAssessment}
      >
        <ArrowLeft size={18} />
        Back to students
      </button>

      {/* Student information */}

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

      {/* Enrolled subjects */}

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

      {/* Learning analytics */}

      <LearningInsights assessments={assessments} />

      {/* Assessment history */}

      <section className="profile-section">
        <div className="section-header">
          <h2>Assessment history</h2>

          <button
            className="primary-button"
            disabled={savingAssessment}
            onClick={() => {
              setAssessmentError('');
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Record assessment
          </button>
        </div>

        {assessmentError && (
          <p className="form-error" role="alert">
            {assessmentError}
          </p>
        )}

        {savingAssessment && <p>Saving assessment...</p>}

        {showForm && (
          <AssessmentForm
            student={student}
            onSave={handleSaveAssessment}
            onCancel={() => {
              if (!savingAssessment) {
                setShowForm(false);
              }
            }}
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
