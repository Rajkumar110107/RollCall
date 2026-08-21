import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .database import Base, engine, SessionLocal
from .models import Student, Subject, Attendance, AcademicPerformance, SystemSetting

SUBJECTS_DATA = [
    {"subject_code": "CS301", "subject_name": "Data Structures & Algorithms", "faculty": "Dr. Sarah Jenkins", "department": "Computer Science", "year": 3, "section": "A"},
    {"subject_code": "CS302", "subject_name": "Database Management Systems", "faculty": "Prof. David Miller", "department": "Computer Science", "year": 3, "section": "A"},
    {"subject_code": "CS303", "subject_name": "Operating Systems", "faculty": "Dr. Ramesh Rao", "department": "Computer Science", "year": 3, "section": "A"},
    {"subject_code": "CS304", "subject_name": "Computer Networks", "faculty": "Prof. Emily Chen", "department": "Computer Science", "year": 3, "section": "A"},
    {"subject_code": "CS305", "subject_name": "Machine Learning & AI", "faculty": "Dr. Alan Vance", "department": "Computer Science", "year": 3, "section": "A"},
]

STUDENTS_DATA = [
    # Low Risk Students (High attendance, strong marks, few late subs)
    {"student_id": "STU2024001", "roll_number": "CS2101", "name": "Aarav Sharma", "email": "aarav.sharma@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0101", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024002", "roll_number": "CS2102", "name": "Aditi Verma", "email": "aditi.verma@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0102", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024003", "roll_number": "CS2103", "name": "Bhavya Nair", "email": "bhavya.nair@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0103", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024004", "roll_number": "CS2104", "name": "Chirag Patel", "email": "chirag.patel@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0104", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024005", "roll_number": "CS2105", "name": "Divya Krishnan", "email": "divya.krishnan@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0105", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024006", "roll_number": "CS2106", "name": "Eshan Gupta", "email": "eshan.gupta@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0106", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024007", "roll_number": "CS2107", "name": "Farhan Ali", "email": "farhan.ali@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0107", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024008", "roll_number": "CS2108", "name": "Gitanjali Menon", "email": "gitanjali.m@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0108", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024009", "roll_number": "CS2109", "name": "Harshvardhan Singh", "email": "harsh.singh@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0109", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024010", "roll_number": "CS2110", "name": "Ishaan Roy", "email": "ishaan.roy@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0110", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024011", "roll_number": "CS2111", "name": "Jaya Sundaram", "email": "jaya.s@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0111", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024012", "roll_number": "CS2112", "name": "Kavya Deshmukh", "email": "kavya.d@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0112", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024013", "roll_number": "CS2113", "name": "Lakshman Prasad", "email": "lakshman.p@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0113", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024014", "roll_number": "CS2114", "name": "Meera Iyer", "email": "meera.iyer@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0114", "joining_date": "2022-08-15", "type": "low"},
    {"student_id": "STU2024015", "roll_number": "CS2115", "name": "Naveen Reddy", "email": "naveen.reddy@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0115", "joining_date": "2022-08-15", "type": "low"},

    # Medium Risk Students (Attendance 65-75% or borderline academic marks or several late submissions)
    {"student_id": "STU2024016", "roll_number": "CS2116", "name": "Omkar Jadhav", "email": "omkar.j@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0116", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024017", "roll_number": "CS2117", "name": "Pooja Hegde", "email": "pooja.h@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0117", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024018", "roll_number": "CS2118", "name": "Rohan Bhattacharya", "email": "rohan.b@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0118", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024019", "roll_number": "CS2119", "name": "Sneha Kulkarni", "email": "sneha.k@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0119", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024020", "roll_number": "CS2120", "name": "Tanmay Joshi", "email": "tanmay.j@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0120", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024021", "roll_number": "CS2121", "name": "Urvashi Sen", "email": "urvashi.s@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0121", "joining_date": "2022-08-15", "type": "medium"},
    {"student_id": "STU2024022", "roll_number": "CS2122", "name": "Varun Kapoor", "email": "varun.k@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0122", "joining_date": "2022-08-15", "type": "medium"},

    # High Risk Students (Low attendance < 65%, low internal marks < 45, multiple fails or frequent absences)
    {"student_id": "STU2024023", "roll_number": "CS2123", "name": "Wasim Khan", "email": "wasim.k@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0123", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024024", "roll_number": "CS2124", "name": "Yashwant Soni", "email": "yashwant.s@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0124", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024025", "roll_number": "CS2125", "name": "Zoya Akhtar", "email": "zoya.a@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0125", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024026", "roll_number": "CS2126", "name": "Karthik Raja", "email": "karthik.raja@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0126", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024027", "roll_number": "CS2127", "name": "Priya Nambiar", "email": "priya.n@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0127", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024028", "roll_number": "CS2128", "name": "Devendra Rao", "email": "devendra.r@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0128", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024029", "roll_number": "CS2129", "name": "Ananya Mukherjee", "email": "ananya.m@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0129", "joining_date": "2022-08-15", "type": "high"},
    {"student_id": "STU2024030", "roll_number": "CS2130", "name": "Bikram Choudhury", "email": "bikram.c@college.edu", "department": "Computer Science", "year": 3, "section": "A", "phone": "+1 555-0130", "joining_date": "2022-08-15", "type": "high"},
]


def seed_database(db: Session):
    # Ensure tables exist
    Base.metadata.create_all(bind=engine)

    # Check if already seeded
    if db.query(Student).count() > 0:
        print("Database already has data. Skipping initial seeding.")
        return

    print("Seeding database with realistic college academic and attendance data...")

    # 1. Seed Settings
    default_settings = [
        ("attendance_threshold", "75.0"),
        ("high_risk_attendance", "65.0"),
        ("high_risk_academic", "45.0"),
        ("med_risk_academic", "60.0"),
        ("theme", "light")
    ]
    for k, v in default_settings:
        db.add(SystemSetting(key=k, value=v))
    db.commit()

    # 2. Seed Subjects
    created_subjects = []
    for s_data in SUBJECTS_DATA:
        subj = Subject(**s_data)
        db.add(subj)
        created_subjects.append(subj)
    db.commit()
    for s in created_subjects:
        db.refresh(s)

    # 3. Seed Students
    created_students = []
    for stu_info in STUDENTS_DATA:
        stu_dict = {k: v for k, v in stu_info.items() if k != "type"}
        stu = Student(**stu_dict)
        db.add(stu)
        created_students.append((stu, stu_info["type"]))
    db.commit()

    # Refresh students
    student_records = []
    for stu, s_type in created_students:
        db.refresh(stu)
        student_records.append((stu, s_type))

    # 4. Generate Daily Attendance for the last 20 instructional days (excluding weekends)
    today = datetime.now().date()
    attendance_dates = []
    curr = today
    while len(attendance_dates) < 20:
        if curr.weekday() < 5:  # Mon-Fri
            attendance_dates.append(curr.strftime("%Y-%m-%d"))
        curr -= timedelta(days=1)
    attendance_dates.reverse()

    random.seed(42)

    for dt in attendance_dates:
        for subj in created_subjects:
            for stu, s_type in student_records:
                if s_type == "low":
                    # ~90-95% present
                    status = random.choices(["Present", "Late", "Absent"], weights=[92, 5, 3])[0]
                elif s_type == "medium":
                    # ~70% present
                    status = random.choices(["Present", "Late", "Absent"], weights=[70, 10, 20])[0]
                else:  # high risk
                    # ~50% present
                    status = random.choices(["Present", "Late", "Absent"], weights=[48, 12, 40])[0]

                att = Attendance(
                    student_id=stu.id,
                    subject_id=subj.id,
                    date=dt,
                    status=status
                )
                db.add(att)
    db.commit()

    # 5. Seed Academic Performance records for all subjects
    for stu, s_type in student_records:
        for subj in created_subjects:
            if s_type == "low":
                internal = round(random.uniform(75, 96), 1)
                assignment = round(random.uniform(80, 98), 1)
                quiz = round(random.uniform(78, 95), 1)
                gpa = round(random.uniform(7.8, 9.6), 2)
                study = round(random.uniform(12, 22), 1)
                late = random.choices([0, 1], weights=[85, 15])[0]
            elif s_type == "medium":
                internal = round(random.uniform(50, 68), 1)
                assignment = round(random.uniform(55, 72), 1)
                quiz = round(random.uniform(50, 70), 1)
                gpa = round(random.uniform(5.5, 7.2), 2)
                study = round(random.uniform(6, 12), 1)
                late = random.choices([1, 2, 3], weights=[40, 40, 20])[0]
            else:  # high risk
                internal = round(random.uniform(28, 46), 1)
                assignment = round(random.uniform(30, 50), 1)
                quiz = round(random.uniform(25, 48), 1)
                gpa = round(random.uniform(4.0, 5.8), 2)
                study = round(random.uniform(2, 6), 1)
                late = random.choices([2, 3, 4, 5], weights=[20, 35, 30, 15])[0]

            perf = AcademicPerformance(
                student_id=stu.id,
                subject_id=subj.id,
                internal_marks=internal,
                assignment_marks=assignment,
                quiz_marks=quiz,
                previous_gpa=gpa,
                study_hours=study,
                late_submissions=late,
                failed_subject_count=1 if internal < 40 else 0
            )
            db.add(perf)

    db.commit()
    print("Database seeding successfully completed!")


if __name__ == "__main__":
    db = SessionLocal()
    seed_database(db)
    db.close()
