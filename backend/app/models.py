from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from .database import Base

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, unique=True, index=True, nullable=False)
    roll_number = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False, index=True)
    email = Column(String, unique=True, nullable=False)
    department = Column(String, nullable=False, index=True)
    year = Column(Integer, nullable=False)
    section = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    joining_date = Column(String, nullable=True)

    # Relationships
    attendances = relationship("Attendance", back_populates="student", cascade="all, delete-orphan")
    academic_records = relationship("AcademicPerformance", back_populates="student", cascade="all, delete-orphan")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    subject_code = Column(String, unique=True, index=True, nullable=False)
    subject_name = Column(String, nullable=False)
    faculty = Column(String, nullable=False)
    department = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    section = Column(String, nullable=False)

    # Relationships
    attendances = relationship("Attendance", back_populates="subject", cascade="all, delete-orphan")
    academic_records = relationship("AcademicPerformance", back_populates="subject", cascade="all, delete-orphan")


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    status = Column(String, nullable=False)  # "Present", "Absent", "Late"

    # Relationships
    student = relationship("Student", back_populates="attendances")
    subject = relationship("Subject", back_populates="attendances")

    # Prevent duplicate attendance records for the same student, subject, and date
    __table_args__ = (
        UniqueConstraint("student_id", "subject_id", "date", name="uix_student_subject_date"),
    )


class AcademicPerformance(Base):
    __tablename__ = "academic_performance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    internal_marks = Column(Float, nullable=False, default=0.0)      # Out of 100
    assignment_marks = Column(Float, nullable=False, default=0.0)    # Out of 100
    quiz_marks = Column(Float, nullable=False, default=0.0)          # Out of 100
    previous_gpa = Column(Float, nullable=False, default=0.0)        # Out of 10.0
    study_hours = Column(Float, nullable=False, default=0.0)         # Weekly hours
    late_submissions = Column(Integer, nullable=False, default=0)    # Count
    failed_subject_count = Column(Integer, nullable=False, default=0) # Count

    # Relationships
    student = relationship("Student", back_populates="academic_records")
    subject = relationship("Subject", back_populates="academic_records")


class SystemSetting(Base):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True, nullable=False)
    value = Column(String, nullable=False)
