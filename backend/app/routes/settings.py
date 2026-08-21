from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict
from ..database import get_db, engine, Base
from .. import models, schemas
from ..seed import seed_database

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("", response_model=Dict[str, str])
def get_all_settings(db: Session = Depends(get_db)):
    settings_records = db.query(models.SystemSetting).all()
    # Default settings dictionary
    defaults = {
        "attendance_threshold": "75.0",
        "high_risk_attendance": "65.0",
        "high_risk_academic": "45.0",
        "med_risk_academic": "60.0",
        "theme": "light",
        "app_name": "RollCall",
        "subtitle": "Smart Attendance & Learning Analytics",
        "version": "1.0.0"
    }
    for s in settings_records:
        defaults[s.key] = s.value
    return defaults


@router.post("", response_model=Dict[str, str])
def update_settings(update_data: schemas.SettingUpdate, db: Session = Depends(get_db)):
    for key, value in update_data.settings.items():
        db_setting = db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()
        if db_setting:
            db_setting.value = str(value)
        else:
            db.add(models.SystemSetting(key=key, value=str(value)))
    db.commit()
    return get_all_settings(db)


@router.post("/reseed")
def reseed_app_data(db: Session = Depends(get_db)):
    # Clear existing tables
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_database(db)
    return {"message": "Database successfully reseeded with college sample data!"}
