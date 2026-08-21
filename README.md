# RollCall — Smart Attendance & Learning Analytics

> **RollCall** is a modern, college-level **Attendance Management and Learning Analytics System** designed for faculty, department heads, and college administration. It combines real-time smart attendance recording, multi-factor academic tracking, Scikit-learn predictive machine learning risk classification, automated faculty intervention recommendations, and a dedicated academic Assignment Question & Answer knowledge base.

---

## 🌟 Key Features

1. **Academic Dashboard**
   - Summary metric cards: Total Students, Today's Attendance, Average Attendance, At-Risk Students Count.
   - 30-Day continuous lecture attendance trajectory chart using Recharts.
   - Department and enrollment distribution donut visualization.
   - Live stream of recent attendance logs and top at-risk student triage cards.

2. **Student Directory & Profile Management**
   - Full CRUD: Enroll, view, edit, search, and delete students.
   - Multi-tier filtering by Department and Academic Year.
   - Comprehensive **Student Profile**: Basic demographic details, attendance statistics, subject-wise attendance breakdown, continuous assessment marks trajectory chart, risk tier badges, and tailored faculty intervention advisory.

3. **Smart Attendance Recording**
   - Quick date and course/subject selector.
   - Instant attendance marking: **Present**, **Absent**, and **Late**.
   - Bulk actions: **Mark All Present**, **Reset Sheet**, and **Save Attendance**.
   - Guaranteed **duplicate prevention** for the same student, subject, and date.
   - Real-time attendance rate calculation with automatic highlighting for students below 75%.

4. **Subject & Course Management**
   - Full CRUD for college course curriculum: Subject Code, Subject Name, Faculty In-Charge, Department, Year, and Section.

5. **Learning Analytics & Feature Engineering**
   - Standardized **Academic Performance Score** calculation:
     $$\text{Academic Score} = 40\% \text{ Internal} + 20\% \text{ Attendance} + 20\% \text{ Assignment} + 20\% (\text{Previous GPA} \times 10)$$
   - Analyzed indicators: Attendance %, Average Internal Marks, Assignment Completion Rate, Quiz Average, Previous GPA, Recent Marks Trend, Late Submission Rate, and Failed Subject Count.
   - **Scikit-Learn Machine Learning Feature Importances** (Random Forest Classifier).
   - Cohort score distribution brackets and interactive correlation scatter chart (Attendance % vs. Academic Performance Score).

6. **At-Risk Student Intervention System**
   - Automated classification into **HIGH RISK**, **MEDIUM RISK**, and **LOW RISK**.
   - Transparent rule-based fallback ensuring 100% deterministic student support.
   - Dynamic recommendation engine generating actionable faculty mentoring advisories (e.g. remedial classes, attendance counselling, assignment scheduling).
   - Filtering and triage by risk severity.

7. **Institutional Reports & CSV Export**
   - **Subject Attendance Report**: Filter by date range and subject, view present/absent/late totals and percentages.
   - **Student Academic Performance Report**: Holistic audit matrix with one-click **CSV download** for college administration and print-ready layout.

8. **Assignment Q&A Knowledge Tab**
   - Prominently showcases the academic Learning Analytics question and its detailed, structured model answer.

9. **System Settings & Thresholds**
   - Configurable mandatory attendance threshold (default: 75%).
   - Configurable high-risk and medium-risk cutoff thresholds.
   - One-click **Demonstration Re-seed** button to restore sample college data anytime.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS with modern UI typography (Outfit & Plus Jakarta Sans)
- **Routing:** React Router v6
- **Icons:** Lucide React
- **Data Visualization:** Recharts

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Server:** Uvicorn (ASGI)
- **ORM:** SQLAlchemy 2.0
- **Validation:** Pydantic v2 & email-validator

### Database
- **Engine:** SQLite (File-based relational database)

### Data Science & Analytics
- **Machine Learning:** Scikit-learn (Random Forest Classifier)
- **Data Processing:** Pandas & NumPy

---

## 📁 Project Structure

