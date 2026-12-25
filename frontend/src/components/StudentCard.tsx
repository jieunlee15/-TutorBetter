import { Pencil, Trash2 } from 'lucide-react';

import type { Student } from '../types/student';

interface StudentCardProps {
  student: Student;
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
  onView: (student: Student) => void;
}

export default function StudentCard({
  student,
  onEdit, 
  onDelete,
  onView,
}: StudentCardProps) {
  const initials = student.name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article className="student-card">
      <div className="student-profile">
        <div className="student-avatar">
          {initials}
        </div>

        <div>
          <h3>{student.name}</h3>
          <p>{student.grade}</p>
        </div>
      </div>

      <div className="subject-tags">
        {student.subjects.map((subject) => (
          <span className="subject-tag" key={subject}>
            {subject}
          </span>
        ))}
      </div>

      <div className="mastery-section">
        <div className="mastery-label">
          <span>Topic mastery</span>
          <strong>
            {student.mastery === null
              ? 'Not assessed'
              : `${student.mastery}%`}
          </strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${student.mastery ?? 0}%`,
            }}
          />
        </div>
      </div>

      <div className="student-card-footer">
        <span className={`student-status ${student.status}`}>
            {student.status}
        </span>

        <div className="student-actions">
            <button
            className="icon-button"
            aria-label={`Edit ${student.name}`}
            onClick={() => onEdit(student)}
            >
            <Pencil size={16} />
            </button>

            <button
            className="icon-button delete-button"
            aria-label={`Delete ${student.name}`}
            onClick={() => onDelete(student.id)}
            >
            <Trash2 size={16} />
            </button>
        </div>
        </div>
            <button
            className="view-profile-button"
            onClick={() => onView(student)}
            >
            View profile →
            </button>
    </article>
  );
}
