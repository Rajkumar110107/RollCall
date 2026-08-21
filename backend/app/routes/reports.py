import csv
import io
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..database import get_db
from .. import models
from ..analytics import compute_student_features, classify_student_risk, get_system_settings

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/attendance")
def get_attendance_report(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    subject_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Attendance)
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)
    if date_from:
        query = query.filter(models.Attendance.date >= date_from)
    if date_to:
        query = query.filter(models.Attendance.date <= date_to)

    records = query.all()

    # Group by (date, subject_id)
    groups: Dict[str, Dict[str, Any]] = {}
    for r in records:
        key = f"{r.date}_{r.subject_id}"
        if key not in groups:
            subj = db.query(models.Subject).filter(models.Subject.id == r.subject_id).first()
            groups[key] = {
                "date": r.date,
                "subject_id": r.subject_id,
                "subject_code": subj.subject_code if subj else "N/A",
                "subject_name": subj.subject_name if subj else "N/A",
                "department": subj.department if subj else "N/A",
                "year": subj.year if subj else 1,
                "section": subj.section if subj else "A",
                "present": 0,
                "absent": 0,
                "late": 0,
                "total": 0
            }
        groups[key]["total"] += 1
        if r.status == "Present":
            groups[key]["present"] += 1
        elif r.status == "Late":
            groups[key]["late"] += 1
        elif r.status == "Absent":
            groups[key]["absent"] += 1

    report_list = []
    for g in groups.values():
        tot = g["total"]
        pct = round(((g["present"] + 0.5 * g["late"]) / tot * 100.0), 1) if tot > 0 else 0.0
        g["attendance_percentage"] = pct
        report_list.append(g)

    report_list.sort(key=lambda x: (x["date"], x["subject_code"]), reverse=True)
    return report_list


@router.get("/students")
def get_student_performance_report(
    department: Optional[str] = Query(None),
    year: Optional[int] = Query(None),
    risk_level: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Student)
    if department and department != "All":
        query = query.filter(models.Student.department == department)
    if year and year != 0:
        query = query.filter(models.Student.year == year)

    students = query.all()
    settings = get_system_settings(db)
    report_list = []

    for stu in students:
        feat = compute_student_features(stu, db)
        risk, reasons, rec = classify_student_risk(feat, settings)

        item = {
            "id": stu.id,
            "roll_number": stu.roll_number,
            "student_name": stu.name,
            "email": stu.email,
            "department": stu.department,
            "year": stu.year,
            "section": stu.section,
            "attendance_percentage": feat["attendance_pct"],
            "internal_marks": feat["internal_avg"],
            "assignment_score": feat["assignment_avg"],
            "quiz_score": feat["quiz_avg"],
            "previous_gpa": feat["prev_gpa"],
            "late_submissions": feat["late_submissions"],
            "failed_subjects": feat["failed_subjects"],
            "academic_score": feat["academic_performance_score"],
            "risk_level": risk
        }

        if risk_level and risk_level.upper() != "ALL":
            if risk.upper() == risk_level.upper():
                report_list.append(item)
        else:
            report_list.append(item)

    report_list.sort(key=lambda x: x["roll_number"])
    return report_list


@router.get("/export/attendance-csv")
def export_attendance_csv(db: Session = Depends(get_db)):
    report = get_attendance_report(db=db)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Subject Code", "Subject Name", "Department", "Year", "Section", "Present", "Absent", "Late", "Total", "Attendance %"])
    for r in report:
        writer.writerow([
            r["date"],
            r["subject_code"],
            r["subject_name"],
            r["department"],
            r["year"],
            r["section"],
            r["present"],
            r["absent"],
            r["late"],
            r["total"],
            f"{r['attendance_percentage']}%"
        ])
    output.seek(0)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=RollCall_Attendance_Report.csv"}
    )


@router.get("/export/performance-csv")
def export_performance_csv(db: Session = Depends(get_db)):
    report = get_student_performance_report(db=db)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Roll Number", "Student Name", "Email", "Department", "Year", "Section",
        "Attendance %", "Internal Marks Avg", "Assignment Score Avg", "Quiz Score Avg",
        "Previous GPA", "Late Submissions", "Failed Subjects", "Academic Score", "Risk Level"
    ])
    for r in report:
        writer.writerow([
            r["roll_number"],
            r["student_name"],
            r["email"],
            r["department"],
            r["year"],
            r["section"],
            f"{r['attendance_percentage']}%",
            r["internal_marks"],
            r["assignment_score"],
            r["quiz_score"],
            r["previous_gpa"],
            r["late_submissions"],
            r["failed_subjects"],
            r["academic_score"],
            r["risk_level"]
        ])
    output.seek(0)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=RollCall_Student_Performance_Report.csv"}
    )
