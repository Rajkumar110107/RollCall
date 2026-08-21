import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  GraduationCap, 
  CalendarCheck, 
  BookOpen, 
  Award, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle2,
  Mail,
  Phone,
  FileText,
  Sparkles
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { api } from '../services/api';
import { StudentProfileData } from '../types';
import { RiskBadge } from '../components/RiskBadge';

export const StudentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        const data = await api.getStudentProfile(Number(id));
        setProfile(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || 'Failed to load student profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6 p-4 sm:p-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
        <div className="h-44 rounded-2xl bg-slate-100 border border-slate-200"></div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="h-64 rounded-2xl bg-slate-100 border border-slate-200"></div>
          <div className="h-64 rounded-2xl bg-slate-100 md:col-span-2 border border-slate-200"></div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center m-6">
        <AlertTriangle className="mx-auto h-12 w-12 text-rose-500" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Student Profile Not Found</h3>
        <p className="mt-1 text-sm text-slate-600">{error || 'Requested student does not exist.'}</p>
        <Link
          to="/students"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Students Directory
        </Link>
      </div>
    );
  }

  const { student, academic_summary } = profile;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Back navigation */}
      <Link
        to="/students"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Student Directory
      </Link>

      {/* Main Header / Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white font-extrabold text-2xl shadow-md shadow-indigo-100">
              {student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-900 font-heading">{student.name}</h1>
                <RiskBadge level={profile.risk_level} size="md" />
              </div>
              <p className="text-xs font-mono font-medium text-slate-500 mt-1">
                Roll No: <span className="font-bold text-slate-800">{student.roll_number}</span> &bull; ID: <span className="font-bold text-slate-800">{student.student_id}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <GraduationCap size={15} className="text-indigo-600" />
                  {student.department} &bull; Year {student.year} (Sec {student.section})
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail size={14} className="text-slate-400" />
                  {student.email}
                </span>
                {student.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} className="text-slate-400" />
                    {student.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Academic Performance Score Highlight */}
          <div className="flex flex-col items-start md:items-end justify-center rounded-2xl bg-slate-50 p-4 border border-slate-100 min-w-44">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Academic Performance Score
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-3xl font-black text-indigo-600 font-heading">
                {profile.academic_performance_score}
              </span>
              <span className="text-xs text-slate-400 font-bold">/ 100</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">40% Internal + 20% Att + 20% Asgn + 20% GPA</p>
          </div>
        </div>
      </div>

      {/* Actionable Intervention & Recommendations Banner */}
      <div className={`rounded-2xl border p-5 shadow-xs transition-all ${
        profile.risk_level === 'HIGH RISK' 
          ? 'border-rose-200 bg-rose-50/70 text-rose-900'
          : profile.risk_level === 'MEDIUM RISK'
          ? 'border-amber-200 bg-amber-50/70 text-amber-900'
          : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
      }`}>
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            profile.risk_level === 'HIGH RISK' ? 'bg-rose-600 text-white' :
            profile.risk_level === 'MEDIUM RISK' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
          }`}>
            <Sparkles size={20} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold font-heading">
              Faculty Advisory & Intervention Recommendations
            </h3>
            {profile.recommendations.map((rec, idx) => (
              <p key={idx} className="text-xs font-medium leading-relaxed">
                &bull; {rec}
              </p>
            ))}
            {profile.risk_reasons.length > 0 && (
              <div className="mt-2 pt-2 border-t border-current/10 flex flex-wrap gap-2 text-[11px]">
                <span className="font-bold">Detected Indicators:</span>
                {profile.risk_reasons.map((r, i) => (
                  <span key={i} className="rounded-md bg-white/60 px-2 py-0.5 font-semibold">
                    {r}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Academic Summary Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Overall Attendance</p>
          <p className={`text-2xl font-extrabold mt-1 font-heading ${
            profile.overall_attendance_percentage < 75 ? 'text-rose-600' : 'text-slate-900'
          }`}>
            {profile.overall_attendance_percentage}%
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {profile.present_classes}P &bull; {profile.absent_classes}A &bull; {profile.late_classes}L
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Internal Marks Avg</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
            {academic_summary.internal_average}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">out of 100</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Assignment Comp.</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
            {academic_summary.assignment_completion}%
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">submission score</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Quiz Average</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
            {academic_summary.quiz_average}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">out of 100</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Previous GPA</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
            {academic_summary.previous_gpa}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">out of 10.0</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Late Submissions</p>
          <p className={`text-2xl font-extrabold mt-1 font-heading ${
            academic_summary.late_submissions > 2 ? 'text-amber-600' : 'text-slate-900'
          }`}>
            {academic_summary.late_submissions}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">tasks submitted late</p>
        </div>
      </div>

      {/* Performance Trend Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Continuous Assessment Performance Trajectory
          </h2>
          <p className="text-xs text-slate-500">
            Timeline of marks progression across Quizzes, Assignments, and Internal Examinations
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={profile.performance_trend}
              margin={{ top: 10, right: 20, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="assessment" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                        <p className="text-xs font-bold text-slate-700">{label}</p>
                        <p className="text-sm font-extrabold text-indigo-600 mt-1">
                          Score: {payload[0].value}/100
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={{ r: 5, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject-Wise Attendance & Marks Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Subject-Wise Attendance & Performance Breakdown
          </h2>
          <p className="text-xs text-slate-500">Curriculum metrics per registered course</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Faculty In-Charge</th>
                <th className="py-3 px-4 text-center">Attendance %</th>
                <th className="py-3 px-4 text-center">Classes (P/A/L)</th>
                <th className="py-3 px-4 text-center">Internal (100)</th>
                <th className="py-3 px-4 text-center">Assignment (100)</th>
                <th className="py-3 px-4 text-center">Quiz (100)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.subject_attendance.map((subj) => (
                <tr key={subj.subject_id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{subj.subject_name}</p>
                    <p className="text-[11px] font-mono text-slate-500">{subj.subject_code}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{subj.faculty}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-xs ${
                      subj.attendance_percentage < 75 
                        ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {subj.attendance_percentage}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-600 font-medium">
                    {subj.present_classes} / {subj.absent_classes} / {subj.late_classes}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                    {subj.internal_marks}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                    {subj.assignment_marks}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                    {subj.quiz_marks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
