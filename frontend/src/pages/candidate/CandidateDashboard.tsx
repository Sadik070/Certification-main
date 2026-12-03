import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { candidateApi } from '../../api/candidate';
import type { ExamAssignmentResponse, DocumentResponse, ExamSessionResponse } from '../../types';
import {
  Award,
  Calendar,
  FileCheck,
  AlertTriangle,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Play,
  Sparkles,
  BookmarkCheck,
  Clock,
  Compass,
} from 'lucide-react';

export const CandidateDashboard: React.FC = () => {
  const { user, candidateProfile } = useAuth();
  const [assignments, setAssignments] = useState<ExamAssignmentResponse[]>([]);
  const [availableSessions, setAvailableSessions] = useState<ExamSessionResponse[]>([]);
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const navigate = useNavigate();

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [assns, docs, sessions] = await Promise.all([
        candidateProfile?.id ? candidateApi.getAssignments(candidateProfile.id).catch(() => []) : Promise.resolve([]),
        candidateProfile?.id ? candidateApi.getDocuments(candidateProfile.id).catch(() => []) : Promise.resolve([]),
        candidateApi.getAvailableSessions().catch(() => []),
      ]);
      setAssignments(assns);
      setDocuments(docs);
      setAvailableSessions(sessions);
    } catch (e) {
      console.error('Failed to load candidate dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [candidateProfile]);

  const kycStatus = candidateProfile?.verificationStatus || 'PENDING';
  const enrolledIds = new Set(assignments.map((a) => a.examSessionId));

  const handleQuickEnroll = async (sessionId: number) => {
    if (!candidateProfile?.id) {
      setFeedback({
        type: 'error',
        message: 'Please complete your candidate profile details before enrolling.',
      });
      return;
    }

    setFeedback(null);
    setEnrollingId(sessionId);
    try {
      await candidateApi.enrollInSession(sessionId);
      setFeedback({
        type: 'success',
        message: 'Enrolled successfully! You can now take the examination.',
      });
      // Refresh
      const updatedAssns = await candidateApi.getAssignments(candidateProfile.id);
      setAssignments(updatedAssns);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFeedback({
        type: 'error',
        message: msg || 'Failed to enroll in this session.',
      });
    } finally {
      setEnrollingId(null);
    }
  };

  const handleStartExam = async (sessionId: number) => {
    try {
      const attempt = await candidateApi.startExam(sessionId);
      navigate(`/candidate/exam/${attempt.id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFeedback({
        type: 'error',
        message: msg || 'Unable to start exam. Make sure the session is scheduled and your KYC is valid.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Hello, {candidateProfile ? `${candidateProfile.firstName} ${candidateProfile.lastName}` : user?.username}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Candidate ID: {candidateProfile?.candidateCode || 'Profile Setup Required'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {kycStatus === 'VERIFIED' ? (
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>KYC Verified</span>
            </span>
          ) : kycStatus === 'REJECTED' ? (
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>KYC Rejected</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>KYC Pending</span>
            </span>
          )}
        </div>
      </div>

      {/* Notifications */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center space-x-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Profile Warning */}
      {!candidateProfile?.id && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-800 text-sm">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-semibold">Candidate Profile Needed:</span> Complete your candidate profile to enable exam enrollment and proctored sessions.
            </div>
          </div>
          <Link
            to="/candidate/profile"
            className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap shadow-xs transition-colors"
          >
            Setup Profile Now
          </Link>
        </div>
      )}

      {/* Hero Action Card */}
      {assignments.length > 0 ? (
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 text-xs font-bold px-2.5 py-0.5 rounded-md bg-white/20 text-indigo-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Exam Ready</span>
            </div>
            <h2 className="text-xl font-extrabold">You have {assignments.length} examination(s) ready to take</h2>
            <p className="text-xs text-indigo-200">
              Click 'Take Exam Now' to enter the examination room with live countdown timer and response palette.
            </p>
          </div>
          <button
            onClick={() => handleStartExam(assignments[0].examSessionId)}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-bold text-sm text-white shadow-sm transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Take Exam Now</span>
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 text-xs font-bold px-2.5 py-0.5 rounded-md bg-white/10 text-indigo-200">
              <Compass className="w-3.5 h-3.5 text-indigo-300" />
              <span>Get Certified</span>
            </div>
            <h2 className="text-xl font-extrabold">Ready to take an examination?</h2>
            <p className="text-xs text-slate-300">
              Enroll in a scheduled certification session in 1 click and enter the online testing room.
            </p>
          </div>
          <Link
            to="/candidate/exams"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-sm text-white shadow-sm transition-all flex items-center space-x-2 shrink-0"
          >
            <span>Browse & Enroll in Exams</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Enrolled Exams</span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <BookmarkCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{assignments.length}</div>
          <div className="text-xs text-slate-400 mt-2">Active assigned exam sessions</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Available Sessions</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{availableSessions.length}</div>
          <div className="text-xs text-slate-400 mt-2">Open certification exam sessions</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">KYC Status</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 capitalize">{kycStatus.toLowerCase()}</div>
          <div className="text-xs text-slate-400 mt-2">Authorized examination verification</div>
        </div>
      </div>

      {/* Two Column Section: Enrolled Exams + Available to Enroll */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrolled Exams (Ready to Take) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <BookmarkCheck className="w-5 h-5 text-indigo-600" />
              <span>My Enrolled Exams</span>
            </h2>
            <Link
              to="/candidate/exams"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-slate-400 text-sm">Loading sessions...</div>
          ) : assignments.length === 0 ? (
            <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 flex-1 flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-slate-600">No exams enrolled yet.</p>
              <p className="text-xs text-slate-400 mt-1 mb-4">Pick an exam from Available Sessions to enroll.</p>
              <Link
                to="/candidate/exams"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                Enroll in Exam
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((asn) => (
                <div
                  key={asn.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors gap-3"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                        {asn.sessionCode}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{asn.certificationName}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Certification: {asn.certificationCode}
                    </div>
                  </div>

                  <button
                    onClick={() => handleStartExam(asn.examSessionId)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white text-center transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Take Exam</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Sessions (Ready to Enroll) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span>Available Certifications & Exams</span>
            </h2>
            <Link
              to="/candidate/exams"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-slate-400 text-sm">Loading catalog...</div>
          ) : availableSessions.length === 0 ? (
            <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 flex-1 flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-slate-600">No open sessions right now.</p>
              <p className="text-xs text-slate-400 mt-1">Upcoming examination schedules will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {availableSessions.slice(0, 4).map((session) => {
                const isEnrolled = enrolledIds.has(session.id);
                return (
                  <div
                    key={session.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                          {session.sessionCode}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{session.certificationName}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                        <span>Date: {session.examDate}</span>
                        <span>•</span>
                        <span>{session.examMode}</span>
                      </div>
                    </div>

                    {isEnrolled ? (
                      <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Enrolled</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleQuickEnroll(session.id)}
                        disabled={enrollingId === session.id}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        {enrollingId === session.id ? 'Enrolling...' : 'Enroll in Exam'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;