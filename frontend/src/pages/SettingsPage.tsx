import React, { useEffect, useState } from 'react';
import { 
  Settings, 
  Sliders, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  ShieldCheck,
  Moon,
  Sun,
  Database
} from 'lucide-react';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({
    attendance_threshold: '75.0',
    high_risk_attendance: '65.0',
    high_risk_academic: '45.0',
    med_risk_academic: '60.0',
    theme: 'light',
    app_name: 'RollCall',
    subtitle: 'Smart Attendance & Learning Analytics',
    version: '1.0.0'
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reseeding, setReseeding] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await api.getSettings();
        setSettings(prev => ({ ...prev, ...res }));
      } catch (err: any) {
        setMessage({ type: 'error', text: 'Failed to load system settings' });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage(null);
      const res = await api.updateSettings(settings);
      setSettings(prev => ({ ...prev, ...res }));
      setMessage({ type: 'success', text: 'Settings updated successfully! Changes applied to analytics.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Are you sure you want to re-seed the database? This will reset all student attendance and performance records to default sample data.')) {
      return;
    }
    try {
      setReseeding(true);
      setMessage(null);
      const res = await api.reseedDatabase();
      setMessage({ type: 'success', text: res.message });
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to reseed database' });
    } finally {
      setReseeding(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-xs text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
          System Settings & Thresholds
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure institutional thresholds, risk model parameters, and platform preferences.
        </p>
      </div>

      {message && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold animate-fade-in ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle2 size={16} className="text-emerald-600" />
            ) : (
              <AlertCircle size={16} className="text-rose-600" />
            )}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600">
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Application Information Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <GraduationCap className="text-indigo-600" size={18} />
            <h2 className="text-sm font-bold text-slate-900 font-heading">
              Application Information
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Application Name</label>
              <input
                type="text"
                value={settings.app_name || 'RollCall'}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subtitle</label>
              <input
                type="text"
                value={settings.subtitle || 'Smart Attendance & Learning Analytics'}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Academic & Risk Thresholds Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sliders className="text-indigo-600" size={18} />
            <h2 className="text-sm font-bold text-slate-900 font-heading">
              Academic Attendance & Risk Thresholds
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Mandatory Attendance Threshold (%)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={50}
                  max={100}
                  step={0.5}
                  value={settings.attendance_threshold}
                  onChange={(e) => setSettings({ ...settings, attendance_threshold: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                />
                <span className="font-bold text-slate-500">%</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Default: 75%. Students below this will be highlighted.</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Critical Low Attendance Cutoff (High Risk %)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={30}
                  max={90}
                  step={0.5}
                  value={settings.high_risk_attendance}
                  onChange={(e) => setSettings({ ...settings, high_risk_attendance: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
                />
                <span className="font-bold text-slate-500">%</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Default: 65%. Triggers High Risk classification.</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                High Risk Academic Score Cutoff (Score &lt; X)
              </label>
              <input
                type="number"
                min={20}
                max={70}
                value={settings.high_risk_academic}
                onChange={(e) => setSettings({ ...settings, high_risk_academic: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              />
              <p className="text-[11px] text-slate-400 mt-1">Default: 45/100 composite score.</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Medium Risk Academic Score Cutoff (Score &lt; X)
              </label>
              <input
                type="number"
                min={40}
                max={85}
                value={settings.med_risk_academic}
                onChange={(e) => setSettings({ ...settings, med_risk_academic: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:border-indigo-500 focus:outline-hidden"
              />
              <p className="text-[11px] text-slate-400 mt-1">Default: 60/100 composite score.</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 transition-all"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Database Maintenance & Re-seed Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-slate-800">
          <Database size={18} className="text-indigo-600" />
          <h2 className="text-sm font-bold font-heading">
            Database Maintenance & Demonstration Reset
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Need to restore the sample college cohort for live demonstrations or testing? Re-seeding will populate 30 realistic student records across Computer Science, 5 core subjects, and calibrated attendance and continuous assessment records.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleReseed}
            disabled={reseeding}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 transition-colors"
          >
            <RotateCcw size={15} />
            {reseeding ? 'Re-seeding Database...' : 'Re-seed Sample College Data'}
          </button>
        </div>
      </div>
    </div>
  );
};
