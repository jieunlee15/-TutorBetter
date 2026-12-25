from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException
from database import get_connection
import psycopg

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
