import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Edit3, Trash2, GraduationCap, CheckCircle2, X } from 'lucide-react';
import { api } from '../services/api';
import { Subject, SubjectFormData } from '../types';
import { Modal } from '../components/Modal';

const INITIAL_FORM: SubjectFormData = {
  subject_code: '',
  subject_name: '',
  faculty: '',
  department: 'Computer Science',
  year: 3,
  section: 'A'
};

export const SubjectsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const [formData, setFormData] = useState<SubjectFormData>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getSubjects();
      setSubjects(res);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.subject_code.trim()) errs.subject_code = 'Subject code is required';
    if (!formData.subject_name.trim()) errs.subject_name = 'Subject name is required';
    if (!formData.faculty.trim()) errs.faculty = 'Faculty name is required';
    if (!formData.department.trim()) errs.department = 'Department is required';
    if (formData.year < 1 || formData.year > 5) errs.year = 'Year must be 1 to 5';
    if (!formData.section.trim()) errs.section = 'Section is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleOpenAdd = () => {
    setFormData({
      subject_code: `CS30${subjects.length + 1}`,
      subject_name: '',
      faculty: 'Dr. ',
      department: 'Computer Science',
      year: 3,
      section: 'A'
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (subj: Subject) => {
    setSelectedSubject(subj);
    setFormData({
      subject_code: subj.subject_code,
      subject_name: subj.subject_name,
      faculty: subj.faculty,
      department: subj.department,
      year: subj.year,
      section: subj.section
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSubmitting(true);
      await api.createSubject(formData);
      setIsAddModalOpen(false);
      setActionSuccess('Course subject added successfully!');
      setTimeout(() => setActionSuccess(null), 3000);
      fetchSubjects();
    } catch (err: any) {
      setFormErrors({ submit: err.response?.data?.detail || 'Failed to create subject' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !validate()) return;
    try {
      setSubmitting(true);
      await api.updateSubject(selectedSubject.id, formData);
      setIsEditModalOpen(false);
      setActionSuccess('Course subject updated successfully!');
      setTimeout(() => setActionSuccess(null), 3000);
      fetchSubjects();
    } catch (err: any) {
      setFormErrors({ submit: err.response?.data?.detail || 'Failed to update subject' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSubject) return;
    try {
      setSubmitting(true);
      await api.deleteSubject(selectedSubject.id);
      setIsDeleteModalOpen(false);
      setActionSuccess('Subject deleted successfully!');
      setTimeout(() => setActionSuccess(null), 3000);
      fetchSubjects();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete subject');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Subject & Course Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage curriculum courses, assigned faculty leads, and department mappings.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          <Plus size={16} />
          Add New Subject
        </button>
      </div>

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

      {/* Grid of Subject Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subj) => (
          <div
            key={subj.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:shadow-md hover:translate-y-[-2px]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700">
                  {subj.subject_code}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Year {subj.year} &bull; Sec {subj.section}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 font-heading">
                {subj.subject_name}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                <span className="font-medium text-slate-400">Faculty:</span> {subj.faculty}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                <GraduationCap size={15} className="text-indigo-600" />
                <span>{subj.department}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                onClick={() => handleOpenEdit(subj)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Edit3 size={14} />
                Edit
              </button>
              <button
                onClick={() => {
                  setSelectedSubject(subj);
                  setIsDeleteModalOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
        }}
        title={isAddModalOpen ? 'Add New Course Subject' : 'Edit Subject Details'}
        maxWidth="md"
      >
        <form onSubmit={isAddModalOpen ? handleCreate : handleUpdate} className="space-y-4 text-xs">
          {formErrors.submit && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
              {formErrors.submit}
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subject Code *</label>
            <input
              type="text"
              value={formData.subject_code}
              onChange={(e) => setFormData({ ...formData, subject_code: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-slate-200 p-2.5 font-mono uppercase focus:border-indigo-500 focus:outline-hidden"
              placeholder="CS301"
            />
            {formErrors.subject_code && <p className="mt-1 text-rose-600">{formErrors.subject_code}</p>}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subject / Course Name *</label>
            <input
              type="text"
              value={formData.subject_name}
              onChange={(e) => setFormData({ ...formData, subject_name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              placeholder="e.g. Data Structures & Algorithms"
            />
            {formErrors.subject_name && <p className="mt-1 text-rose-600">{formErrors.subject_name}</p>}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Faculty In-Charge *</label>
            <input
              type="text"
              value={formData.faculty}
              onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              placeholder="e.g. Dr. Sarah Jenkins"
            />
            {formErrors.faculty && <p className="mt-1 text-rose-600">{formErrors.faculty}</p>}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Department *</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              placeholder="Computer Science"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Academic Year</label>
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
              <label className="block font-semibold text-slate-700 mb-1">Section</label>
              <input
                type="text"
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value.toUpperCase() })}
                className="w-full rounded-xl border border-slate-200 p-2.5 uppercase focus:border-indigo-500 focus:outline-hidden"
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
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isAddModalOpen ? 'Add Subject' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Subject Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Subject Deletion"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Are you sure you want to delete <span className="font-bold text-slate-900">{selectedSubject?.subject_code} — {selectedSubject?.subject_name}</span>?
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
              {submitting ? 'Deleting...' : 'Delete Subject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
