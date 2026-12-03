import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { candidateApi } from '../../api/candidate';
import type { CandidateExamQuestionResponse } from '../../types';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const LiveExamRoom: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const parsedAttemptId = Number(attemptId);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<CandidateExamQuestionResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 60 minutes default

  useEffect(() => {
    if (!parsedAttemptId) return;

    candidateApi
      .getQuestions(parsedAttemptId)
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading exam questions', err);
        setLoading(false);
      });
  }, [parsedAttemptId]);

  // Countdown Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = questions[currentIndex];

  const handleSelectOption = async (optionId: number) => {
    if (!currentQ || !parsedAttemptId) return;

    setAnswers((prev) => ({
      ...prev,
      [currentQ.questionId]: optionId,
    }));

    setSavingAnswer(true);
    try {
      await candidateApi.saveAnswer({
        attemptId: parsedAttemptId,
        questionId: currentQ.questionId,
        selectedOptionId: optionId,
      });
    } catch (err) {
      console.error('Failed to auto-save answer', err);
    } finally {
      setSavingAnswer(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!parsedAttemptId) return;
    setSubmitting(true);
    try {
      await candidateApi.submitExam(parsedAttemptId);
      navigate(`/candidate/results/${parsedAttemptId}`);
    } catch (err) {
      console.error('Submit error', err);
      alert('Error submitting exam. Please try again.');
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const unansweredCount = totalCount - answeredCount;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-300 text-sm">Preparing secure examination room...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-800">No Questions Found</h2>
          <p className="text-sm text-slate-500 mt-2">
            No questions are allocated to this examination session yet.
          </p>
          <button
            onClick={() => navigate('/candidate')}
            className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Examination Proctoring Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-8 py-3.5 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-xs">
            EXAM
          </div>
          <div>
            <div className="text-sm font-bold text-slate-100 leading-tight">
              Official Certification Exam
            </div>
            <div className="text-xs text-slate-400">
              Attempt #{parsedAttemptId} • Question {currentIndex + 1} of {totalCount}
            </div>
          </div>
        </div>

        {/* Center / Right: Timer & Submit */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700">
            <Clock className={`w-4 h-4 ${timeLeft < 300 ? 'text-rose-400 animate-pulse' : 'text-indigo-400'}`} />
            <span
              className={`font-mono text-sm font-bold ${
                timeLeft < 300 ? 'text-rose-400' : 'text-slate-100'
              }`}
            >
              {formatTime(timeLeft)}
            </span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center space-x-1.5 cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Finish & Submit</span>
          </button>
        </div>
      </header>

      {/* Main Examination Viewport */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Question & Option Selector */}
        <div className="lg:col-span-3 flex flex-col justify-between bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div>
            {/* Question Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Question {currentIndex + 1}
              </span>
              <div className="flex items-center space-x-3 text-xs">
                <span className="text-slate-500 font-semibold">{currentQ.marks} Marks</span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold uppercase">
                  {currentQ.difficulty}
                </span>
                {savingAnswer && (
                  <span className="text-indigo-600 font-medium animate-pulse">Saving...</span>
                )}
              </div>
            </div>

            {/* Question Text */}
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed mb-8">
              {currentQ.questionText}
            </h2>

            {/* Options List */}
            <div className="space-y-3.5">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.questionId] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center space-x-3.5 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-medium ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-800'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 text-slate-500 bg-white'
                      }`}
                    >
                      {opt.optionLabel}
                    </div>
                    <span className="text-sm">{opt.optionText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="pt-8 border-t border-slate-100 flex items-center justify-between mt-8">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 hover:bg-slate-100 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center space-x-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={() => setCurrentIndex((prev) => Math.min(totalCount - 1, prev + 1))}
              disabled={currentIndex === totalCount - 1}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-30 disabled:pointer-events-none flex items-center space-x-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Question Navigator Palette */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Question Palette</span>
            </h3>

            {/* Grid of question buttons */}
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = !!answers[q.questionId];
                const isCurrent = idx === currentIndex;

                let btnClass = 'bg-slate-100 text-slate-700 border-slate-200';
                if (isAnswered) {
                  btnClass = 'bg-emerald-500 text-white border-emerald-600';
                }
                if (isCurrent) {
                  btnClass = 'bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300';
                }

                return (
                  <button
                    key={q.questionId}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg font-bold text-xs border transition-all cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-500"></span>
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-300"></span>
                <span>Unanswered ({unansweredCount})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-indigo-600 ring-1 ring-indigo-300"></span>
                <span>Current Question</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-emerald-600 text-white transition-colors cursor-pointer"
            >
              Review & Submit Exam
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Confirm Exam Submission</h3>
            <p className="text-sm text-slate-500 mt-1">
              Are you sure you want to finalize your exam attempt? Once submitted, you cannot change any answers.
            </p>

            <div className="grid grid-cols-2 gap-3 my-6 p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
              <div>
                <div className="text-2xl font-extrabold text-emerald-600">{answeredCount}</div>
                <div className="text-xs text-slate-500 font-medium">Questions Answered</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-700">{unansweredCount}</div>
                <div className="text-xs text-slate-500 font-medium">Unanswered</div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                onClick={handleFinalSubmit}
                disabled={submitting}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Exam'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveExamRoom;
