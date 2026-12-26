
import type { Student } from '../types/student';
import type { Assessment } from '../types/assessment';

const API_URL = 'http://127.0.0.1:8000/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    options
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      typeof error?.detail === 'string'
        ? error.detail
        : `Request failed (${response.status})`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

function studentPayload(student: Student) {
  return {
    name: student.name,
    grade: student.grade,
    subjects: student.subjects,
    status: student.status,
  };
}

export function getStudents() {
  return request<Student[]>('/students');
}

export function getAssessments() {
  return request<Assessment[]>('/assessments');
}

export function createStudent(student: Student) {
  return request<Student>('/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentPayload(student)),
  });
}

export function updateStudent(student: Student) {
  return request<Student>(`/students/${student.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentPayload(student)),
  });
}

export function deleteStudent(id: string) {
  return request<void>(`/students/${id}`, {
    method: 'DELETE',
  });
}

export function createAssessment(assessment: Assessment) {
  return request<Assessment>('/assessments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentId: assessment.studentId,
      subject: assessment.subject,
      topic: assessment.topic,
      earnedPoints: assessment.earnedPoints,
      totalPoints: assessment.totalPoints,
      date: assessment.date,
      notes: assessment.notes,
    }),
  });
}
