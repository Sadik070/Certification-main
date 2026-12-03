import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import {
  Users,
  Award,
  HelpCircle,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [candidatesCount, setCandidatesCount] = useState(0);
  const [certsCount, setCertsCount] = useState(0);
  const [sessionsCount, setSessionsCount] = useState(0);
  const [questionsCount, setQuestionsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getCandidates().catch(() => []),
      adminApi.getCertifications().catch(() => []),
      adminApi.getSessions().catch(() => []),
      adminApi.getQuestions().catch(() => []),
    ])
      .then(([candidates, certs, sessions, questions]) => {
        setCandidatesCount(candidates.length);
        setCertsCount(certs.length);
        setSessionsCount(sessions.length);
        setQuestionsCount(questions.length);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administrator Command Center</h1>
        <p className="text-sm text-slate-500 mt-1">
          Full governance over candidates, certifications, question banks, and examination sessions.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Registered Candidates</span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{candidatesCount}</div>
          <Link
            to="/admin/candidates"
            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold mt-3 flex items-center space-x-1"
          >
            <span>Review KYC Profiles</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Certifications</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{certsCount}</div>
          <Link
            to="/admin/certifications"
            className="text-xs text-purple-600 hover:text-purple-800 font-semibold mt-3 flex items-center space-x-1"
          >
            <span>Manage Catalog</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Exam Sessions</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{sessionsCount}</div>
          <Link
            to="/admin/sessions"
            className="text-xs text-amber-600 hover:text-amber-800 font-semibold mt-3 flex items-center space-x-1"
          >
            <span>Schedule Sessions</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Question Bank</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <HelpCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{questionsCount}</div>
          <Link
            to="/admin/questions"
            className="text-xs text-emerald-600 hover:text-emerald-800 font-semibold mt-3 flex items-center space-x-1"
          >
            <span>Manage Question Bank</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 w-fit mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Exam Evaluations & Certificates</h2>
            <p className="text-xs text-slate-500 mt-1">
              Trigger automated grading on submitted candidate attempts and generate officially signed certificates.
            </p>
          </div>
          <div className="mt-6">
            <Link
              to="/admin/evaluations"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white inline-flex items-center space-x-1.5 transition-colors"
            >
              <span>Go to Evaluations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 w-fit mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Candidate KYC Verification</h2>
            <p className="text-xs text-slate-500 mt-1">
              Review candidate government ID proofs, diploma credentials, and approve or reject KYC documents.
            </p>
          </div>
          <div className="mt-6">
            <Link
              to="/admin/candidates"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-indigo-600 text-white inline-flex items-center space-x-1.5 transition-colors"
            >
              <span>Review Candidates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
