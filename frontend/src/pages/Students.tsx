
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import StudentCard from '../components/StudentCard';
import StudentForm from '../components/StudentForm';
import type { Student } from '../types/student';
import StudentProfile from './StudentProfile';
import type { TutorData } from '../hooks/useTutorData';

export default function Students({
  students,
  assessments,
  createStudent,
  updateStudent,
  deleteStudent,
  createAssessment,
}: TutorData) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] =
    useState<Student | null>(null);
  const [selectedStudentId, setSelectedStudentId] =
    useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filteredStudents = students.filter((student) => {
    const query = searchQuery.trim().toLowerCase();

    return (
      student.name.toLowerCase().includes(query) ||
      student.grade.toLowerCase().includes(query) ||
      student.subjects.some((subject) =>
        subject.toLowerCase().includes(query)
      )
    );
  });

  async function handleSaveStudent(student: Student) {
    if (saving) return;

    setSaving(true);
    setError('');

    try {
      if (editingStudent) {
        await updateStudent(student);
      } else {
        await createStudent(student);
      }

      setShowForm(false);
      setEditingStudent(null);
      setSearchQuery('');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save student'
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEditStudent(student: Student) {
    if (saving) return;

    setError('');
    setEditingStudent(student);
    setShowForm(true);
  }

  async function handleDeleteStudent(id: string) {
    if (saving) return;

    const confirmed = window.confirm(
      'Remove this student and all their assessments?'
    );

    if (!confirmed) return;

    setSaving(true);
    setError('');

    try {
      await deleteStudent(id);

      if (editingStudent?.id === id) {
        setShowForm(false);
        setEditingStudent(null);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to delete student'
      );
    } finally {
      setSaving(false);
    }
  }

  const selectedStudent = students.find(
    (student) => student.id === selectedStudentId
  );

  if (selectedStudent) {
    return (
      <StudentProfile
        key={selectedStudent.id}
        student={selectedStudent}
        onBack={() => setSelectedStudentId(null)}
        assessments={assessments.filter(
          (assessment) =>
            assessment.studentId === selectedStudent.id
        )}
        onAddAssessment={createAssessment}
      />
    );
  }

  return (
    <div className="students-page">
      <header className="page-header">
        <div>
          <h1>My students</h1>
          <p>Manage your students and their learning journeys.</p>
        </div>

        <button
          className="primary-button"
          disabled={saving}
          onClick={() => {
            setError('');
            setEditingStudent(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add student
        </button>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {saving && <p>Saving changes...</p>}

      {showForm && (
        <StudentForm
          key={editingStudent?.id ?? 'new'}
          initialStudent={editingStudent ?? undefined}
          onSave={handleSaveStudent}
          onCancel={() => {
            if (saving) return;
            setShowForm(false);
            setEditingStudent(null);
          }}
        />
      )}

      <div className="students-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            aria-label="Search students"
            placeholder="Search students or subjects..."
            value={searchQuery}
            onChange={(e) =>
              setSearchQuery(e.target.value)
            }
          />
        </div>

        <span className="student-count">
          {filteredStudents.length} students
        </span>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="empty-state">
          <h3>No students found</h3>
          <p>Try another search or add a new student.</p>
        </div>
      ) : (
        <section className="students-grid">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onEdit={handleEditStudent}
              onDelete={handleDeleteStudent}
              onView={(student) => {
                if (!saving) {
                  setSelectedStudentId(student.id);
                }
              }}
            />
          ))}
        </section>
      )}
    </div>
  );
}
