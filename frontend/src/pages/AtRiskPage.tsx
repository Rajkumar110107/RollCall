import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  AlertTriangle, 
  Filter, 
  ArrowUpDown, 
  CheckCircle2, 
  Sparkles, 
  Eye, 
  HelpCircle, 
  ArrowRight,
  ShieldAlert,
  Download
} from 'lucide-react';
import { api } from '../services/api';
import { AtRiskStudentItem } from '../types';
import { RiskBadge } from '../components/RiskBadge';

export const AtRiskPage: React.FC = () => {
  const [students, setStudents] = useState<AtRiskStudentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('risk');
  const [department, setDepartment] = useState('All');

  const fetchAtRisk = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getAtRiskStudents(riskFilter, department, sortBy);
      setStudents(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch at-risk students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAtRisk();
  }, [riskFilter, sortBy, department]);

  const highRiskCount = students.filter(s => s.risk_level === 'HIGH RISK').length;
  const medRiskCount = students.filter(s => s.risk_level === 'MEDIUM RISK').length;
  const lowRiskCount = students.filter(s => s.risk_level === 'LOW RISK').length;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              At-Risk Academic Intervention
            </h1>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-100">
              Faculty Action Center
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Automated multi-factor risk categorization & targeted faculty mentoring advisories.
          </p>
        </div>
        <a
          href={api.getPerformanceCsvUrl()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-all"
        >
          <Download size={15} />
          Export Intervention List (CSV)
        </a>
      </div>

      {/* Risk Level Triage Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          onClick={() => setRiskFilter('HIGH RISK')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
            riskFilter === 'HIGH RISK'
              ? 'border-rose-300 bg-rose-50/80 ring-2 ring-rose-200 shadow-xs'
              : 'border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/30'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500"></span>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-700">High Risk Cohort</p>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mt-1 font-heading">{highRiskCount} Students</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Critical attendance or marks &lt;45</p>
          </div>
          <ShieldAlert className="text-rose-500" size={28} />
        </button>

        <button
          onClick={() => setRiskFilter('MEDIUM RISK')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
            riskFilter === 'MEDIUM RISK'
              ? 'border-amber-300 bg-amber-50/80 ring-2 ring-amber-200 shadow-xs'
              : 'border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50/30'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500"></span>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Medium Risk Cohort</p>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mt-1 font-heading">{medRiskCount} Students</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Borderline attendance (65–75%)</p>
          </div>
          <AlertTriangle className="text-amber-500" size={28} />
        </button>

        <button
          onClick={() => setRiskFilter('LOW RISK')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
            riskFilter === 'LOW RISK'
              ? 'border-emerald-300 bg-emerald-50/80 ring-2 ring-emerald-200 shadow-xs'
              : 'border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/30'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Low Risk Cohort</p>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mt-1 font-heading">{lowRiskCount} Students</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Good standing & attendance &gt;75%</p>
          </div>
          <CheckCircle2 className="text-emerald-500" size={28} />
        </button>
      </div>

      {/* Control Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Filter Level:</span>
          {['ALL', 'HIGH RISK', 'MEDIUM RISK', 'LOW RISK'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setRiskFilter(lvl)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                riskFilter === lvl
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl === 'ALL' ? 'All Tiers' : lvl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <ArrowUpDown size={14} className="text-slate-400" />
            <span className="text-xs font-bold text-slate-500">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 py-1.5 px-3 text-xs text-slate-700 focus:outline-hidden"
            >
              <option value="risk">Risk Severity Priority</option>
              <option value="attendance">Lowest Attendance First</option>
              <option value="score">Lowest Academic Score First</option>
              <option value="roll">Roll Number</option>
            </select>
          </div>
        </div>
      </div>

      {/* Intervention List Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Running risk classification...</div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h3 className="mt-2 text-sm font-bold text-slate-800">No students matching filter</h3>
            <p className="text-xs text-slate-500 mt-1">All students in this filter are in good standing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4 font-mono">Roll No</th>
                  <th className="py-3 px-4 text-center">Attendance %</th>
                  <th className="py-3 px-4 text-center">Academic Score</th>
                  <th className="py-3 px-4 text-center">Risk Level</th>
                  <th className="py-3 px-4">Primary Risk Factors</th>
                  <th className="py-3 px-4">Actionable Faculty Recommendation</th>
                  <th className="py-3 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/students/${stu.id}`}
                        className="font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {stu.name}
                      </Link>
                      <p className="text-[11px] text-slate-500">{stu.department} &bull; Sec {stu.section}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{stu.roll_number}</td>
                    <td className="py-3.5 px-4 text-center font-bold">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md ${
                        stu.attendance_percentage < 65 ? 'bg-rose-100 text-rose-800' :
                        stu.attendance_percentage < 75 ? 'bg-amber-100 text-amber-800' : 'text-slate-700'
                      }`}>
                        {stu.attendance_percentage}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-extrabold text-slate-900">
                      {stu.academic_performance_score} <span className="text-[10px] text-slate-400 font-normal">/100</span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <RiskBadge level={stu.risk_level} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="space-y-1">
                        {stu.main_reasons.map((r, i) => (
                          <p key={i} className="text-[11px] text-slate-700 leading-tight">
                            &bull; {r}
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="rounded-lg bg-slate-50 p-2 border border-slate-100 text-[11px] font-medium text-slate-800 leading-relaxed">
                        {stu.recommended_action}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/students/${stu.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors"
                      >
                        <Eye size={13} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
