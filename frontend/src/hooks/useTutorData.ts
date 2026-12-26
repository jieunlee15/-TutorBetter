
import { useEffect, useState } from 'react';
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';
import * as api from '../services/api';

export function useTutorData() {
  const [students, setStudents] = useState<Student[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [studentData, assessmentData] =
          await Promise.all([
            api.getStudents(),
            api.getAssessments(),
          ]);

        if (!cancelled) {
          setStudents(studentData);
          setAssessments(assessmentData);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load TutorBetter data'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function createStudent(student: Student) {
    const saved = await api.createStudent(student);
    setStudents((previous) => [...previous, saved]);
  }

  async function updateStudent(student: Student) {
    const saved = await api.updateStudent(student);

    setStudents((previous) =>
      previous.map((existing) =>
        existing.id === saved.id ? saved : existing
      )
    );
  }

  async function deleteStudent(id: string) {
    await api.deleteStudent(id);

    setStudents((previous) =>
      previous.filter((student) => student.id !== id)
    );

    setAssessments((previous) =>
      previous.filter(
        (assessment) => assessment.studentId !== id
      )
    );
  }

  async function createAssessment(assessment: Assessment) {
    const saved = await api.createAssessment(assessment);

    setAssessments((previous) => [
      saved,
      ...previous,
    ]);
  }

  return {
    students,
    assessments,
    loading,
    error,
    createStudent,
    updateStudent,
    deleteStudent,
    createAssessment,
  };
}

export type TutorData = ReturnType<typeof useTutorData>;