```text
RollCall/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app initialization, CORS, lifespans & routers
│   │   ├── database.py          # SQLAlchemy SQLite connection and SessionLocal
│   │   ├── models.py            # Student, Subject, Attendance, AcademicPerformance, SystemSetting
│   │   ├── schemas.py           # Pydantic request/response validation schemas
│   │   ├── crud.py              # Database query operations and mutation logic
│   │   ├── analytics.py         # Feature computation, ML classifier & recommendation engine
│   │   ├── seed.py              # Realistic college cohort sample data generator
│   │   └── routes/
│   │       ├── students.py      # Student CRUD & profile endpoints
│   │       ├── subjects.py      # Subject CRUD endpoints
│   │       ├── attendance.py    # Attendance marking, batch persist & statistics
│   │       ├── dashboard.py     # Dashboard summary metrics and trends
│   │       ├── analytics.py     # Machine learning weights and distributions
│   │       ├── at_risk.py       # Risk triage and faculty recommendations
│   │       ├── reports.py       # Attendance & Performance reports + CSV exports
│   │       └── settings.py      # Threshold configuration and re-seeding
│   ├── requirements.txt         # Python package dependencies
│   └── rollcall.db              # SQLite runtime database
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Sidebar, Navbar, StatCard, RiskBadge, Modal
│   │   ├── pages/               # Dashboard, Students, Profile, Attendance, Subjects, Analytics, At-Risk, Reports, Assignment Q&A, Settings
│   │   ├── services/            # Axios API client
│   │   ├── types/               # TypeScript interfaces
│   │   ├── App.tsx              # Application root and route layout
│   │   ├── main.tsx             # React entrypoint
│   │   └── index.css            # Custom CSS & Tailwind styles
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

---

## 🗄️ Database Design

```mermaid
erDiagram
    STUDENT ||--o{ ATTENDANCE : has
    STUDENT ||--o{ ACADEMIC_PERFORMANCE : earns
    SUBJECT ||--o{ ATTENDANCE : logs
    SUBJECT ||--o{ ACADEMIC_PERFORMANCE : contains

    STUDENT {
        int id PK
        string student_id UK
        string roll_number UK
        string name
        string email UK
        string department
        int year
        string section
        string phone
        string joining_date
    }

    SUBJECT {
        int id PK
        string subject_code UK
        string subject_name
        string faculty
        string department
        int year
        string section
    }

    ATTENDANCE {
        int id PK
        int student_id FK
        int subject_id FK
        string date
        string status
    }

    ACADEMIC_PERFORMANCE {
        int id PK
        int student_id FK
        int subject_id FK
        float internal_marks
        float assignment_marks
        float quiz_marks
        float previous_gpa
        float study_hours
        int late_submissions
        int failed_subject_count
    }

    SYSTEM_SETTING {
        int id PK
        string key UK
        string value
    }
```

---

## 🔌 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Returns summary KPI counts, 30-day attendance trend, dept distribution, and at-risk preview |
| `GET` | `/api/students` | List students with search, department, and year filters |
| `POST` | `/api/students` | Enroll a new student |
| `GET` | `/api/students/{id}` | Retrieve comprehensive student profile, subject breakdown, and trajectory |
| `PUT` | `/api/students/{id}` | Update student details |
| `DELETE` | `/api/students/{id}` | Remove a student |
| `GET` | `/api/subjects` | List course subjects |
| `POST` | `/api/subjects` | Create a new subject |
| `PUT` | `/api/subjects/{id}` | Update a subject |
| `DELETE` | `/api/subjects/{id}` | Delete a subject |
| `GET` | `/api/attendance` | Retrieve attendance records |
| `POST` | `/api/attendance/batch` | Persist batch attendance with duplicate prevention |
| `GET` | `/api/attendance/stats` | Daily and subject-level statistics with below-threshold alerts |
| `GET` | `/api/analytics` | Learning analytics overview, feature importances, and score distributions |
| `GET` | `/api/at-risk` | At-risk students list with reason breakdown and actionable recommendations |
| `GET` | `/api/reports/attendance` | Aggregate attendance report |
| `GET` | `/api/reports/students` | Holistic student performance audit report |
| `GET` | `/api/reports/export/attendance-csv` | Download attendance report CSV |
| `GET` | `/api/reports/export/performance-csv` | Download performance report CSV |
| `GET` | `/api/settings` | Retrieve institutional thresholds and app preferences |
| `POST` | `/api/settings` | Update thresholds |
| `POST` | `/api/settings/reseed` | Re-populate database with default sample college cohort |

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v18+) & **npm**
- **Python** (v3.10+)

### 1. Backend Setup

```bash
cd backend
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\activate

# Linux / macOS / GitHub Codespaces:
# source venv/bin/activate

pip install -r requirements.txt

# Start the FastAPI server (auto-creates & seeds database on first run)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`. Interactive Swagger API documentation is available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install

# Start the Vite development server
npm run dev -- --host 0.0.0.0
```

The frontend will be available at `http://localhost:5173`.

---

## ☁️ GitHub Codespaces Compatibility

RollCall is designed to run in **GitHub Codespaces**.

1. Open the repository in Codespaces.
2. In the first terminal:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
3. In a second terminal:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host 0.0.0.0
   ```
4. Codespaces will automatically forward port `5173` (Frontend) and port `8000` (Backend API).

---

## 📊 Analytics Methodology & Risk Classification

### Academic Performance Score Calculation
$$\text{Academic Score} = (0.40 \times \text{Internal Marks}) + (0.20 \times \text{Attendance \%}) + (0.20 \times \text{Assignment Completion}) + (0.20 \times [\text{Previous GPA} \times 10])$$

### Classification Tiers
- **HIGH RISK:** Attendance $< 65\%$ **OR** Academic Score $< 45$ **OR** Failed Subjects $\ge 2$.
- **MEDIUM RISK:** Attendance $65\%\text{--}75\%$ **OR** Academic Score $45\text{--}60$ **OR** Late Submissions $\ge 2$.
- **LOW RISK:** Attendance $> 75\%$ **AND** Academic Score $> 60$.

### Actionable Recommendation Engine
- **Low Attendance:** *"Recommend attendance counselling, parent-teacher notification, and regular monitoring."*
- **Low Academic Performance:** *"Recommend remedial classes, peer tutoring, and faculty mentoring."*
- **Low Assignment Completion / Late Submissions:** *"Recommend assignment tracking and weekly follow-up."*
- **Multiple Risk Factors:** *"Recommend immediate academic intervention involving faculty mentor, remedial classes, and department coordinator."*

---

## 💡 Future Enhancements
- Automated Email & SMS alerts for parents when student attendance drops below 75%.
- Student portal login with self-service attendance tracking and assignment submission portal.
- Biometric & RFID attendance device integration.
- Deep Learning LSTM models for multi-semester grade trajectory forecasting.

---

## 📄 License
MIT License. Created for the RollCall Academic Attendance & Learning Analytics System.
