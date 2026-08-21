import React, { useEffect, useState } from 'react';
import { 
  LineChart, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  ZAxis, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  Sparkles, 
  BrainCircuit, 
  TrendingUp, 
  Award, 
  AlertTriangle, 
  Layers, 
  FileCode2,
  CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';
import { AnalyticsData } from '../types';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.getAnalytics();
        setData(res);
      } catch (err: any) {
        setError(err.message || 'Failed to load analytics engine data');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 p-4 sm:p-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-100 rounded-2xl"></div>)}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-2xl m-6">
        <AlertTriangle className="mx-auto h-12 w-12 text-rose-500" />
        <h3 className="mt-2 text-sm font-bold text-slate-800">Error loading learning analytics</h3>
        <p className="text-xs text-slate-500">{error}</p>
      </div>
    );
  }

  const { summary_metrics } = data;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Learning Analytics & Prediction
            </h1>
            <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-100">
              <BrainCircuit size={13} />
              Scikit-Learn ML
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Multi-dimensional feature synthesis, Random Forest feature weights, and risk classification.
          </p>
        </div>
      </div>

      {/* Cohort KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 shadow-xs">
          <p className="text-[11px] font-bold text-indigo-700 uppercase">Avg Academic Score</p>
          <p className="text-2xl font-black text-indigo-900 mt-1 font-heading">
            {summary_metrics.avg_academic_score}
          </p>
          <p className="text-[10px] text-indigo-600/80 mt-0.5">Composite (0-100)</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Avg Attendance</p>
          <p className="text-2xl font-black text-slate-900 mt-1 font-heading">
            {summary_metrics.avg_attendance}%
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Total cohort</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Internal Marks</p>
          <p className="text-2xl font-black text-slate-900 mt-1 font-heading">
            {summary_metrics.avg_internal}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Avg test score</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Assignment Comp.</p>
          <p className="text-2xl font-black text-slate-900 mt-1 font-heading">
            {summary_metrics.avg_assignment}%
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Submissions avg</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Quiz Average</p>
          <p className="text-2xl font-black text-slate-900 mt-1 font-heading">
            {summary_metrics.avg_quiz}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Continuous tests</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Previous GPA</p>
          <p className="text-2xl font-black text-slate-900 mt-1 font-heading">
            {summary_metrics.avg_gpa}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Scale of 10.0</p>
        </div>
      </div>

      {/* Feature Formula Explained Card */}
      <div className="rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-900 to-slate-900 p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="text-indigo-300" size={18} />
              <h2 className="text-base font-bold font-heading">Academic Performance Score Formula</h2>
            </div>
            <p className="text-xs text-indigo-200 mt-1 max-w-2xl leading-relaxed">
              Standardized weighted composite score engineered for high-accuracy student trajectory classification:
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-mono">
              <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/10">
                40% Internal Marks
              </span>
              <span className="text-indigo-300 font-bold self-center">+</span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/10">
                20% Attendance %
              </span>
              <span className="text-indigo-300 font-bold self-center">+</span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/10">
                20% Assignment Score
              </span>
              <span className="text-indigo-300 font-bold self-center">+</span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/10">
                20% (Previous GPA × 10)
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3 border border-white/15 text-center min-w-36">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">Total Analyzed</span>
            <p className="text-2xl font-black text-white mt-0.5 font-heading">{summary_metrics.total_evaluated} Students</p>
          </div>
        </div>
      </div>

      {/* Two Column Visualizations: Feature Importance & Score Brackets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ML Feature Importance Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Scikit-Learn Feature Importance Weights
              </h2>
              <p className="text-xs text-slate-500">
                Relative influence of indicators in predicting student risk
              </p>
            </div>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600">
              Random Forest
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.feature_importance}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 70, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" unit="%" tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 35]} />
                <YAxis dataKey="feature" type="category" tick={{ fontSize: 10, fill: '#334155' }} width={80} />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, 'Relative Weight']}
                />
                <Bar dataKey="importance" fill="#4f46e5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Academic Score Distribution Brackets */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Academic Performance Score Distribution
            </h2>
            <p className="text-xs text-slate-500">Cohort distribution across normalized performance tiers</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.score_distribution}
                margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="range" 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                  {data.score_distribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={
                        index === 0 ? '#ef4444' : 
                        index === 1 ? '#f59e0b' : 
                        index === 2 ? '#3b82f6' : 
                        '#10b981'
                      } 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Scatter Plot: Attendance % vs Academic Performance Score */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Correlation: Attendance % vs. Academic Performance Score
            </h2>
            <p className="text-xs text-slate-500">
              Each point represents an individual enrolled student with risk classification overlay
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Low Risk
            </span>
            <span className="flex items-center gap-1.5 text-amber-700 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span> Medium Risk
            </span>
            <span className="flex items-center gap-1.5 text-rose-700 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span> High Risk
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                type="number" 
                dataKey="attendance" 
                name="Attendance" 
                unit="%" 
                domain={[30, 100]}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis 
                type="number" 
                dataKey="academic_score" 
                name="Academic Score" 
                domain={[20, 100]}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                        <p className="font-bold text-slate-900">{d.name} ({d.roll_number})</p>
                        <p className="text-slate-600 mt-1">Attendance: <span className="font-bold">{d.attendance}%</span></p>
                        <p className="text-slate-600">Academic Score: <span className="font-bold">{d.academic_score}/100</span></p>
                        <div className="mt-2">
                          <RiskBadge level={d.risk_level} size="sm" />
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter name="Students" data={data.scatter_data} fill="#6366f1">
                {data.scatter_data.map((entry, index) => (
                  <Cell
                    key={`scatter-${index}`}
                    fill={
                      entry.risk_level === 'HIGH RISK' ? '#ef4444' :
                      entry.risk_level === 'MEDIUM RISK' ? '#f59e0b' : '#10b981'
                    }
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
