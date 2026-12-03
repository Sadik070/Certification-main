import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { examinerApi } from '../../api/examiner';
import type { ExaminerAnswerResponse, ExamResultResponse } from '../../types';
import { ChevronLeft, CheckCircle2, XCircle, Award } from 'lucide-react';

export const AttemptReview: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const parsedAttemptId = Number(attemptId);

  const [answers, setAnswers] = useState<ExaminerAnswerResponse[]>([]);
  const [result, setResult] = useState<ExamResultResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!parsedAttemptId) return;

    Promise.all([
      examinerApi.getAttemptAnswers(parsedAttemptId).catch(() => []),
      examinerApi.getAttemptResult(parsedAttemptId).catch(() => null),
    ])
      .then(([ans, res]) => {
        setAnswers(ans);
        setResult(res);
      })
      .finally(() => setLoading(false));
  }, [parsedAttemptId]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link
          to="/examiner/sessions"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center space-x-1 mb-2"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Back to Sessions</span>
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">
          Attempt Review #{parsedAttemptId}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Auditing candidate responses and grading breakdown
        </p>
      </div>

      {/* Result Overview Card */}
      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div
              className={`p-3 rounded-xl ${
                result.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                Evaluation: {result.passed ? 'PASSED' : 'FAILED'} ({result.percentage}%)
              </div>
              <div className="text-xs text-slate-500">
                Marks: {result.obtainedMarks} / {result.totalMarks} • Correct: {result.correctAnswers} /{' '}
                {result.totalQuestions}
              </div>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              result.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {result.passed ? 'PASSED CRITERIA' : 'FAILED CRITERIA'}
          </span>
        </div>
      )}

      {/* Questions & Candidate Answers List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Submitted Answers</h2>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs">Loading examinee answers...</div>
        ) : answers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            No answer records found for this attempt.
          </div>
        ) : (
          answers.map((ans, idx) => (
            <div
              key={ans.questionId}
              className={`bg-white rounded-2xl border p-6 shadow-xs ${
                ans.correct ? 'border-emerald-200' : 'border-rose-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  Q{idx + 1}
                </span>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Awarded: {ans.marksAwarded} Marks
                  </span>
                  {ans.correct ? (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Correct</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-sm font-semibold text-slate-900 mb-4">{ans.questionText}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div
                  className={`p-3 rounded-xl border ${
                    ans.correct
                      ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50/50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase tracking-wider mb-1">
                    Candidate Selected
                  </div>
                  <div>{ans.selectedOptionText || '(No option selected)'}</div>
                </div>

                <div className="p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-800">
                  <div className="font-bold text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                    Correct Answer Key
                  </div>
                  <div>{ans.correctOptionText}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AttemptReview;
