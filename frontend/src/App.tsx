import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import VerifyCertificatePage from './pages/public/VerifyCertificatePage';

// Candidate Pages
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateProfile from './pages/candidate/CandidateProfile';
import CandidateExams from './pages/candidate/CandidateExams';
import LiveExamRoom from './pages/candidate/LiveExamRoom';
import ExamResultView from './pages/candidate/ExamResultView';

// Examiner Pages
import ExaminerDashboard from './pages/examiner/ExaminerDashboard';
import ExaminerSessions from './pages/examiner/ExaminerSessions';
import SessionMonitor from './pages/examiner/SessionMonitor';
import AttemptReview from './pages/examiner/AttemptReview';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CandidateManagement from './pages/admin/CandidateManagement';
import CertificationManagement from './pages/admin/CertificationManagement';
import QuestionBankManagement from './pages/admin/QuestionBankManagement';
import ExamSessionManagement from './pages/admin/ExamSessionManagement';
import EvaluationManagement from './pages/admin/EvaluationManagement';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify" element={<VerifyCertificatePage />} />
          <Route path="/verify/:certificateNumber" element={<VerifyCertificatePage />} />

          {/* Candidate Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CANDIDATE']} />}>
            <Route path="/candidate" element={<DashboardLayout />}>
              <Route index element={<CandidateDashboard />} />
              <Route path="profile" element={<CandidateProfile />} />
              <Route path="exams" element={<CandidateExams />} />
            </Route>
            {/* Focused Full-Screen Exam Experience */}
            <Route path="/candidate/exam/:attemptId" element={<LiveExamRoom />} />
            <Route path="/candidate/results/:attemptId" element={<ExamResultView />} />
          </Route>

          {/* Examiner Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['EXAMINER']} />}>
            <Route path="/examiner" element={<DashboardLayout />}>
              <Route index element={<ExaminerDashboard />} />
              <Route path="sessions" element={<ExaminerSessions />} />
              <Route path="session/:sessionId" element={<SessionMonitor />} />
              <Route path="attempt/:attemptId" element={<AttemptReview />} />
            </Route>
          </Route>

          {/* Admin Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="candidates" element={<CandidateManagement />} />
              <Route path="certifications" element={<CertificationManagement />} />
              <Route path="questions" element={<QuestionBankManagement />} />
              <Route path="sessions" element={<ExamSessionManagement />} />
              <Route path="evaluations" element={<EvaluationManagement />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
