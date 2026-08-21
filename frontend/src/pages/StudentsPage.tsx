import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Edit3, 
  Eye, 
  AlertCircle,
  CheckCircle2,
  X,
  Phone,
  Mail,
  GraduationCap
} from 'lucide-react';
import { api } from '../services/api';
import { Student, StudentFormData } from '../types';
import { Modal } from '../components/Modal';

const DEPARTMENTS = [
  'All',
  'Computer Science',
  'Electronics & Communication',
  'Information Technology',
  'Mechanical Engineering'
];

const INITIAL_FORM: StudentFormData = {
  student_id: '',
  roll_number: '',
  name: '',
  email: '',
  department: 'Computer Science',
  year: 3,
  section: 'A',
  phone: '',
  joining_date: new Date().toISOString().split('T')[0]
};

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState<number>(0);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form State & Validation
  const [formData, setFormData] = useState<StudentFormData>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getStudents(search, department, year);
      setStudents(res);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [department, year]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.roll_number.trim()) errors.roll_number = 'Roll number is required';
    if (!formData.student_id.trim()) errors.student_id = 'Student ID is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    if (!formData.department) errors.department = 'Department is required';
    if (formData.year < 1 || formData.year > 5) errors.year = 'Year must be between 1 and 5';
    if (!formData.section.trim()) errors.section = 'Section is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenAdd = () => {
    // Suggest automatic next roll and student ID
    const nextNum = students.length + 1;
    setFormData({
      student_id: `STU2024${String(nextNum).padStart(3, '0')}`,
      roll_number: `CS21${String(nextNum).padStart(2, '0')}`,
      name: '',
      email: '',
      department: 'Computer Science',
      year: 3,
      section: 'A',
      phone: '+1 555-0199',
      joining_date: new Date().toISOString().split('T')[0]
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (stu: Student) => {
    setSelectedStudent(stu);
    setFormData({
      student_id: stu.student_id,
      roll_number: stu.roll_number,
      name: stu.name,
      email: stu.email,
      department: stu.department,
      year: stu.year,
      section: stu.section,
      phone: stu.phone || '',
      joining_date: stu.joining_date || ''
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (stu: Student) => {
    setSelectedStudent(stu);
    setIsDeleteModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      await api.createStudent(formData);
      setIsAddModalOpen(false);
      setActionSuccess('Student enrolled successfully!');
      setTimeout(() => setActionSuccess(null), 3500);
      fetchStudents();
    } catch (err: any) {
      setFormErrors({ submit: err.response?.data?.detail || 'Error creating student' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !validateForm()) return;

    try {
      setSubmitting(true);
      await api.updateStudent(selectedStudent.id, formData);
      setIsEditModalOpen(false);
      setActionSuccess('Student profile updated successfully!');
      setTimeout(() => setActionSuccess(null), 3500);
      fetchStudents();
    } catch (err: any) {
      setFormErrors({ submit: err.response?.data?.detail || 'Error updating student' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;
    try {
      setSubmitting(true);
      await api.deleteStudent(selectedStudent.id);
      setIsDeleteModalOpen(false);
      setActionSuccess('Student removed from directory.');
      setTimeout(() => setActionSuccess(null), 3500);
      fetchStudents();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Student Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse, search, enroll, and manage college student records.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          <Plus size={16} />
          Enroll New Student
        </button>
      </div>

      {/* Success Banner */}
      {actionSuccess && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by name, roll number, ID, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Department Filter */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400" />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-xl border border-slate-200 py-2 px-3 text-xs text-slate-700 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-xl border border-slate-200 py-2 px-3 text-xs text-slate-700 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          >
            <option value={0}>All Years</option>
            <option value={1}>1st Year</option>
            <option value={2}>2nd Year</option>
            <option value={3}>3rd Year</option>
            <option value={4}>4th Year</option>
          </select>
        </div>
      </div>

      {/* Table / List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading student directory...</div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-2 text-sm font-bold text-slate-800">No students found</h3>
            <p className="text-xs text-slate-500 mt-1">Try adjusting your search criteria or add a student.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Roll No & ID</th>
                  <th className="py-3 px-4">Department & Class</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Enrolled On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-700 text-xs">
                          {stu.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <Link
                            to={`/students/${stu.id}`}
                            className="font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                          >
                            {stu.name}
                          </Link>
                          <p className="text-[11px] text-slate-500">{stu.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-bold text-slate-800">{stu.roll_number}</p>
                      <p className="text-[11px] font-mono text-slate-400">{stu.student_id}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{stu.department}</p>
                      <p className="text-[11px] text-slate-500">Year {stu.year} &bull; Section {stu.section}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-700">{stu.phone || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {stu.joining_date || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/students/${stu.id}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          title="View Profile"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(stu)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          title="Edit Student"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(stu)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
        }}
        title={isAddModalOpen ? 'Enroll New Student' : 'Edit Student Details'}
        subtitle="Ensure all mandatory institutional details are provided."
        maxWidth="lg"
      >
        <form onSubmit={isAddModalOpen ? handleCreate : handleUpdate} className="space-y-4 text-xs">
          {formErrors.submit && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
              {formErrors.submit}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                placeholder="e.g. Aarav Sharma"
              />
              {formErrors.name && <p className="mt-1 text-rose-600">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                placeholder="aarav@college.edu"
              />
              {formErrors.email && <p className="mt-1 text-rose-600">{formErrors.email}</p>}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Roll Number *</label>
              <input
                type="text"
                value={formData.roll_number}
                onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 font-mono focus:border-indigo-500 focus:outline-hidden"
                placeholder="CS2101"
              />
              {formErrors.roll_number && <p className="mt-1 text-rose-600">{formErrors.roll_number}</p>}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student ID *</label>
              <input
                type="text"
                value={formData.student_id}
                onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 font-mono focus:border-indigo-500 focus:outline-hidden"
                placeholder="STU2024001"
              />
              {formErrors.student_id && <p className="mt-1 text-rose-600">{formErrors.student_id}</p>}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department *</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              >
                {DEPARTMENTS.filter(d => d !== 'All').map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Year (1-5) *</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Section *</label>
                <input
                  type="text"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value.toUpperCase() })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 uppercase focus:border-indigo-500 focus:outline-hidden"
                  placeholder="A"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                placeholder="+1 555-0101"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date of Joining</label>
              <input
                type="date"
                value={formData.joining_date}
                onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Saving...' : isAddModalOpen ? 'Enroll Student' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Student Deletion"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Are you sure you want to delete <span className="font-bold text-slate-900">{selectedStudent?.name}</span> ({selectedStudent?.roll_number})? All associated attendance and academic assessment records will be permanently removed.
          </p>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={submitting}
              className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
            >
              {submitting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
