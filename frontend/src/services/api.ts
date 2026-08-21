import axios from 'axios';
import { 
  Student, 
  StudentFormData, 
  Subject, 
  SubjectFormData, 
  DashboardSummaryData, 
  StudentProfileData, 
  AtRiskStudentItem,
  AnalyticsData
} from '../types';

// In Codespaces or local development, allow VITE_API_BASE_URL or fallback to http://localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Dashboard
  getDashboard: async (): Promise<DashboardSummaryData> => {
    const res = await client.get('/api/dashboard');
    return res.data;
  },

  // Students
  getStudents: async (search?: string, department?: string, year?: number): Promise<Student[]> => {
    const params: any = {};
    if (search) params.search = search;
    if (department && department !== 'All') params.department = department;
    if (year && year > 0) params.year = year;
    const res = await client.get('/api/students', { params });
    return res.data;
  },

  getStudentProfile: async (studentId: number): Promise<StudentProfileData> => {
    const res = await client.get(`/api/students/${studentId}`);
    return res.data;
  },

  createStudent: async (student: StudentFormData): Promise<Student> => {
    const res = await client.post('/api/students', student);
    return res.data;
  },

  updateStudent: async (studentId: number, student: Partial<StudentFormData>): Promise<Student> => {
    const res = await client.put(`/api/students/${studentId}`, student);
    return res.data;
  },

  deleteStudent: async (studentId: number): Promise<{ message: string }> => {
    const res = await client.delete(`/api/students/${studentId}`);
    return res.data;
  },

  // Subjects
  getSubjects: async (department?: string, year?: number): Promise<Subject[]> => {
    const params: any = {};
    if (department && department !== 'All') params.department = department;
    if (year && year > 0) params.year = year;
    const res = await client.get('/api/subjects', { params });
    return res.data;
  },

  createSubject: async (subject: SubjectFormData): Promise<Subject> => {
    const res = await client.post('/api/subjects', subject);
    return res.data;
  },

  updateSubject: async (subjectId: number, subject: Partial<SubjectFormData>): Promise<Subject> => {
    const res = await client.put(`/api/subjects/${subjectId}`, subject);
    return res.data;
  },

  deleteSubject: async (subjectId: number): Promise<{ message: string }> => {
    const res = await client.delete(`/api/subjects/${subjectId}`);
    return res.data;
  },

  // Attendance
  getAttendance: async (subjectId?: number, date?: string, studentId?: number) => {
    const params: any = {};
    if (subjectId) params.subject_id = subjectId;
    if (date) params.date = date;
    if (studentId) params.student_id = studentId;
    const res = await client.get('/api/attendance', { params });
    return res.data;
  },

  saveBatchAttendance: async (subjectId: number, date: string, records: Array<{ student_id: number; status: string }>) => {
    const res = await client.post('/api/attendance/batch', {
      subject_id: subjectId,
      date,
      records
    });
    return res.data;
  },

  getAttendanceStats: async (subjectId?: number) => {
    const params: any = {};
    if (subjectId) params.subject_id = subjectId;
    const res = await client.get('/api/attendance/stats', { params });
    return res.data;
  },

  // Analytics
  getAnalytics: async (): Promise<AnalyticsData> => {
    const res = await client.get('/api/analytics');
    return res.data;
  },

  // At Risk
  getAtRiskStudents: async (riskLevel?: string, department?: string, sortBy?: string): Promise<AtRiskStudentItem[]> => {
    const params: any = {};
    if (riskLevel) params.risk_level = riskLevel;
    if (department && department !== 'All') params.department = department;
    if (sortBy) params.sort_by = sortBy;
    const res = await client.get('/api/at-risk', { params });
    return res.data;
  },

  // Reports
  getAttendanceReport: async (dateFrom?: string, dateTo?: string, subjectId?: number) => {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    if (subjectId) params.subject_id = subjectId;
    const res = await client.get('/api/reports/attendance', { params });
    return res.data;
  },

  getStudentPerformanceReport: async (department?: string, year?: number, riskLevel?: string) => {
    const params: any = {};
    if (department && department !== 'All') params.department = department;
    if (year && year > 0) params.year = year;
    if (riskLevel && riskLevel !== 'All') params.risk_level = riskLevel;
    const res = await client.get('/api/reports/students', { params });
    return res.data;
  },

  getAttendanceCsvUrl: () => `${API_BASE_URL}/api/reports/export/attendance-csv`,
  getPerformanceCsvUrl: () => `${API_BASE_URL}/api/reports/export/performance-csv`,

  // Settings
  getSettings: async (): Promise<Record<string, string>> => {
    const res = await client.get('/api/settings');
    return res.data;
  },

  updateSettings: async (settings: Record<string, string>): Promise<Record<string, string>> => {
    const res = await client.post('/api/settings', { settings });
    return res.data;
  },

  reseedDatabase: async (): Promise<{ message: string }> => {
    const res = await client.post('/api/settings/reseed');
    return res.data;
  }
};
