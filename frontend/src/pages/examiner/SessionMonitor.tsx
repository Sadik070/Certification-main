import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { examinerApi } from '../../api/examiner';
import type {
  ExaminerSessionSummaryResponse,
  ExaminerAttemptResponse,
} from '../../types';
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  ChevronLeft,
} from 'lucide-react';

export const SessionMonitor: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const parsedSessionId = Number(sessionId);

  const [summary, setSummary] = useState<ExaminerSessionSummaryResponse | null>(null);
  const [attempts, setAttempts] = useState<ExaminerAttemptResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    if (!parsedSessionId) return;
    setLoading(true);

    Promise.all([
      examinerApi.getSessionSummary(parsedSessionId).catch(() => null),
      examinerApi.getSessionAttempts(parsedSessionId).catch(() => []),
    ])
      .then(([sum, atts]) => {
        setSummary(sum);
        setAttempts(atts);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [parsedSessionId]);

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/examiner/sessions"
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center space-x-1 mb-2"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to Sessions</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Live Proctoring: Session #{sessionId}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time candidate attempts and proctoring analytics
          </p>
        </div>

        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center space-x-1.5 shadow-xs cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Data</span>
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-slate-400 font-semibold uppercase">Candidates</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.totalCandidates}</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-amber-500 font-semibold uppercase">In Progress</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{summary.inProgressAttempts}</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-indigo-500 font-semibold uppercase">Submitted</div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{summary.submittedAttempts}</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-emerald-500 font-semibold uppercase">Passed</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{summary.passedCandidates}</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-rose-500 font-semibold uppercase">Failed</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{summary.failedCandidates}</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-center">
            <div className="text-xs text-slate-400 font-semibold uppercase">Avg Score</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {summary.averageScore ? `${Math.round(summary.averageScore)}%` : 'N/A'}
            </div>
          </div>
        </div>
      )}

      {/* Candidate Attempts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Candidate Attempts</h2>
          <span className="text-xs font-semibold text-slate-400">{attempts.length} Total</span>
        </div>

        {attempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No candidates have started this exam session yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-3">Candidate</th>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Attempt Status</th>
                  <th className="px-6 py-3">Started At</th>
                  <th className="px-6 py-3">Submitted At</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((att) => (
                  <tr key={att.attemptId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{att.candidateName}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">{att.candidateCode}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          att.status === 'IN_PROGRESS'
                            ? 'bg-amber-100 text-amber-800'
                            : att.status === 'SUBMITTED'
                            ? 'bg-indigo-100 text-indigo-800'
                            : att.status === 'EVALUATED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {att.startedAt ? new Date(att.startedAt).toLocaleTimeString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {att.submittedAt ? new Date(att.submittedAt).toLocaleTimeString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/examiner/attempt/${att.attemptId}`}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionMonitor;
