from uuid import UUID
from datetime import date as Date
from pydantic import Field, model_validator
from typing import Literal
from pydantic import BaseModel, field_validator


class StudentCreate(BaseModel):
    name: str
    grade: str
    subjects: list[str]
    status: Literal["active", "inactive"] = "active"

    @field_validator("name", "grade")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("subjects")
    @classmethod
    def validate_subjects(cls, subjects):
        cleaned = list(dict.fromkeys(
            subject.strip()
            for subject in subjects
            if subject.strip()
        ))

        if not cleaned:
            raise ValueError("At least one subject is required")

        return cleaned

class AssessmentCreate(BaseModel):
    studentId: UUID
    subject: str
    topic: str
    earnedPoints: float = Field(ge=0, allow_inf_nan=False)
    totalPoints: float = Field(gt=0, allow_inf_nan=False)
    date: Date
    notes: str = ""

    @field_validator("subject", "topic")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @model_validator(mode="after")
    def validate_score(self):
        if self.earnedPoints > self.totalPoints:
            raise ValueError(
                "Earned points cannot exceed total points"
            )

        return self
