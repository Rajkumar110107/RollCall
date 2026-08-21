from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any, List
import numpy as np
from ..database import get_db
from .. import models
from ..analytics import compute_student_features, classify_student_risk, get_system_settings, ml_trainer

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("", response_model=Dict[str, Any])
def get_analytics_overview(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    settings = get_system_settings(db)

    features_list = []
    risk_distribution = {"LOW RISK": 0, "MEDIUM RISK": 0, "HIGH RISK": 0}

    for stu in students:
        feat = compute_student_features(stu, db)
        risk, reasons, rec = classify_student_risk(feat, settings)
        feat["risk_level"] = risk
        feat["reasons"] = reasons
        features_list.append(feat)
        risk_distribution[risk] = risk_distribution.get(risk, 0) + 1

    if not features_list:
        return {
            "risk_distribution": [],
            "score_distribution": [],
            "feature_importance": [],
            "correlations": [],
            "summary_metrics": {},
            "features_table": []
        }

    # 1. Academic Performance Score brackets (0-40, 41-60, 61-75, 76-90, 91-100)
    score_brackets = [
        {"range": "0 - 40", "count": 0, "label": "Critical (<40)"},
        {"range": "41 - 60", "count": 0, "label": "Needs Improvement (41-60)"},
        {"range": "61 - 75", "count": 0, "label": "Average (61-75)"},
        {"range": "76 - 90", "count": 0, "label": "Good (76-90)"},
        {"range": "91 - 100", "count": 0, "label": "Excellent (91-100)"},
    ]
    for f in features_list:
        score = f["academic_performance_score"]
        if score <= 40:
            score_brackets[0]["count"] += 1
        elif score <= 60:
            score_brackets[1]["count"] += 1
        elif score <= 75:
            score_brackets[2]["count"] += 1
        elif score <= 90:
            score_brackets[3]["count"] += 1
        else:
            score_brackets[4]["count"] += 1

    # 2. Risk breakdown list formatted for charts
    risk_chart_data = [
        {"name": "Low Risk", "value": risk_distribution["LOW RISK"], "color": "#10B981"},
        {"name": "Medium Risk", "value": risk_distribution["MEDIUM RISK"], "color": "#F59E0B"},
        {"name": "High Risk", "value": risk_distribution["HIGH RISK"], "color": "#EF4444"},
    ]

    # 3. Machine Learning Feature Importances
    feature_importances = ml_trainer.get_feature_importances()

    # 4. Correlation / Scatter Data points for Attendance vs Academic Score
    scatter_data = [
        {
            "id": f["student_id"],
            "name": f["name"],
            "roll_number": f["roll_number"],
            "attendance": f["attendance_pct"],
            "academic_score": f["academic_performance_score"],
            "internal_marks": f["internal_avg"],
            "risk_level": f["risk_level"]
        }
        for f in features_list
    ]

    # 5. Cohort Summary Averages
    summary_metrics = {
        "avg_academic_score": round(float(np.mean([f["academic_performance_score"] for f in features_list])), 1),
        "avg_attendance": round(float(np.mean([f["attendance_pct"] for f in features_list])), 1),
        "avg_internal": round(float(np.mean([f["internal_avg"] for f in features_list])), 1),
        "avg_assignment": round(float(np.mean([f["assignment_avg"] for f in features_list])), 1),
        "avg_quiz": round(float(np.mean([f["quiz_avg"] for f in features_list])), 1),
        "avg_gpa": round(float(np.mean([f["prev_gpa"] for f in features_list])), 2),
        "total_evaluated": len(features_list)
    }

    return {
        "risk_distribution": risk_chart_data,
        "score_distribution": score_brackets,
        "feature_importance": feature_importances,
        "scatter_data": scatter_data,
        "summary_metrics": summary_metrics,
        "features_table": features_list
    }
