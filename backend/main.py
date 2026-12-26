from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException
from database import get_connection
import psycopg
from models import StudentCreate, AssessmentCreate
from uuid import UUID
from fastapi import Response


app = FastAPI(
    title="TutorBetter API",
    description="Backend API for TutorBetter",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def root():
    return {"message": "Welcome to the TutorBetter API"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/database-health")
def database_health():
    try:
        with get_connection() as connection:
            result = connection.execute(
                "SELECT current_database() AS database"
            ).fetchone()

        return {
            "status": "connected",
            "database": result["database"]
        }

    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


@app.get("/api/students")
def get_students():
    with get_connection() as connection:
        students = connection.execute(
            """
            SELECT
                s.id,
                s.name,
                s.grade,
                s.status,
                COALESCE(
                    ARRAY_AGG(sub.name ORDER BY sub.name)
                    FILTER (WHERE sub.id IS NOT NULL),
                    ARRAY[]::TEXT[]
                ) AS subjects
            FROM students s
            LEFT JOIN student_subjects ss
                ON s.id = ss.student_id AND ss.active = TRUE
            LEFT JOIN subjects sub
                ON ss.subject_id = sub.id
            GROUP BY s.id
            ORDER BY s.created_at
            """
        ).fetchall()

        return [
            {**student, "mastery": None}
            for student in students
        ]

@app.post("/api/students", status_code=201)
def create_student(student: StudentCreate):
    with get_connection() as connection:

        new_student = connection.execute(
            """
            INSERT INTO students (name, grade, status)
            VALUES (%s, %s, %s)
            RETURNING id, name, grade, status
            """,
            (student.name, student.grade, student.status)
        ).fetchone()

        for subject in student.subjects:
            subject_record = connection.execute(
                """
                INSERT INTO subjects (name)
                VALUES (%s)
                ON CONFLICT (name)
                DO UPDATE SET name = EXCLUDED.name
                RETURNING id
                """,
                (subject,)
            ).fetchone()

            connection.execute(
                """
                INSERT INTO student_subjects
                    (student_id, subject_id)
                VALUES (%s, %s)
                """,
                (
                    new_student["id"],
                    subject_record["id"]
                )
            )

        return {
            **new_student,
            "subjects": student.subjects,
            "mastery": None
        }

@app.put("/api/students/{student_id}")
def update_student(student_id: UUID, student: StudentCreate):
    with get_connection() as connection:

        updated_student = connection.execute(
            """
            UPDATE students
            SET name = %s,
                grade = %s,
                status = %s
            WHERE id = %s
            RETURNING id, name, grade, status
            """,
            (
                student.name,
                student.grade,
                student.status,
                student_id
            )
        ).fetchone()

        if updated_student is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

        # Deactivate previous subject enrollments
        connection.execute(
            """
            UPDATE student_subjects
            SET active = FALSE
            WHERE student_id = %s
            """,
            (student_id,)
        )

        # Activate the student's selected subjects
        for subject in student.subjects:
            subject_record = connection.execute(
                """
                INSERT INTO subjects (name)
                VALUES (%s)
                ON CONFLICT (name)
                DO UPDATE SET name = EXCLUDED.name
                RETURNING id
                """,
                (subject,)
            ).fetchone()

            connection.execute(
                """
                INSERT INTO student_subjects
                    (student_id, subject_id, active)
                VALUES (%s, %s, TRUE)
                ON CONFLICT (student_id, subject_id)
                DO UPDATE SET active = TRUE
                """,
                (student_id, subject_record["id"])
            )

        return {
            **updated_student,
            "subjects": student.subjects,
            "mastery": None
        }

@app.delete("/api/students/{student_id}", status_code=204)
def delete_student(student_id: UUID):
    with get_connection() as connection:

        deleted_student = connection.execute(
            """
            DELETE FROM students
            WHERE id = %s
            RETURNING id
            """,
            (student_id,)
        ).fetchone()

        if deleted_student is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

    return Response(status_code=204)


@app.get("/api/assessments")
def get_assessments():
    with get_connection() as connection:
        return connection.execute(
            """
            SELECT
                a.id,
                ss.student_id AS "studentId",
                sub.name AS subject,
                a.topic,
                a.earned_points AS "earnedPoints",
                a.total_points AS "totalPoints",
                a.assessment_date AS date,
                a.notes
            FROM assessments a
            JOIN student_subjects ss
                ON a.student_subject_id = ss.id
            JOIN subjects sub
                ON ss.subject_id = sub.id
            ORDER BY
                a.assessment_date DESC,
                a.created_at DESC
            """
        ).fetchall()

@app.post("/api/assessments", status_code=201)
def create_assessment(assessment: AssessmentCreate):
    with get_connection() as connection:

        enrollment = connection.execute(
            """
            SELECT ss.id
            FROM student_subjects ss
            JOIN subjects sub
                ON ss.subject_id = sub.id
            WHERE ss.student_id = %s
                AND sub.name = %s
                AND ss.active = TRUE
            """,
            (assessment.studentId, assessment.subject)
        ).fetchone()

        if enrollment is None:
            raise HTTPException(
                status_code=404,
                detail="Student is not enrolled in this subject"
            )

        new_assessment = connection.execute(
            """
            INSERT INTO assessments (
                student_subject_id,
                topic,
                earned_points,
                total_points,
                assessment_date,
                notes
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING
                id,
                topic,
                earned_points AS "earnedPoints",
                total_points AS "totalPoints",
                assessment_date AS date,
                notes
            """,
            (
                enrollment["id"],
                assessment.topic,
                assessment.earnedPoints,
                assessment.totalPoints,
                assessment.date,
                assessment.notes
            )
        ).fetchone()

        return {
            **new_assessment,
            "studentId": assessment.studentId,
            "subject": assessment.subject
        }
