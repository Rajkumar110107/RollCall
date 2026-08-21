export interface Student {
  id: number;
  student_id: string;
  roll_number: string;
  name: string;
  email: string;
  department: string;
  year: number;
  section: string;
  phone?: string;
  joining_date?: string;
}

export interface StudentFormData {
  student_id: string;
  roll_number: string;
  name: string;
  email: string;
  department: string;
  year: number;
  section: string;
  phone?: string;
  joining_date?: string;
}

export interface Subject {
  id: number;
  subject_code: string;
  subject_name: string;
  faculty: string;
  department: string;
  year: number;
  section: string;
}

export interface SubjectFormData {
  subject_code: string;
  subject_name: string;
  faculty: string;
  department: string;
  year: number;
  section: string;
}

export interface AttendanceRecord {
  id: number;
  student_id: number;
  subject_id: number;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface DashboardSummaryData {
  total_students: number;
  total_subjects: number;
  today_attendance_percentage: number;
  average_attendance_percentage: number;
  at_risk_students_count: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  attendance_trend: Array<{
    date: string;
    percentage: number;
    present_count: number;
    total_count: number;
  }>;
  department_distribution: Array<{
    department: string;
    count: number;
    percentage: number;
  }>;
  recent_activity: Array<{
    id: number;
    student_name: string;
    roll_number: string;
    subject_code: string;
    subject_name: string;
    date: string;
    status: 'Present' | 'Absent' | 'Late';
  }>;
  top_at_risk: Array<{
    id: number;
    name: string;
    roll_number: string;
    department: string;
    attendance: number;
    average_marks: number;
    academic_score: number;
    risk_level: string;
    main_reason: string;
  }>;
}

export interface StudentProfileData {
  student: Student;
  overall_attendance_percentage: number;
  total_classes: number;
  present_classes: number;
  absent_classes: number;
  late_classes: number;
  subject_attendance: Array<{
    subject_id: number;
    subject_code: string;
    subject_name: string;
    faculty: string;
    total_classes: number;
    present_classes: number;
    absent_classes: number;
    late_classes: number;
    attendance_percentage: number;
    internal_marks: number;
    assignment_marks: number;
    quiz_marks: number;
  }>;
  academic_summary: {
    internal_average: number;
    assignment_completion: number;
    quiz_average: number;
    previous_gpa: number;
    study_hours: number;
    late_submissions: number;
    failed_subjects: number;
  };
  performance_trend: Array<{
    assessment: string;
    score: number;
  }>;
  academic_performance_score: number;
  risk_level: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK';
  recommendations: string[];
  risk_reasons: string[];
}

export interface AtRiskStudentItem {
  id: number;
  student_id: string;
  roll_number: string;
  name: string;
  department: string;
  year: number;
  section: string;
  attendance_percentage: number;
  academic_performance_score: number;
  internal_avg: number;
  assignment_avg: number;
  quiz_avg: number;
  previous_gpa: number;
  late_submissions: number;
  failed_subject_count: number;
  risk_level: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK';
  main_reasons: string[];
  recommended_action: string;
}

export interface AnalyticsData {
  risk_distribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  score_distribution: Array<{
    range: string;
    count: number;
    label: string;
  }>;
  feature_importance: Array<{
    feature: string;
    importance: number;
  }>;
  scatter_data: Array<{
    id: number;
    name: string;
    roll_number: string;
    attendance: number;
    academic_score: number;
    internal_marks: number;
    risk_level: string;
  }>;
  summary_metrics: {
    avg_academic_score: number;
    avg_attendance: number;
    avg_internal: number;
    avg_assignment: number;
    avg_quiz: number;
    avg_gpa: number;
    total_evaluated: number;
  };
  features_table: any[];
}
