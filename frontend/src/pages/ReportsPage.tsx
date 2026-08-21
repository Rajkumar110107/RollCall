import React, { useEffect, useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Calendar, 
  Filter, 
  BookOpen, 
  Printer, 
  CheckCircle2, 
  Users 
} from 'lucide-react';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

export const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'performance'>('attendance');
  
  // Attendance Report State
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loadingAtt, setLoadingAtt] = useState(false);

  // Performance Report State
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [loadingPerf, setLoadingPerf] = useState(false);

  const fetchAttendanceReport = async () => {
    try {
      setLoadingAtt(true);
      const res = await api.getAttendanceReport();
      setAttendanceData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAtt(false);
    }
  };

  const fetchPerformanceReport = async () => {
    try {
      setLoadingPerf(true);
      const res = await api.getStudentPerformanceReport();
      setPerformanceData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPerf(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchAttendanceReport();
    } else {
      fetchPerformanceReport();
    }
  }, [activeTab]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Institutional Reports & Data Export
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate and export institutional records, attendance logs, and academic performance audit reports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Printer size={15} />
            Print Report
          </button>
          {activeTab === 'attendance' ? (
            <a
              href={api.getAttendanceCsvUrl()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition-all"
            >
              <Download size={15} />
              Export Attendance (CSV)
            </a>
          ) : (
            <a
              href={api.getPerformanceCsvUrl()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition-all"
            >
              <Download size={15} />
              Export Performance (CSV)
            </a>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'attendance'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calendar size={16} />
          Subject Attendance Report ({attendanceData.length} sessions)
        </button>
        <button
          onClick={() => setActiveTab('performance')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'performance'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users size={16} />
          Student Academic Performance Report ({performanceData.length} students)
        </button>
      </div>

      {/* Tab 1: Attendance Report */}
      {activeTab === 'attendance' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4 text-center">Present</th>
                  <th className="py-3 px-4 text-center">Absent</th>
                  <th className="py-3 px-4 text-center">Late</th>
                  <th className="py-3 px-4 text-center">Total Students</th>
                  <th className="py-3 px-4 text-right">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendanceData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-800">{row.date}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{row.subject_name}</p>
                      <p className="text-[11px] font-mono text-slate-400">{row.subject_code}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.department} &bull; Yr {row.year} Sec {row.section}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-700">{row.present}</td>
                    <td className="py-3 px-4 text-center font-bold text-rose-700">{row.absent}</td>
                    <td className="py-3 px-4 text-center font-bold text-amber-700">{row.late}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">{row.total}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-xs ${
                        row.attendance_percentage < 75 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {row.attendance_percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Student Academic Performance Report */}
      {activeTab === 'performance' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Department & Class</th>
                  <th className="py-3 px-4 text-center">Attendance %</th>
                  <th className="py-3 px-4 text-center">Internal Marks</th>
                  <th className="py-3 px-4 text-center">Assignment Score</th>
                  <th className="py-3 px-4 text-center">Prev GPA</th>
                  <th className="py-3 px-4 text-center">Composite Score</th>
                  <th className="py-3 px-4 text-right">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {performanceData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{row.roll_number}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{row.student_name}</p>
                      <p className="text-[11px] text-slate-400">{row.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.department} &bull; Yr {row.year} ({row.section})
                    </td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={row.attendance_percentage < 75 ? 'text-rose-600' : 'text-slate-800'}>
                        {row.attendance_percentage}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">{row.internal_marks}/100</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">{row.assignment_score}%</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">{row.previous_gpa}</td>
                    <td className="py-3 px-4 text-center font-black text-indigo-700">
                      {row.academic_score}/100
                    </td>
                    <td className="py-3 px-4 text-right">
                      <RiskBadge level={row.risk_level} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
