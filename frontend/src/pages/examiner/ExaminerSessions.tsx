import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { examinerApi } from '../../api/examiner';
import type { ExaminerSessionResponse } from '../../types';
import { Clock, Eye, AlertCircle } from 'lucide-react';

export const ExaminerSessions: React.FC = () => {
  const [sessions, setSessions] = useState<ExaminerSessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');

  useEffect(() => {
    examinerApi
      .getMySessions()
      .then(setSessions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = sessions.filter((s) => {
    if (filter === 'ALL') return true;
    return s.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Assigned Exam Sessions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access proctoring monitors and candidate performance records.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center space-x-2 bg-white p-1 rounded-xl border border-slate-200 text-xs">
          {['ALL', 'SCHEDULED', 'ONGOING', 'COMPLETED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                filter === st ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200 animate-pulse"></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          No sessions matching filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div>
                <div className="flex items-center space-x-2 mb-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    {s.sessionCode}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      s.status === 'ONGOING'
                        ? 'bg-amber-100 text-amber-800'
                        : s.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900">{s.certificationName}</h2>
                <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Exam Date: {s.examDate}</span>
                  <span>Time: {s.startTime} - {s.endTime}</span>
                  <span>Mode: {s.examMode}</span>
                  {s.examCenter && <span>Center: {s.examCenter}</span>}
                </div>
              </div>

              <Link
                to={`/examiner/session/${s.id}`}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Monitor</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExaminerSessions;
