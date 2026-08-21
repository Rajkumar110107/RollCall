from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import crud, schemas, models

router = APIRouter(prefix="/api/subjects", tags=["Subjects"])


@router.get("", response_model=List[schemas.SubjectResponse])
def read_subjects(
    department: Optional[str] = Query(None, description="Filter by department"),
    year: Optional[int] = Query(None, description="Filter by year"),
    db: Session = Depends(get_db)
):
    return crud.get_subjects(db, department=department, year=year)


@router.post("", response_model=schemas.SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(subject: schemas.SubjectCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Subject).filter(models.Subject.subject_code == subject.subject_code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Subject with this code already exists.")
    return crud.create_subject(db, subject)


@router.get("/{subject_id}", response_model=schemas.SubjectResponse)
def read_subject(subject_id: int, db: Session = Depends(get_db)):
    subject = crud.get_subject_by_id(db, subject_id)
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    return subject


@router.put("/{subject_id}", response_model=schemas.SubjectResponse)
def update_subject(subject_id: int, subject_data: schemas.SubjectUpdate, db: Session = Depends(get_db)):
    updated = crud.update_subject(db, subject_id, subject_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Subject not found")
    return updated


@router.delete("/{subject_id}", status_code=status.HTTP_200_OK)
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    success = crud.delete_subject(db, subject_id)
    if not success:
        raise HTTPException(status_code=404, detail="Subject not found")
    return {"message": "Subject successfully deleted"}
