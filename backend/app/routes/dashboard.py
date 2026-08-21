from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any, List
from ..database import get_db
from .. import models
from ..analytics import compute_student_features, classify_student_risk, get_system_settings

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", response_model=Dict[str, Any])
def get_dashboard_summary(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    subjects = db.query(models.Subject).all()
    total_students = len(students)
    total_subjects = len(subjects)

    settings = get_system_settings(db)
    
    # Compute all student profiles and risk levels
    all_features = []
    high_risk_list = []
    med_risk_list = []
    low_risk_list = []

    for stu in students:
        feat = compute_student_features(stu, db)
        risk_level, reasons, recommendation = classify_student_risk(feat, settings)
        feat["risk_level"] = risk_level
        feat["reasons"] = reasons
        feat["recommendation"] = recommendation
        all_features.append(feat)

        if risk_level == "HIGH RISK":
            high_risk_list.append(feat)
        elif risk_level == "MEDIUM RISK":
            med_risk_list.append(feat)
        else:
            low_risk_list.append(feat)

    # Average attendance across all students
    if all_features:
        avg_attendance = round(sum(f["attendance_pct"] for f in all_features) / len(all_features), 1)
    else:
        avg_attendance = 0.0

    # Today's attendance calculation
    today_str = datetime.now().strftime("%Y-%m-%d")
    today_records = db.query(models.Attendance).filter(models.Attendance.date == today_str).all()
    if today_records:
        pres = sum(1 for r in today_records if r.status == "Present")
        late = sum(1 for r in today_records if r.status == "Late")
        today_att_pct = round(((pres + 0.5 * late) / len(today_records)) * 100.0, 1)
    else:
        # Fallback to the latest recorded date
        latest_date_row = db.query(models.Attendance.date).order_by(models.Attendance.date.desc()).first()
        if latest_date_row:
            latest_date = latest_date_row[0]
            latest_records = db.query(models.Attendance).filter(models.Attendance.date == latest_date).all()
            pres = sum(1 for r in latest_records if r.status == "Present")
            late = sum(1 for r in latest_records if r.status == "Late")
            today_att_pct = round(((pres + 0.5 * late) / len(latest_records)) * 100.0, 1)
        else:
            today_att_pct = avg_attendance

    # 30-day attendance trend
    distinct_dates = [
        r[0] for r in db.query(models.Attendance.date).distinct().order_by(models.Attendance.date.desc()).limit(30).all()
    ]
    distinct_dates.reverse()

    attendance_trend = []
    for dt in distinct_dates:
        recs = db.query(models.Attendance).filter(models.Attendance.date == dt).all()
        tot = len(recs)
        if tot > 0:
            p = sum(1 for r in recs if r.status == "Present")
            l = sum(1 for r in recs if r.status == "Late")
            pct = round(((p + 0.5 * l) / tot) * 100.0, 1)
        else:
            pct = 0.0
        attendance_trend.append({
            "date": dt,
            "percentage": pct,
            "present_count": sum(1 for r in recs if r.status == "Present"),
            "total_count": tot
        })

    # Department distribution
    dept_counts: Dict[str, int] = {}
    for stu in students:
        dept_counts[stu.department] = dept_counts.get(stu.department, 0) + 1
    
    department_distribution = [
        {"department": dept, "count": count, "percentage": round((count / total_students * 100), 1) if total_students > 0 else 0}
        for dept, count in dept_counts.items()
    ]

    # Recent attendance activity (Last 6 entries)
    recent_activity = []
    recent_records = (
        db.query(models.Attendance)
        .order_by(models.Attendance.id.desc())
        .limit(6)
        .all()
    )
    for rec in recent_records:
        stu = db.query(models.Student).filter(models.Student.id == rec.student_id).first()
        subj = db.query(models.Subject).filter(models.Subject.id == rec.subject_id).first()
        if stu and subj:
            recent_activity.append({
                "id": rec.id,
                "student_name": stu.name,
                "roll_number": stu.roll_number,
                "subject_code": subj.subject_code,
                "subject_name": subj.subject_name,
                "date": rec.date,
                "status": rec.status,
            })

    # Top At-Risk Preview (Sorted by risk priority: High risk first, lowest academic score first)
    sorted_at_risk = sorted(
        high_risk_list + med_risk_list,
        key=lambda x: (0 if x["risk_level"] == "HIGH RISK" else 1, x["academic_performance_score"])
    )[:5]

    top_at_risk_preview = [
        {
            "id": item["student_id"],
            "name": item["name"],
            "roll_number": item["roll_number"],
            "department": item["department"],
            "attendance": item["attendance_pct"],
            "average_marks": item["internal_avg"],
            "academic_score": item["academic_performance_score"],
            "risk_level": item["risk_level"],
            "main_reason": item["reasons"][0] if item["reasons"] else "N/A"
        }
        for item in sorted_at_risk
    ]

    return {
        "total_students": total_students,
        "total_subjects": total_subjects,
        "today_attendance_percentage": today_att_pct,
        "average_attendance_percentage": avg_attendance,
        "at_risk_students_count": len(high_risk_list) + len(med_risk_list),
        "high_risk_count": len(high_risk_list),
        "medium_risk_count": len(med_risk_list),
        "low_risk_count": len(low_risk_list),
        "attendance_trend": attendance_trend,
        "department_distribution": department_distribution,
        "recent_activity": recent_activity,
        "top_at_risk": top_at_risk_preview
    }
