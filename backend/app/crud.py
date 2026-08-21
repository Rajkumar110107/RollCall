from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc
from typing import List, Optional, Dict, Any
from . import models, schemas

# --- Students CRUD ---
def get_students(
    db: Session, 
    search: Optional[str] = None, 
    department: Optional[str] = None, 
    year: Optional[int] = None
) -> List[models.Student]:
    query = db.query(models.Student)
    if search:
        s = f"%{search}%"
        query = query.filter(
            or_(
                models.Student.name.ilike(s),
                models.Student.roll_number.ilike(s),
                models.Student.student_id.ilike(s),
                models.Student.email.ilike(s)
            )
        )
    if department and department != "All":
        query = query.filter(models.Student.department == department)
    if year and year != 0:
        query = query.filter(models.Student.year == year)
    return query.order_by(models.Student.roll_number.asc()).all()


def get_student_by_id(db: Session, student_id: int) -> Optional[models.Student]:
    return db.query(models.Student).filter(models.Student.id == student_id).first()


def get_student_by_roll(db: Session, roll_number: str) -> Optional[models.Student]:
    return db.query(models.Student).filter(models.Student.roll_number == roll_number).first()


def create_student(db: Session, student: schemas.StudentCreate) -> models.Student:
    db_student = models.Student(**student.model_dump())
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student


def update_student(db: Session, student_id: int, student_data: schemas.StudentUpdate) -> Optional[models.Student]:
    db_student = get_student_by_id(db, student_id)
    if not db_student:
        return None
    for field, value in student_data.model_dump(exclude_unset=True).items():
        setattr(db_student, field, value)
    db.commit()
    db.refresh(db_student)
    return db_student


def delete_student(db: Session, student_id: int) -> bool:
    db_student = get_student_by_id(db, student_id)
    if not db_student:
        return False
    db.delete(db_student)
    db.commit()
    return True


# --- Subjects CRUD ---
def get_subjects(
    db: Session, 
    department: Optional[str] = None, 
    year: Optional[int] = None
) -> List[models.Subject]:
    query = db.query(models.Subject)
    if department and department != "All":
        query = query.filter(models.Subject.department == department)
    if year and year != 0:
        query = query.filter(models.Subject.year == year)
    return query.order_by(models.Subject.subject_code.asc()).all()


def get_subject_by_id(db: Session, subject_id: int) -> Optional[models.Subject]:
    return db.query(models.Subject).filter(models.Subject.id == subject_id).first()


def create_subject(db: Session, subject: schemas.SubjectCreate) -> models.Subject:
    db_subject = models.Subject(**subject.model_dump())
    db.add(db_subject)
    db.commit()
    db.refresh(db_subject)
    return db_subject


def update_subject(db: Session, subject_id: int, subject_data: schemas.SubjectUpdate) -> Optional[models.Subject]:
    db_subject = get_subject_by_id(db, subject_id)
    if not db_subject:
        return None
    for field, value in subject_data.model_dump(exclude_unset=True).items():
        setattr(db_subject, field, value)
    db.commit()
    db.refresh(db_subject)
    return db_subject


def delete_subject(db: Session, subject_id: int) -> bool:
    db_subject = get_subject_by_id(db, subject_id)
    if not db_subject:
        return False
    db.delete(db_subject)
    db.commit()
    return True


# --- Attendance CRUD ---
def get_attendance_records(
    db: Session, 
    subject_id: Optional[int] = None, 
    date: Optional[str] = None,
    student_id: Optional[int] = None
) -> List[models.Attendance]:
    query = db.query(models.Attendance)
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)
    if date:
        query = query.filter(models.Attendance.date == date)
    if student_id:
        query = query.filter(models.Attendance.student_id == student_id)
    return query.order_by(desc(models.Attendance.date)).all()


def save_batch_attendance(
    db: Session, 
    subject_id: int, 
    date: str, 
    records: List[Dict[str, Any]]
) -> List[models.Attendance]:
    """
    Saves or updates attendance for a subject and date.
    Guarantees no duplicate records for the same (student_id, subject_id, date).
    """
    saved_records = []
    for item in records:
        student_id = item["student_id"]
        status = item.get("status", "Present")
        
        # Check if record exists
        existing = db.query(models.Attendance).filter(
            models.Attendance.student_id == student_id,
            models.Attendance.subject_id == subject_id,
            models.Attendance.date == date
        ).first()

        if existing:
            existing.status = status
            saved_records.append(existing)
        else:
            new_record = models.Attendance(
                student_id=student_id,
                subject_id=subject_id,
                date=date,
                status=status
            )
            db.add(new_record)
            saved_records.append(new_record)

    db.commit()
    for r in saved_records:
        db.refresh(r)
    return saved_records
