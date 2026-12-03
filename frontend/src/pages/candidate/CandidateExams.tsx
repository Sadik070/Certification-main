import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { candidateApi } from '../../api/candidate';
import type { ExamAssignmentResponse, ExamSessionResponse } from '../../types';
import {
  FileText,
  Play,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  MapPin,
  Users,
  BookmarkCheck,
  ArrowRight,
} from 'lucide-react';

export const CandidateExams: React.FC = () => {
  const { candidateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'available' | 'enrolled'>('available');

  const [availableSessions, setAvailableSessions] = useState<ExamSessionResponse[]>([]);
  const [assignments, setAssignments] = useState<ExamAssignmentResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [startingSessionId, setStartingSessionId] = useState<number | null>(null);
  const [enrollingSessionId, setEnrollingSessionId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const [sessions, assns] = await Promise.all([
        candidateApi.getAvailableSessions().catch(() => []),
        candidateProfile?.id ? candidateApi.getAssignments(candidateProfile.id).catch(() => []) : Promise.resolve([]),
      ]);
      setAvailableSessions(sessions);
      setAssignments(assns);

      // If user has enrolled sessions but 0 available, default to enrolled tab
      if (assns.length > 0 && sessions.length === 0) {
        setActiveTab('enrolled');
      }
    } catch (err) {
      console.error('Failed to load examination sessions', err);
      setFeedback({ type: 'error', message: 'Failed to load examinations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [candidateProfile]);

  const enrolledSessionIds = new Set(assignments.map((a) => a.examSessionId));

  const handleEnroll = async (sessionId: number, sessionCode: string) => {
    if (!candidateProfile?.id) {
      setFeedback({
        type: 'error',
        message: 'Please complete your candidate profile before enrolling in an examination.',
      });
      return;
    }

    setFeedback(null);
    setEnrollingSessionId(sessionId);

    try {
      await candidateApi.enrollInSession(sessionId);
      setFeedback({
        type: 'success',
        message: `Successfully enrolled in session ${sessionCode}! You can now take the examination.`,
      });
      // Refresh assignments
      const updatedAssns = await candidateApi.getAssignments(candidateProfile.id);
      setAssignments(updatedAssns);
      // Auto-switch to enrolled tab so candidate can click 'Take Exam'
      setActiveTab('enrolled');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFeedback({
        type: 'error',
        message: msg || 'Failed to enroll in this exam session. Please try again.',
      });
    } finally {
      setEnrollingSessionId(null);
    }
  };

  const handleStartExam = async (sessionId: number) => {
    setFeedback(null);
    setStartingSessionId(sessionId);

    try {
      const attempt = await candidateApi.startExam(sessionId);
      navigate(`/candidate/exam/${attempt.id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFeedback({
        type: 'error',
        message:
          msg ||
          'Unable to start exam. Please make sure the session is scheduled and your KYC is verified.',
      });
      setStartingSessionId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Examinations & Certifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse available scheduled tests, enroll in 1 click, and launch your live examination room.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            onClick={() => setActiveTab('available')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'available'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Available to Enroll</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700 border border-slate-200">
              {availableSessions.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'enrolled'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>My Enrolled Exams</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100">
              {assignments.length}
            </span>
          </button>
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

      {/* Candidate Profile Warning if not set up */}
      {!candidateProfile?.id && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-800 text-sm">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-semibold">Candidate Profile Needed:</span> Please set up your profile details before enrolling in any examination session.
            </div>
          </div>
          <Link
            to="/candidate/profile"
            className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Complete Profile Now
          </Link>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200 animate-pulse"></div>
          ))}
        </div>
      ) : activeTab === 'available' ? (
        /* AVAILABLE SESSIONS VIEW */
        <div className="space-y-4">
          {availableSessions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h2 className="text-base font-bold text-slate-800">No Scheduled Sessions Found</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                No examination sessions are currently open for registration. Check back shortly or contact your test coordinator.
              </p>
            </div>
          ) : (
            availableSessions.map((session) => {
              const isEnrolled = enrolledSessionIds.has(session.id);
              const isScheduled = session.status === 'SCHEDULED';

              return (
                <div
                  key={session.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {session.sessionCode}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Code: {session.certificationCode}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          isScheduled
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {session.status}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">
                        {session.examMode}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900">{session.certificationName}</h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Date: {session.examDate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {session.startTime} - {session.endTime}
                        </span>
                      </div>
                      {session.examCenter && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{session.examCenter}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>Capacity: {session.maximumCandidates} candidates</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="w-full md:w-auto shrink-0 flex items-center space-x-3">
                    {isEnrolled ? (
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Enrolled</span>
                        </span>
                        <button
                          onClick={() => handleStartExam(session.id)}
                          disabled={startingSessionId === session.id}
                          className="px-5 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>{startingSessionId === session.id ? 'Starting...' : 'Take Exam'}</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEnroll(session.id, session.sessionCode)}
                        disabled={enrollingSessionId === session.id || !isScheduled}
                        className="w-full md:w-auto px-6 py-2.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        <BookmarkCheck className="w-4 h-4" />
                        <span>{enrollingSessionId === session.id ? 'Enrolling...' : 'Enroll in Exam'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* ENROLLED SESSIONS VIEW (TAKE EXAM) */
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h2 className="text-base font-bold text-slate-800">No Enrolled Examinations</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto mb-5">
                You have not enrolled in any scheduled examination sessions yet.
              </p>
              <button
                onClick={() => setActiveTab('available')}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <span>Browse Available Exams & Enroll</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            assignments.map((asn) => (
              <div
                key={asn.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-2.5">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {asn.sessionCode}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Cert: {asn.certificationCode}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Ready to Take
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{asn.certificationName}</h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <div>Enrolled on: {new Date(asn.assignedAt).toLocaleDateString()}</div>
                  </div>
                </div>

                <div className="w-full md:w-auto">
                  <button
                    onClick={() => handleStartExam(asn.examSessionId)}
                    disabled={startingSessionId === asn.examSessionId}
                    className="w-full md:w-auto px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>
                      {startingSessionId === asn.examSessionId ? 'Entering Exam...' : 'Take Exam Now'}
                    </span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CandidateExams;