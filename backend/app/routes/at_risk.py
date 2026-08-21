from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..database import get_db
from .. import models, schemas
from ..analytics import compute_student_features, classify_student_risk, get_system_settings

router = APIRouter(prefix="/api/at-risk", tags=["At-Risk Students"])


@router.get("", response_model=List[schemas.AtRiskStudentItem])
def get_at_risk_students(
    risk_level: Optional[str] = Query(None, description="Filter by risk: ALL, HIGH RISK, MEDIUM RISK, LOW RISK"),
    department: Optional[str] = Query(None, description="Filter by department"),
    sort_by: Optional[str] = Query("risk", description="Sort by: risk, attendance, score, roll"),
    db: Session = Depends(get_db)
):
    students = db.query(models.Student)
    if department and department != "All":
        students = students.filter(models.Student.department == department)
    all_students = students.all()

    settings = get_system_settings(db)
    result_list = []

    for stu in all_students:
        feat = compute_student_features(stu, db)
        risk, reasons, recommendation = classify_student_risk(feat, settings)

        item = {
            "id": stu.id,
            "student_id": stu.student_id,
            "roll_number": stu.roll_number,
            "name": stu.name,
            "department": stu.department,
            "year": stu.year,
            "section": stu.section,
            "attendance_percentage": feat["attendance_pct"],
            "academic_performance_score": feat["academic_performance_score"],
            "internal_avg": feat["internal_avg"],
            "assignment_avg": feat["assignment_avg"],
            "quiz_avg": feat["quiz_avg"],
            "previous_gpa": feat["prev_gpa"],
            "late_submissions": feat["late_submissions"],
            "failed_subject_count": feat["failed_subjects"],
            "risk_level": risk,
            "main_reasons": reasons,
            "recommended_action": recommendation,
        }

        # Filter by risk level
        if risk_level and risk_level.upper() != "ALL":
            if risk.upper() == risk_level.upper():
                result_list.append(item)
        else:
            result_list.append(item)

    # Sort
    risk_order = {"HIGH RISK": 0, "MEDIUM RISK": 1, "LOW RISK": 2}
    if sort_by == "risk":
        result_list.sort(key=lambda x: (risk_order.get(x["risk_level"], 3), x["academic_performance_score"]))
    elif sort_by == "attendance":
        result_list.sort(key=lambda x: x["attendance_percentage"])
    elif sort_by == "score":
        result_list.sort(key=lambda x: x["academic_performance_score"])
    elif sort_by == "roll":
        result_list.sort(key=lambda x: x["roll_number"])

    return result_list
