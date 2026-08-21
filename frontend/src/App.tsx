import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';

import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentDetailPage } from './pages/StudentDetailPage';
import { AttendancePage } from './pages/AttendancePage';
import { SubjectsPage } from './pages/SubjectsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AtRiskPage } from './pages/AtRiskPage';
import { ReportsPage } from './pages/ReportsPage';
import { AssignmentQAPage } from './pages/AssignmentQAPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex">
        {/* Responsive Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
          <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
          
          <main className="flex-1 pb-12">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/students/:id" element={<StudentDetailPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/subjects" element={<SubjectsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/at-risk" element={<AtRiskPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/assignment-qa" element={<AssignmentQAPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
