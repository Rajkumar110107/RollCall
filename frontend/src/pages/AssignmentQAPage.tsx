import React from 'react';
import { 
  HelpCircle, 
  BookOpen, 
  Database, 
  Cpu, 
  LayoutDashboard, 
  CheckCircle2, 
  Sparkles, 
  BrainCircuit, 
  GraduationCap, 
  FileText 
} from 'lucide-react';

export const AssignmentQAPage: React.FC = () => {
  return (
    <div className="space-y-8 p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-100">
            <HelpCircle size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Assignment Question & Model Answer
            </h1>
            <p className="text-xs text-slate-500">Learning Analytics Solution Architectural Specification</p>
          </div>
        </div>
      </div>

      {/* Prominent Question Card */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200 bg-linear-to-r from-indigo-50/90 via-white to-indigo-50/50 p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold font-heading text-lg">
            Q
          </div>
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              Assigned Problem Statement
            </span>
            <blockquote className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed font-heading">
              &ldquo;A principal wants to know which students need academic intervention. Design a Learning Analytics solution using one of Weka, R, or Python. What data would you collect, what features would you create, and what output would you provide?&rdquo;
            </blockquote>
          </div>
        </div>
      </div>

      {/* Section 1: Proposed Solution & Objective */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-indigo-600">
          <GraduationCap size={20} />
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            Proposed Solution: Student Academic Intervention Prediction System
          </h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          The objective is to develop a <strong>Learning Analytics system using Python</strong> that identifies students at risk of poor academic performance so that the principal and teachers can provide timely academic intervention before final semester examinations.
        </p>
      </div>

      {/* Section 2: Data to Collect */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-indigo-600">
          <Database size={20} />
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            1. Data to Collect
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Comprehensive institutional records collected across demographic, continuous assessment, and behavioral parameters:
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {[
            'Student ID',
            'Department',
            'Year & Section',
            'Internal Examination Marks',
            'Assignment Marks',
            'Previous Semester GPA / CGPA',
            'Overall Attendance Percentage',
            'Subject-wise Attendance',
            'Quiz Marks',
            'Mid-Term Marks',
            'Model Examination Marks',
            'LMS / Portal Login Activity',
            'Weekly Self-Study Hours',
            'Assignment Submission Rate',
            'Late Submissions Count',
            'Failed Subject Count',
            'Previous Academic Interventions'
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs font-semibold text-slate-800">
              <CheckCircle2 size={15} className="text-indigo-600 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Features to Create */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-indigo-600">
          <Cpu size={20} />
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            2. Features to Create
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Engineered features transforming raw institutional data into predictive performance signals:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            'Attendance Percentage',
            'Average Internal Mark',
            'Assignment Completion Rate',
            'Quiz Average',
            'Previous Semester GPA',
            'Recent Marks Trend',
            'Study Activity Score',
            'Late Submission Rate',
            'Failed Subject Count',
            'Academic Performance Score'
          ].map((feat, idx) => (
            <div key={idx} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs font-bold text-indigo-900">
              &bull; {feat}
            </div>
          ))}
        </div>

        {/* Highlighted Formula */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 text-xs font-mono text-indigo-950">
          <p className="font-bold text-slate-700 font-sans text-xs uppercase mb-1">Academic Performance Score Formula:</p>
          <div className="mt-1 font-bold text-indigo-900 text-sm">
            40% Internal Marks + 20% Attendance + 20% Assignment Completion + 20% Previous GPA
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
          <span className="font-bold text-slate-700">Classification Tiers:</span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">LOW RISK</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-800">MEDIUM RISK</span>
          <span className="rounded-full bg-rose-100 px-3 py-1 font-bold text-rose-800">HIGH RISK</span>
        </div>
      </div>

      {/* Section 4: Machine Learning */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-indigo-600">
          <BrainCircuit size={20} />
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            3. Machine Learning Methodology
          </h2>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          Python is selected as the primary analytical environment with the following data science stack:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs">
            <span className="font-bold text-indigo-700">Pandas</span>
            <p className="text-slate-500 mt-0.5">For tabular data cleaning, ingestion, and feature engineering</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs">
            <span className="font-bold text-indigo-700">NumPy</span>
            <p className="text-slate-500 mt-0.5">For vector normalization and numerical matrix operations</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs">
            <span className="font-bold text-indigo-700">Scikit-learn</span>
            <p className="text-slate-500 mt-0.5">For Random Forest, Decision Tree, and Logistic Regression classification</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-xs">
            <span className="font-bold text-indigo-700">FastAPI & Recharts</span>
            <p className="text-slate-500 mt-0.5">For real-time REST API inference and visual dashboarding</p>
          </div>
        </div>
      </div>

      {/* Section 5: Principal Output & Dashboard Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-indigo-600">
          <LayoutDashboard size={20} />
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            4. Provided Output & Academic Intervention Dashboard
          </h2>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          The system delivers the principal and department heads an actionable <strong>Academic Intervention Dashboard</strong> containing:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 p-3 text-slate-800 font-semibold bg-slate-50/50">
            &bull; Total student count
          </div>
          <div className="rounded-xl border border-emerald-100 p-3 text-emerald-800 font-semibold bg-emerald-50/50">
            &bull; Low-risk students
          </div>
          <div className="rounded-xl border border-amber-100 p-3 text-amber-800 font-semibold bg-amber-50/50">
            &bull; Medium-risk students
          </div>
          <div className="rounded-xl border border-rose-100 p-3 text-rose-800 font-semibold bg-rose-50/50">
            &bull; High-risk students
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-slate-800 font-semibold bg-slate-50/50">
            &bull; Students below attendance threshold
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-slate-800 font-semibold bg-slate-50/50">
            &bull; Students with declining marks
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-slate-800 font-semibold bg-slate-50/50">
            &bull; Students failing multiple subjects
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-slate-800 font-semibold bg-slate-50/50">
            &bull; Students with poor assignment rate
          </div>
        </div>

        {/* Representative Output Table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          <div className="bg-slate-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            Sample Principal Intervention Output Matrix
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
              <tr>
                <th className="py-2.5 px-4">Student</th>
                <th className="py-2.5 px-4 text-center">Attendance</th>
                <th className="py-2.5 px-4 text-center">Avg Mark</th>
                <th className="py-2.5 px-4 text-center">Assignment</th>
                <th className="py-2.5 px-4 text-right">Risk Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">S101</td>
                <td className="py-2.5 px-4 text-center">92%</td>
                <td className="py-2.5 px-4 text-center">78</td>
                <td className="py-2.5 px-4 text-center">95%</td>
                <td className="py-2.5 px-4 text-right font-bold text-emerald-600 font-sans">LOW</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">S102</td>
                <td className="py-2.5 px-4 text-center">74%</td>
                <td className="py-2.5 px-4 text-center">61</td>
                <td className="py-2.5 px-4 text-center">70%</td>
                <td className="py-2.5 px-4 text-right font-bold text-amber-600 font-sans">MEDIUM</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">S103</td>
                <td className="py-2.5 px-4 text-center text-rose-600">58%</td>
                <td className="py-2.5 px-4 text-center text-rose-600">42</td>
                <td className="py-2.5 px-4 text-center text-rose-600">45%</td>
                <td className="py-2.5 px-4 text-right font-bold text-rose-600 font-sans">HIGH</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-slate-900">S104</td>
                <td className="py-2.5 px-4 text-center text-rose-600">63%</td>
                <td className="py-2.5 px-4 text-center text-rose-600">48</td>
                <td className="py-2.5 px-4 text-center text-rose-600">50%</td>
                <td className="py-2.5 px-4 text-right font-bold text-rose-600 font-sans">HIGH</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Conclusion statement */}
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-xs text-emerald-900 leading-relaxed">
          <strong>Key Educational Benefit:</strong> The system identifies at-risk students proactively during the semester, enabling faculty mentors, remedial class coordinators, and college leadership to provide targeted academic support early rather than waiting until final examination failure.
        </div>
      </div>
    </div>
  );
};
