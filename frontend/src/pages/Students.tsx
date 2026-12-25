
import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import StudentCard from '../components/StudentCard';
import StudentForm from '../components/StudentForm';
import { mockStudents } from '../data/students';
import type { Student } from '../types/student';
import StudentProfile from './StudentProfile';

const STORAGE_KEY = 'tutorbetter-students';


export default function Students() {
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : mockStudents;
    } catch {
      return mockStudents;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] =
  useState<Student | null>(null);
  const [selectedStudentId, setSelectedStudentId] =
  useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(students)
    );
  }, [students]);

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

  
function handleSaveStudent(student: Student) {
  if (editingStudent) {
    setStudents((previous) =>
      previous.map((existing) =>
        existing.id === student.id ? student : existing
      )
    );
  } else {
    setStudents((previous) => [...previous, student]);
  }

  setShowForm(false);
  setEditingStudent(null);
  setSearchQuery('');
}

function handleEditStudent(student: Student) {
  setEditingStudent(student);
  setShowForm(true);
}

function handleDeleteStudent(id: string) {
  const confirmed = window.confirm(
    'Are you sure you want to remove this student?'
  );

  if (!confirmed) return;

  setStudents((previous) =>
    previous.filter((student) => student.id !== id)
  );

  if (editingStudent?.id === id) {
    setShowForm(false);
    setEditingStudent(null);
  }
}

const selectedStudent = students.find(
  (student) => student.id === selectedStudentId
);

if (selectedStudent) {
  return (
    <StudentProfile
      student={selectedStudent}
      onBack={() => setSelectedStudentId(null)}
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
          onClick={() => {
            setEditingStudent(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add student
        </button>
      </header>

      {showForm && (
        <StudentForm
            key={editingStudent?.id ?? 'new'}
            initialStudent={editingStudent ?? undefined}
            onSave={handleSaveStudent}
            onCancel={() => {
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
            onChange={(e) => setSearchQuery(e.target.value)}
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
                onView={(student) => setSelectedStudentId(student.id)}
            />
          ))}
        </section>
      )}
    </div>
  );
}
