import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import type {
  ExamSessionResponse,
  CertificationResponse,
  ExamSessionRequest,
  ExamSessionStatus,
  ExamMode,
  ExamSessionQuestionResponse,
  QuestionResponse,
  CandidateResponse,
  ExamAssignmentResponse,
} from '../../types';
import {
  Calendar,
  Plus,
  Trash2,
  X,
  Clock,
  Users,
  HelpCircle,
  Play,
  CheckCircle2,
} from 'lucide-react';

export const ExamSessionManagement: React.FC = () => {
  const [sessions, setSessions] = useState<ExamSessionResponse[]>([]);
  const [certifications, setCertifications] = useState<CertificationResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // New Session Modal
  const [showModal, setShowModal] = useState(false);
  const [sessionCode, setSessionCode] = useState(`SES-${Date.now().toString().slice(-6)}`);
  const [certificationId, setCertificationId] = useState<number | ''>('');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00:00');
  const [endTime, setEndTime] = useState('11:30:00');
  const [examMode, setExamMode] = useState<ExamMode>('ONLINE');
  const [passingMarks, setPassingMarks] = useState<number>(50);
  const [maxCandidates, setMaxCandidates] = useState<number>(100);
  const [examCenter, setExamCenter] = useState('Online Secure Portal');

  // Question Allocation Modal State
  const [allocatingSession, setAllocatingSession] = useState<ExamSessionResponse | null>(null);
  const [sessionQuestions, setSessionQuestions] = useState<ExamSessionQuestionResponse[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<QuestionResponse[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | ''>('');
  const [questionOrder, setQuestionOrder] = useState<number>(1);

  // Candidate Assignment Modal State
  const [assigningSession, setAssigningSession] = useState<ExamSessionResponse | null>(null);
  const [sessionCandidates, setSessionCandidates] = useState<ExamAssignmentResponse[]>([]);
  const [allCandidates, setAllCandidates] = useState<CandidateResponse[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | ''>('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      adminApi.getSessions().catch(() => []),
      adminApi.getCertifications().catch(() => []),
      adminApi.getCandidates().catch(() => []),
    ])
      .then(([sess, certs, cands]) => {
        setSessions(sess);
        setCertifications(certs);
        setAllCandidates(cands);
        if (certs.length > 0 && certificationId === '') {
          setCertificationId(certs[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificationId) return;

    try {
      const payload: ExamSessionRequest = {
        sessionCode,
        certificationId: Number(certificationId),
        examDate,
        startTime,
        endTime,
        examMode,
        examCenter,
        maximumCandidates: maxCandidates,
        maxCandidates,
        passingMarks,
      };

      await adminApi.createSession(payload);
      setShowModal(false);
      setSessionCode(`SES-${Date.now().toString().slice(-6)}`);
      loadData();
    } catch (err) {
      console.error('Error creating session', err);
      alert('Failed to schedule session.');
    }
  };

  const handleStatusChange = async (id: number, status: ExamSessionStatus) => {
    try {
      await adminApi.updateSessionStatus(id, status);
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Could not update session status');
    }
  };

  const handleDeleteSession = async (id: number, code: string) => {
    if (!window.confirm(`Are you sure you want to delete exam session "${code}"? This action cannot be undone.`)) return;
    try {
      await adminApi.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      console.error('Failed to delete session', err);
      alert(err.response?.data?.message || 'Could not delete exam session.');
    }
  };

  // Open Question Allocator
  const openQuestionAllocator = async (session: ExamSessionResponse) => {
    setAllocatingSession(session);
    try {
      const [sqs, qs] = await Promise.all([
        adminApi.getSessionQuestions(session.id),
        adminApi.getQuestionsByCertification(session.certificationId),
      ]);
      setSessionQuestions(sqs);
      setAvailableQuestions(qs);
      setQuestionOrder(sqs.length + 1);
      if (qs.length > 0) setSelectedQuestionId(qs[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingSession || !selectedQuestionId) return;

    try {
      const added = await adminApi.assignQuestionToSession({
        examSessionId: allocatingSession.id,
        questionId: Number(selectedQuestionId),
        questionOrder,
      });
      setSessionQuestions((prev) => [...prev, added]);
      setQuestionOrder((prev) => prev + 1);
    } catch (err) {
      console.error('Error allocating question', err);
      alert('Failed to add question to session');
    }
  };

  const handleRemoveQuestion = async (sessionQuestionId: number) => {
    try {
      await adminApi.removeQuestionFromSession(sessionQuestionId);
      setSessionQuestions((prev) => prev.filter((q) => q.id !== sessionQuestionId));
    } catch (err) {
      console.error(err);
    }
  };

  // Open Candidate Allocator
  const openCandidateAllocator = async (session: ExamSessionResponse) => {
    setAssigningSession(session);
    try {
      const asns = await adminApi.getSessionCandidateAssignments(session.id);
      setSessionCandidates(asns);
      if (allCandidates.length > 0) setSelectedCandidateId(allCandidates[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningSession || !selectedCandidateId) return;

    try {
      const added = await adminApi.assignCandidateToSession({
        examSessionId: assigningSession.id,
        candidateId: Number(selectedCandidateId),
      });
      setSessionCandidates((prev) => [...prev, added]);
    } catch (err) {
      console.error('Assign candidate error', err);
      alert('Failed to assign candidate. Candidate may already be assigned or unverified.');
    }
  };

  const handleRemoveCandidate = async (assignmentId: number) => {
    try {
      await adminApi.removeCandidateAssignment(assignmentId);
      setSessionCandidates((prev) => prev.filter((a) => a.id !== assignmentId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exam Sessions & Scheduling</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create scheduled test sessions, allocate questions from the question pool, and enroll candidates.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule New Session</span>
        </button>
      </div>

      {/* Sessions Grid */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading exam sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            No examination sessions found. Click "Schedule New Session" to begin.
          </div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
            >
              <div>
                <div className="flex items-center space-x-2.5 mb-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    {s.sessionCode}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {s.certificationCode}
                  </span>
                  <select
                    value={s.status}
                    onChange={(e) => handleStatusChange(s.id, e.target.value as ExamSessionStatus)}
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-slate-200 bg-white"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="ONGOING">ONGOING</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{s.certificationName}</h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                  <span>Date: {s.examDate}</span>
                  <span>Time: {s.startTime} - {s.endTime}</span>
                  <span>Mode: {s.examMode}</span>
                  <span>Max Candidates: {s.maximumCandidates || s.maxCandidates || 50}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                <button
                  onClick={() => openQuestionAllocator(s)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Allocate Questions</span>
                </button>

                <button
                  onClick={() => openCandidateAllocator(s)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Enroll Candidates</span>
                </button>

                <button
                  onClick={() => handleDeleteSession(s.id, s.sessionCode)}
                  title="Delete Session"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Session Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-base font-bold text-slate-900">Schedule Examination Session</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Session Code
                  </label>
                  <input
                    type="text"
                    required
                    value={sessionCode}
                    onChange={(e) => setSessionCode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Certification
                  </label>
                  <select
                    required
                    value={certificationId}
                    onChange={(e) => setCertificationId(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    {certifications.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="10:00:00"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    End Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="11:30:00"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Passing Marks
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={passingMarks}
                    onChange={(e) => setPassingMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Max Candidates
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={maxCandidates}
                    onChange={(e) => setMaxCandidates(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl shadow-xs"
                >
                  Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Allocate Questions Modal */}
      {allocatingSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Allocate Questions to Session: {allocatingSession.sessionCode}
                </h3>
                <p className="text-xs text-slate-500">
                  {allocatingSession.certificationName} ({sessionQuestions.length} Allocated)
                </p>
              </div>
              <button
                onClick={() => setAllocatingSession(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Add Question to Session Form */}
            <form onSubmit={handleAssignQuestion} className="flex gap-3 mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Select Question from Question Bank
                </label>
                <select
                  required
                  value={selectedQuestionId}
                  onChange={(e) => setSelectedQuestionId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                >
                  {availableQuestions.map((q) => (
                    <option key={q.id} value={q.id}>
                      [{q.difficulty}] {q.questionText.slice(0, 70)}...
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-24">
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Order #
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={questionOrder}
                  onChange={(e) => setQuestionOrder(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>

            {/* Currently Allocated Questions */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase">Allocated Questions</h4>
              {sessionQuestions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
                  No questions assigned to this session yet.
                </div>
              ) : (
                sessionQuestions.map((sq) => (
                  <div
                    key={sq.id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-slate-500">#{sq.questionOrder}</span>
                      <span className="text-slate-900 font-medium">{sq.questionText}</span>
                    </div>

                    <button
                      onClick={() => handleRemoveQuestion(sq.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setAllocatingSession(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enroll Candidates Modal */}
      {assigningSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Enroll Candidates: {assigningSession.sessionCode}
                </h3>
                <p className="text-xs text-slate-500">
                  Enrolled Examinees ({sessionCandidates.length})
                </p>
              </div>
              <button
                onClick={() => setAssigningSession(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Enroll Form */}
            <form onSubmit={handleAssignCandidate} className="flex gap-3 mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Select Registered Candidate
                </label>
                <select
                  required
                  value={selectedCandidateId}
                  onChange={(e) => setSelectedCandidateId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                >
                  {allCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.candidateCode} - {c.firstName} {c.lastName} ({c.verificationStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg cursor-pointer"
                >
                  Enroll
                </button>
              </div>
            </form>

            {/* Enrolled Candidate List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase">Enrolled Candidates</h4>
              {sessionCandidates.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
                  No candidates enrolled in this session yet.
                </div>
              ) : (
                sessionCandidates.map((asn) => (
                  <div
                    key={asn.id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-600 mr-2">{asn.candidateCode}</span>
                      <span className="font-semibold text-slate-900">{asn.candidateName}</span>
                    </div>

                    <button
                      onClick={() => handleRemoveCandidate(asn.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setAssigningSession(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamSessionManagement;
