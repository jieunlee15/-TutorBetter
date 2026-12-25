
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Student } from '../types/student';

interface StudentFormProps {
  onSave: (student: Student) => void;
  onCancel: () => void;
  initialStudent?: Student;
}

export default function StudentForm({
  onSave,
  onCancel,
  initialStudent,
}: StudentFormProps) {
  const [name, setName] = useState(initialStudent?.name ?? '');
  const [grade, setGrade] = useState(initialStudent?.grade ?? '');
  const [subjects, setSubjects] = useState(
    initialStudent?.subjects.join(', ') ?? ''
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subjectList = [
      ...new Set(
        subjects
          .split(',')
          .map((subject) => subject.trim())
          .filter(Boolean)
      ),
    ];

    if (!name.trim() || !grade.trim() || !subjectList.length) {
      return;
    }

    const student: Student = {
      id: initialStudent?.id ?? crypto.randomUUID(),
      name: name.trim(),
      grade: grade.trim(),
      subjects: subjectList,
      mastery: initialStudent?.mastery ?? null,
      status: initialStudent?.status ?? 'active',
    };

    onSave(student);
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <h2>
        {initialStudent ? 'Edit student' : 'Add a student'}
      </h2>

      <label htmlFor="student-name">Student name</label>
      <input
        id="student-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <label htmlFor="student-grade">Grade level</label>
      <input
        id="student-grade"
        value={grade}
        onChange={(e) => setGrade(e.target.value)}
        required
      />

      <label htmlFor="student-subjects">Subjects</label>
      <input
        id="student-subjects"
        value={subjects}
        onChange={(e) => setSubjects(e.target.value)}
        required
      />

      <p className="form-hint">
        Separate multiple subjects with commas.
      </p>

      <div className="form-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button type="submit" className="primary-button">
          {initialStudent ? 'Save changes' : 'Add student'}
        </button>
      </div>
    </form>
  );
}
