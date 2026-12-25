
import { useState, useEffect } from 'react';
import { mockStudents } from '../data/students';
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';

function loadData<T>(key: string, fallback: T[]): T[] {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function useTutorData() {
  const [students, setStudents] = useState<Student[]>(() =>
    loadData('tutorbetter-students', mockStudents)
  );

  const [assessments, setAssessments] =
    useState<Assessment[]>(() =>
      loadData<Assessment>('tutorbetter-assessments', [])
    );

  useEffect(() => {
    localStorage.setItem(
      'tutorbetter-students',
      JSON.stringify(students)
    );
  }, [students]);

  useEffect(() => {
    localStorage.setItem(
      'tutorbetter-assessments',
      JSON.stringify(assessments)
    );
  }, [assessments]);

  return {
    students,
    setStudents,
    assessments,
    setAssessments,
  };
}

export type TutorData = ReturnType<typeof useTutorData>;
