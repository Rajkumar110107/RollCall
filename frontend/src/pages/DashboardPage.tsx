import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  CalendarCheck, 
  TrendingUp, 
  AlertTriangle, 
  ArrowRight, 
  Clock, 
  ShieldAlert, 
  Sparkles,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { api } from '../services/api';
import { DashboardSummaryData } from '../types';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';

const COLORS = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b'];

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getDashboard();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse p-4 sm:p-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-100 border border-slate-200"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 rounded-2xl bg-slate-100 lg:col-span-2 border border-slate-200"></div>
          <div className="h-80 rounded-2xl bg-slate-100 border border-slate-200"></div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center m-6">
        <AlertTriangle className="mx-auto h-12 w-12 text-rose-500" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Unable to load dashboard</h3>
        <p className="mt-1 text-sm text-slate-600">{error || 'Server unreachable'}</p>
        <button
          onClick={fetchDashboard}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            RollCall Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time attendance metrics & predictive academic risk indicators.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            <RefreshCw size={14} />
            Refresh Data
          </button>
          <Link
            to="/at-risk"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition-all"
          >
            <ShieldAlert size={15} />
            View At-Risk Students
          </Link>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={data.total_students}
          subtitle={`Across ${data.total_subjects} core subjects`}
          icon={Users}
          colorScheme="indigo"
        />
        <StatCard
          title="Today's Attendance"
          value={`${data.today_attendance_percentage}%`}
          subtitle="Recorded for latest instructional day"
          icon={CalendarCheck}
          colorScheme={data.today_attendance_percentage >= 75 ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Average Attendance"
          value={`${data.average_attendance_percentage}%`}
          subtitle="Cohort average across semester"
          icon={TrendingUp}
          colorScheme="blue"
        />
        <StatCard
          title="At-Risk Students"
          value={data.at_risk_students_count}
          subtitle={`${data.high_risk_count} High Risk • ${data.medium_risk_count} Medium Risk`}
          icon={AlertTriangle}
          colorScheme={data.at_risk_students_count > 0 ? 'rose' : 'emerald'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Attendance Trend Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                30-Day Attendance Trend
              </h2>
              <p className="text-xs text-slate-500">
                Daily present & late attendance percentage across college lectures
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              Last 20 Recorded Sessions
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.attendance_trend}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => {
                    const parts = val.split('-');
                    return `${parts[1]}/${parts[2]}`;
                  }}
                />
                <YAxis 
                  domain={[0, 100]} 
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  unit="%"
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                          <p className="text-xs font-bold text-slate-700">{label}</p>
                          <p className="text-sm font-extrabold text-indigo-600 mt-1">
                            {payload[0].value}% Attendance
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {payload[0].payload.present_count} of {payload[0].payload.total_count} marked present
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#attendanceGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department / Class Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Department Distribution
            </h2>
            <p className="text-xs text-slate-500">Student enrollment breakdown</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.department_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="department"
                >
                  {data.department_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {data.department_distribution.map((dept, idx) => (
              <div key={dept.department} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="font-medium text-slate-700">{dept.department}</span>
                </div>
                <span className="font-bold text-slate-900">
                  {dept.count} <span className="text-slate-400 font-normal">({dept.percentage}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Section: At-Risk Preview & Recent Attendance Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* At-Risk Preview (2 Cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Students Requiring Attention
                </h2>
                <p className="text-xs text-slate-500">Top high/medium risk profiles calculated from academic & attendance data</p>
              </div>
            </div>
            <Link
              to="/at-risk"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              View all ({data.at_risk_students_count})
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Roll No</th>
                  <th className="py-2.5 px-3 text-center">Attendance</th>
                  <th className="py-2.5 px-3 text-center">Avg Marks</th>
                  <th className="py-2.5 px-3">Primary Factor</th>
                  <th className="py-2.5 px-3 text-right">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.top_at_risk.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <Link
                        to={`/students/${stu.id}`}
                        className="font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {stu.name}
                      </Link>
                      <p className="text-[11px] text-slate-500">{stu.department}</p>
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-slate-600">{stu.roll_number}</td>
                    <td className="py-3 px-3 text-center font-bold">
                      <span className={stu.attendance < 75 ? 'text-rose-600' : 'text-slate-700'}>
                        {stu.attendance}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-700">
                      {stu.average_marks}/100
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                      {stu.main_reason}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <RiskBadge level={stu.risk_level} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Attendance Activity Stream */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <Clock size={18} />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Recent Attendance Logs
              </h2>
            </div>
            <Link to="/attendance" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
              Manage
            </Link>
          </div>

          <div className="space-y-3">
            {data.recent_activity.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-slate-50/80 p-3 border border-slate-100"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.student_name}</p>
                  <p className="text-[11px] text-slate-500">
                    {item.subject_code} &bull; {item.date}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    item.status === 'Present'
                      ? 'bg-emerald-100 text-emerald-700'
                      : item.status === 'Late'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
