import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { examinerApi } from '../../api/examiner';
import type { ExaminerSessionResponse } from '../../types';
import { Clock, Users, ArrowRight, Calendar } from 'lucide-react';

export const ExaminerDashboard: React.FC = () => {
  const [sessions, setSessions] = useState<ExaminerSessionResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    examinerApi
      .getMySessions()
      .then(setSessions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const scheduledCount = sessions.filter((s) => s.status === 'SCHEDULED').length;
  const ongoingCount = sessions.filter((s) => s.status === 'ONGOING').length;
  const completedCount = sessions.filter((s) => s.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Examiner Proctoring Center</h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor assigned sessions, review real-time attempt progress, and audit examinee answers.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Scheduled Sessions</span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{scheduledCount}</div>
          <div className="text-xs text-slate-400 mt-2">Upcoming proctored examinations</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Ongoing Sessions</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-600">{ongoingCount}</div>
          <div className="text-xs text-slate-400 mt-2">Currently live testing</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Completed Sessions</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{completedCount}</div>
          <div className="text-xs text-slate-400 mt-2">Past evaluated sessions</div>
        </div>
      </div>

      {/* Recent Assigned Sessions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Assigned Exam Sessions</h2>
          <Link
            to="/examiner/sessions"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
            No exam sessions currently assigned to your examiner account.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.slice(0, 5).map((session) => (
              <div
                key={session.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                      {session.sessionCode}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{session.certificationName}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Date: {session.examDate} • Mode: {session.examMode}
                  </div>
                </div>

                <Link
                  to={`/examiner/session/${session.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white text-center transition-colors shadow-xs"
                >
                  Monitor Session
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExaminerDashboard;
