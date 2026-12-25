
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';

interface AssessmentFormProps {
  student: Student;
  onSave: (assessment: Assessment) => void;
  onCancel: () => void;
}

export default function AssessmentForm({
  student,
  onSave,
  onCancel,
}: AssessmentFormProps) {
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const subject = String(data.get('subject')).trim();
    const topic = String(data.get('topic')).trim();
    const earnedPoints = Number(data.get('earnedPoints'));
    const totalPoints = Number(data.get('totalPoints'));
    const date = String(data.get('date'));

    if (
      !student.subjects.includes(subject) ||
      !topic ||
      !date ||
      !Number.isFinite(earnedPoints) ||
      !Number.isFinite(totalPoints) ||
      totalPoints <= 0 ||
      earnedPoints < 0 ||
      earnedPoints > totalPoints
    ) {
      setError('Please enter valid assessment information.');
      return;
    }

    const assessment: Assessment = {
      id: crypto.randomUUID(),
      studentId: student.id,
      subject,
      topic,
      earnedPoints,
      totalPoints,
      date,
      notes: String(data.get('notes') ?? '').trim(),
    };

    onSave(assessment);
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <h2>Record an assessment</h2>

      <label htmlFor="assessment-subject">Subject</label>
      <select id="assessment-subject" name="subject" required>
        {student.subjects.map((subject) => (
          <option key={subject} value={subject}>
            {subject}
          </option>
        ))}
      </select>

      <label htmlFor="assessment-topic">Topic</label>
      <input
        id="assessment-topic"
        name="topic"
        placeholder="e.g. Triangle similarity"
        required
      />

      <div className="score-inputs">
        <div>
          <label htmlFor="earned-points">Points earned</label>
          <input
            id="earned-points"
            name="earnedPoints"
            type="number"
            min="0"
            step="any"
            required
          />
        </div>

        <div>
          <label htmlFor="total-points">Total points</label>
          <input
            id="total-points"
            name="totalPoints"
            type="number"
            min="0.01"
            step="any"
            required
          />
        </div>
      </div>

      <label htmlFor="assessment-date">Assessment date</label>
      <input
        id="assessment-date"
        name="date"
        type="date"
        required
      />

      <label htmlFor="assessment-notes">Notes</label>
      <textarea
        id="assessment-notes"
        name="notes"
        placeholder="What did the student struggle with?"
        rows={4}
      />

      {error && (
        <p className="form-error" role="alert">{error}</p>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button type="submit" className="primary-button">
          Save assessment
        </button>
      </div>
    </form>
  );
}
