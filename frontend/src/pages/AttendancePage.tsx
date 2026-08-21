import React, { useEffect, useState } from 'react';
import { 
  CalendarCheck2, 
  Calendar, 
  BookOpen, 
  Save, 
  CheckCheck, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp,
  AlertTriangle,
  Users,
  Search
} from 'lucide-react';
import { api } from '../services/api';
import { Student, Subject } from '../types';

export const AttendancePage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [attendanceMap, setAttendanceMap] = useState<Record<number, 'Present' | 'Absent' | 'Late'>>({});
  const [search, setSearch] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Attendance stats for selected subject
  const [stats, setStats] = useState<any>(null);

  // 1. Initial Load of Subjects & Students
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        const [subjRes, stuRes] = await Promise.all([
          api.getSubjects(),
          api.getStudents()
        ]);
        setSubjects(subjRes);
        if (subjRes.length > 0) {
          setSelectedSubjectId(subjRes[0].id);
        }
        setStudents(stuRes);
      } catch (err: any) {
        setStatusMessage({ type: 'error', text: 'Failed to load initial data' });
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  // 2. Fetch existing attendance records for the selected subject and date
  useEffect(() => {
    const fetchExistingAttendance = async () => {
      if (!selectedSubjectId || !selectedDate) return;
      try {
        const [recs, statsRes] = await Promise.all([
          api.getAttendance(selectedSubjectId, selectedDate),
          api.getAttendanceStats(selectedSubjectId)
        ]);
        
        setStats(statsRes);

        const newMap: Record<number, 'Present' | 'Absent' | 'Late'> = {};
        // Default all students to Present initially if no existing record
        students.forEach((stu) => {
          newMap[stu.id] = 'Present';
        });

        // Overlay existing database records
        recs.forEach((r: any) => {
          newMap[r.student_id] = r.status;
        });

        setAttendanceMap(newMap);
      } catch (err: any) {
        console.error(err);
      }
    };

    if (students.length > 0 && selectedSubjectId) {
      fetchExistingAttendance();
    }
  }, [selectedSubjectId, selectedDate, students]);

  const handleStatusChange = (studentId: number, status: 'Present' | 'Absent' | 'Late') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleMarkAllPresent = () => {
    const updated: Record<number, 'Present' | 'Absent' | 'Late'> = {};
    students.forEach((stu) => {
      updated[stu.id] = 'Present';
    });
    setAttendanceMap(updated);
    setStatusMessage({ type: 'success', text: 'All students marked as Present. Click Save to persist.' });
  };

  const handleReset = () => {
    const updated: Record<number, 'Present' | 'Absent' | 'Late'> = {};
    students.forEach((stu) => {
      updated[stu.id] = 'Present';
    });
    setAttendanceMap(updated);
    setStatusMessage(null);
  };

  const handleSaveAttendance = async () => {
    if (!selectedSubjectId || !selectedDate) return;

    const records = Object.entries(attendanceMap).map(([stuId, status]) => ({
      student_id: Number(stuId),
      status
    }));

    try {
      setSaving(true);
      setStatusMessage(null);
      const res = await api.saveBatchAttendance(selectedSubjectId, selectedDate, records);
      setStatusMessage({
        type: 'success',
        text: `Attendance saved successfully! (${records.length} records updated)`
      });
      // Refresh stats
      const statsRes = await api.getAttendanceStats(selectedSubjectId);
      setStats(statsRes);
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to save attendance records.'
      });
    } finally {
      setSaving(false);
    }
  };

  // Filter student list by search query
  const filteredStudents = students.filter((stu) =>
    stu.name.toLowerCase().includes(search.toLowerCase()) ||
    stu.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  // Present/Absent/Late counts for current sheet
  const currentPresentCount = Object.values(attendanceMap).filter((s) => s === 'Present').length;
  const currentLateCount = Object.values(attendanceMap).filter((s) => s === 'Late').length;
  const currentAbsentCount = Object.values(attendanceMap).filter((s) => s === 'Absent').length;
  const currentAttendancePct = students.length > 0 
    ? Math.round(((currentPresentCount + 0.5 * currentLateCount) / students.length) * 100) 
    : 0;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Attendance Recording & Statistics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Mark daily student attendance by subject with automatic duplicate prevention.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleMarkAllPresent}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <CheckCheck size={16} className="text-indigo-600" />
            Mark All Present
          </button>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw size={15} className="text-slate-500" />
            Reset
          </button>
          <button
            onClick={handleSaveAttendance}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 transition-all"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold animate-fade-in ${
            statusMessage.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-slate-600">
            &times;
          </button>
        </div>
      )}

      {/* Control Bar: Date, Subject & Section Selector */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Instructional Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-3 text-xs focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Subject / Course</label>
          <div className="relative">
            <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-3 text-xs focus:border-indigo-500 focus:outline-hidden"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_code} — {s.subject_name} ({s.faculty})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Search Students</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search in sheet..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-3 text-xs focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {/* Session Metrics Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-400">Total Enrolled</p>
          <p className="text-xl font-bold text-slate-800 mt-0.5">{students.length} Students</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-emerald-600">Marked Present</p>
          <p className="text-xl font-bold text-emerald-800 mt-0.5">{currentPresentCount}</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-amber-600">Marked Late</p>
          <p className="text-xl font-bold text-amber-800 mt-0.5">{currentLateCount}</p>
        </div>
        <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-rose-600">Marked Absent</p>
          <p className="text-xl font-bold text-rose-800 mt-0.5">{currentAbsentCount}</p>
        </div>
      </div>

      {/* Main Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="text-indigo-600" size={18} />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Student Attendance Sheet &bull; {selectedDate}
            </h3>
          </div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            Sheet Rate: {currentAttendancePct}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Department & Sec</th>
                <th className="py-3 px-4 text-center">Current Status</th>
                <th className="py-3 px-4 text-right">Quick Mark Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((stu) => {
                const currentStatus = attendanceMap[stu.id] || 'Present';
                return (
                  <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{stu.roll_number}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{stu.name}</p>
                      <p className="text-[11px] text-slate-400">{stu.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {stu.department} &bull; Sec {stu.section}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          currentStatus === 'Present'
                            ? 'bg-emerald-100 text-emerald-800'
                            : currentStatus === 'Late'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {currentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 shadow-xs">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(stu.id, 'Present')}
                          className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                            currentStatus === 'Present'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-emerald-700'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(stu.id, 'Late')}
                          className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                            currentStatus === 'Late'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'text-slate-600 hover:text-amber-700'
                          }`}
                        >
                          Late
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(stu.id, 'Absent')}
                          className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                            currentStatus === 'Absent'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-rose-700'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Below 75% Attendance Warning Panel */}
      {stats && stats.below_threshold_students && stats.below_threshold_students.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="text-rose-600" size={18} />
            <h3 className="text-xs font-bold text-rose-900 uppercase tracking-wider">
              Students Below Institutional Attendance Threshold ({stats.threshold}%)
            </h3>
          </div>
          <p className="text-xs text-rose-700 mb-3">
            The following students have cumulative subject attendance falling below the mandatory academic requirement:
          </p>
          <div className="flex flex-wrap gap-2">
            {stats.below_threshold_students.map((s: any) => (
              <span
                key={s.student_id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-bold text-rose-800 shadow-xs"
              >
                <span>{s.name} ({s.roll_number})</span>
                <span className="rounded bg-rose-100 px-1 py-0.5 text-[10px] text-rose-700 font-extrabold">
                  {s.attendance_percentage}%
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
