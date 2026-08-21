from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field

# --- Student Schemas ---
class StudentBase(BaseModel):
    student_id: str
    roll_number: str
    name: str
    email: EmailStr
    department: str
    year: int = Field(ge=1, le=5)
    section: str
    phone: Optional[str] = None
    joining_date: Optional[str] = None

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    student_id: Optional[str] = None
    roll_number: Optional[str] = None
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    year: Optional[int] = Field(default=None, ge=1, le=5)
    section: Optional[str] = None
    phone: Optional[str] = None
    joining_date: Optional[str] = None

class StudentResponse(StudentBase):
    id: int

    class Config:
        from_attributes = True


# --- Subject Schemas ---
class SubjectBase(BaseModel):
    subject_code: str
    subject_name: str
    faculty: str
    department: str
    year: int = Field(ge=1, le=5)
    section: str

class SubjectCreate(SubjectBase):
    pass

class SubjectUpdate(BaseModel):
    subject_code: Optional[str] = None
    subject_name: Optional[str] = None
    faculty: Optional[str] = None
    department: Optional[str] = None
    year: Optional[int] = Field(default=None, ge=1, le=5)
    section: Optional[str] = None

class SubjectResponse(SubjectBase):
    id: int

    class Config:
        from_attributes = True


# --- Attendance Schemas ---
class AttendanceItem(BaseModel):
    student_id: int
    subject_id: int
    date: str  # YYYY-MM-DD
    status: str  # "Present", "Absent", "Late"

class AttendanceCreate(AttendanceItem):
    pass

class AttendanceBatchCreate(BaseModel):
    subject_id: int
    date: str
    records: List[Dict[str, Any]]  # [{"student_id": 1, "status": "Present"}, ...]

class AttendanceResponse(BaseModel):
    id: int
    student_id: int
    subject_id: int
    date: str
    status: str

    class Config:
        from_attributes = True


# --- Academic Performance Schemas ---
class AcademicPerformanceBase(BaseModel):
    student_id: int
    subject_id: int
    internal_marks: float = Field(ge=0, le=100)
    assignment_marks: float = Field(ge=0, le=100)
    quiz_marks: float = Field(ge=0, le=100)
    previous_gpa: float = Field(ge=0, le=10.0)
    study_hours: float = Field(ge=0)
    late_submissions: int = Field(ge=0)
    failed_subject_count: int = Field(default=0, ge=0)

class AcademicPerformanceCreate(AcademicPerformanceBase):
    pass

class AcademicPerformanceResponse(AcademicPerformanceBase):
    id: int

    class Config:
        from_attributes = True


# --- Dashboard & Analytics Schemas ---
class DashboardSummary(BaseModel):
    total_students: int
    today_attendance_percentage: float
    average_attendance_percentage: float
    at_risk_students_count: int
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    total_subjects: int
    recent_activity: List[Dict[str, Any]]
    top_at_risk: List[Dict[str, Any]]
    department_distribution: List[Dict[str, Any]]
    attendance_trend: List[Dict[str, Any]]

class StudentDetailProfile(BaseModel):
    student: StudentResponse
    overall_attendance_percentage: float
    total_classes: int
    present_classes: int
    absent_classes: int
    late_classes: int
    subject_attendance: List[Dict[str, Any]]
    academic_summary: Dict[str, Any]
    performance_trend: List[Dict[str, Any]]
    academic_performance_score: float
    risk_level: str  # "HIGH RISK", "MEDIUM RISK", "LOW RISK"
    recommendations: List[str]
    risk_reasons: List[str]

class AtRiskStudentItem(BaseModel):
    id: int
    student_id: str
    roll_number: str
    name: str
    department: str
    year: int
    section: str
    attendance_percentage: float
    academic_performance_score: float
    internal_avg: float
    assignment_avg: float
    quiz_avg: float
    previous_gpa: float
    late_submissions: int
    failed_subject_count: int
    risk_level: str
    main_reasons: List[str]
    recommended_action: str

class SettingItem(BaseModel):
    key: str
    value: str

class SettingUpdate(BaseModel):
    settings: Dict[str, str]
