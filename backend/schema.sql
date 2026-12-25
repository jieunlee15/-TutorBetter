
BEGIN;

CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (btrim(name) <> ''),
    grade TEXT NOT NULL CHECK (btrim(grade) <> ''),
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE CHECK (btrim(name) <> '')
);

CREATE TABLE IF NOT EXISTS student_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,

    subject_id UUID NOT NULL
        REFERENCES subjects(id),

    active BOOLEAN NOT NULL DEFAULT TRUE,

    UNIQUE (student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_subject_id UUID NOT NULL
        REFERENCES student_subjects(id) ON DELETE CASCADE,

    topic TEXT NOT NULL CHECK (btrim(topic) <> ''),

    earned_points NUMERIC NOT NULL CHECK (earned_points >= 0),

    total_points NUMERIC NOT NULL CHECK (total_points > 0),

    assessment_date DATE NOT NULL,

    notes TEXT NOT NULL DEFAULT '',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (earned_points <= total_points)
);

CREATE INDEX IF NOT EXISTS idx_assessments_student_subject
    ON assessments(student_subject_id);

COMMIT;
