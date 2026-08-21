from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from ..database import get_db
from .. import crud, schemas, models
from ..analytics import get_system_settings

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


@router.get("", response_model=List[schemas.AttendanceResponse])
def read_attendance(
    subject_id: Optional[int] = Query(None),
    date: Optional[str] = Query(None),
    student_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    return crud.get_attendance_records(db, subject_id=subject_id, date=date, student_id=student_id)


@router.post("/batch", status_code=status.HTTP_200_OK)
def save_batch(data: schemas.AttendanceBatchCreate, db: Session = Depends(get_db)):
    if not data.records:
        raise HTTPException(status_code=400, detail="No attendance records provided")
    
    subject = crud.get_subject_by_id(db, data.subject_id)
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    saved = crud.save_batch_attendance(
        db=db,
        subject_id=data.subject_id,
        date=data.date,
        records=data.records
    )
    return {
        "message": f"Successfully recorded attendance for {len(saved)} students.",
        "count": len(saved),
        "date": data.date,
        "subject_id": data.subject_id
    }


@router.get("/stats")
def attendance_statistics(
    subject_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    settings = get_system_settings(db)
    threshold = settings.get("attendance_threshold", 75.0)

    # 1. Subject-wise breakdown
    subjects = db.query(models.Subject).all()
    subject_stats = []
    for s in subjects:
        records = db.query(models.Attendance).filter(models.Attendance.subject_id == s.id).all()
        tot = len(records)
        pres = sum(1 for r in records if r.status == "Present")
        late = sum(1 for r in records if r.status == "Late")
        absent = sum(1 for r in records if r.status == "Absent")
        pct = round(((pres + 0.5 * late) / tot * 100.0), 1) if tot > 0 else 0.0
        subject_stats.append({
            "subject_id": s.id,
            "subject_code": s.subject_code,
            "subject_name": s.subject_name,
            "faculty": s.faculty,
            "total_records": tot,
            "present": pres,
            "absent": absent,
            "late": late,
            "percentage": pct,
            "is_below_threshold": pct < threshold
        })

    # 2. Daily trend (past 14 recorded days)
    distinct_dates = [
        r[0] for r in db.query(models.Attendance.date).distinct().order_by(models.Attendance.date.desc()).limit(14).all()
    ]
    distinct_dates.reverse()

    daily_trend = []
    for dt in distinct_dates:
        q = db.query(models.Attendance).filter(models.Attendance.date == dt)
        if subject_id:
            q = q.filter(models.Attendance.subject_id == subject_id)
        recs = q.all()
        tot = len(recs)
        pres = sum(1 for r in recs if r.status == "Present")
        late = sum(1 for r in recs if r.status == "Late")
        pct = round(((pres + 0.5 * late) / tot * 100.0), 1) if tot > 0 else 0.0
        daily_trend.append({
            "date": dt,
            "percentage": pct,
            "present": pres,
            "total": tot
        })

    # 3. Overall student attendance distribution
    students = db.query(models.Student).all()
    below_threshold_students = []
    for stu in students:
        q = db.query(models.Attendance).filter(models.Attendance.student_id == stu.id)
        if subject_id:
            q = q.filter(models.Attendance.subject_id == subject_id)
        recs = q.all()
        tot = len(recs)
        if tot > 0:
            pres = sum(1 for r in recs if r.status == "Present")
            late = sum(1 for r in recs if r.status == "Late")
            pct = round(((pres + 0.5 * late) / tot * 100.0), 1)
        else:
            pct = 0.0

        if pct < threshold:
            below_threshold_students.append({
                "student_id": stu.id,
                "roll_number": stu.roll_number,
                "name": stu.name,
                "department": stu.department,
                "attendance_percentage": pct
            })

    return {
        "threshold": threshold,
        "subject_stats": subject_stats,
        "daily_trend": daily_trend,
        "below_threshold_count": len(below_threshold_students),
        "below_threshold_students": below_threshold_students
    }
