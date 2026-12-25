
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { Student } from '../types/student';

interface StudentProfileProps {
  student: Student;
  onBack: () => void;
}

export default function StudentProfile({
  student,
  onBack,
}: StudentProfileProps) {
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
        <div className="profile-avatar">
          {initials}
        </div>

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
          {student.subjects.map((subject) => (
            <article className="subject-card" key={subject}>
              <div className="subject-card-header">
                <BookOpen size={20} />
                <h3>{subject}</h3>
              </div>

              <p>0 assessments recorded</p>

              <div className="mastery-section">
                <div className="mastery-label">
                  <span>Mastery</span>
                  <strong>Not assessed</strong>
                </div>

                <div className="progress-track" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <h2>Assessment history</h2>

        <div className="panel assessment-empty">
          <h3>No assessments recorded</h3>

          <p>
            Record assessment results to start tracking
            learning progress.
          </p>
        </div>
      </section>
    </div>
  );
}
