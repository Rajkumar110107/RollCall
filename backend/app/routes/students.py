from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import crud, schemas, models
from ..analytics import compute_student_features, classify_student_risk, get_system_settings

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("", response_model=List[schemas.StudentResponse])
def read_students(
    search: Optional[str] = Query(None, description="Search by name, roll number, student ID, or email"),
    department: Optional[str] = Query(None, description="Filter by department"),
    year: Optional[int] = Query(None, description="Filter by year"),
    db: Session = Depends(get_db)
):
    return crud.get_students(db, search=search, department=department, year=year)


@router.post("", response_model=schemas.StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    # Check for duplicate roll_number or email or student_id
    existing_roll = db.query(models.Student).filter(models.Student.roll_number == student.roll_number).first()
    if existing_roll:
        raise HTTPException(status_code=400, detail="Student with this roll number already exists.")
    
    existing_email = db.query(models.Student).filter(models.Student.email == student.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Student with this email already exists.")
    
    existing_id = db.query(models.Student).filter(models.Student.student_id == student.student_id).first()
    if existing_id:
        raise HTTPException(status_code=400, detail="Student ID already exists.")

    new_student = crud.create_student(db, student)

    # Initialize dummy academic performance entries for existing subjects
    subjects = db.query(models.Subject).all()
    for subj in subjects:
        perf = models.AcademicPerformance(
            student_id=new_student.id,
            subject_id=subj.id,
            internal_marks=70.0,
            assignment_marks=75.0,
            quiz_marks=70.0,
            previous_gpa=7.5,
            study_hours=10.0,
            late_submissions=0
        )
        db.add(perf)
    db.commit()

    return new_student


@router.get("/{student_id}", response_model=schemas.StudentDetailProfile)
def read_student_profile(student_id: int, db: Session = Depends(get_db)):
    student = crud.get_student_by_id(db, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    settings = get_system_settings(db)
    features = compute_student_features(student, db)
    risk_level, reasons, recommendation = classify_student_risk(features, settings)

    # Subject-wise attendance calculation
    subjects = db.query(models.Subject).all()
    subject_attendance = []
    for subj in subjects:
        subj_att = db.query(models.Attendance).filter(
            models.Attendance.student_id == student.id,
            models.Attendance.subject_id == subj.id
        ).all()
        
        tot = len(subj_att)
        pres = sum(1 for a in subj_att if a.status == "Present")
        late = sum(1 for a in subj_att if a.status == "Late")
        absent = sum(1 for a in subj_att if a.status == "Absent")
        pct = round(((pres + 0.5 * late) / tot * 100.0), 1) if tot > 0 else 0.0

        # Also get academic performance for this subject
        perf = db.query(models.AcademicPerformance).filter(
            models.AcademicPerformance.student_id == student.id,
            models.AcademicPerformance.subject_id == subj.id
        ).first()

        subject_attendance.append({
            "subject_id": subj.id,
            "subject_code": subj.subject_code,
            "subject_name": subj.subject_name,
            "faculty": subj.faculty,
            "total_classes": tot,
            "present_classes": pres,
            "absent_classes": absent,
            "late_classes": late,
            "attendance_percentage": pct,
            "internal_marks": perf.internal_marks if perf else 0.0,
            "assignment_marks": perf.assignment_marks if perf else 0.0,
            "quiz_marks": perf.quiz_marks if perf else 0.0,
        })

    # Performance Trend (simulated chronological progression over assessments)
    trend = [
        {"assessment": "Quiz 1", "score": round(features["quiz_avg"] * 0.95, 1)},
        {"assessment": "Assignment 1", "score": round(features["assignment_avg"] * 0.98, 1)},
        {"assessment": "Internal 1", "score": round(features["internal_avg"] * 0.96, 1)},
        {"assessment": "Quiz 2", "score": round(features["quiz_avg"] * 1.02, 1)},
        {"assessment": "Assignment 2", "score": round(features["assignment_avg"] * 1.01, 1)},
        {"assessment": "Internal 2 (Current)", "score": round(features["internal_avg"], 1)},
    ]

    return {
        "student": student,
        "overall_attendance_percentage": features["attendance_pct"],
        "total_classes": features["total_classes"],
        "present_classes": features["present_count"],
        "absent_classes": features["absent_count"],
        "late_classes": features["late_count"],
        "subject_attendance": subject_attendance,
        "academic_summary": {
            "internal_average": features["internal_avg"],
            "assignment_completion": features["assignment_avg"],
            "quiz_average": features["quiz_avg"],
            "previous_gpa": features["prev_gpa"],
            "study_hours": features["study_hours"],
            "late_submissions": features["late_submissions"],
            "failed_subjects": features["failed_subjects"],
        },
        "performance_trend": trend,
        "academic_performance_score": features["academic_performance_score"],
        "risk_level": risk_level,
        "recommendations": [recommendation],
        "risk_reasons": reasons,
    }


@router.put("/{student_id}", response_model=schemas.StudentResponse)
def update_student(student_id: int, student_data: schemas.StudentUpdate, db: Session = Depends(get_db)):
    updated = crud.update_student(db, student_id, student_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Student not found")
    return updated


@router.delete("/{student_id}", status_code=status.HTTP_200_OK)
def delete_student(student_id: int, db: Session = Depends(get_db)):
    success = crud.delete_student(db, student_id)
    if not success:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student successfully deleted"}
