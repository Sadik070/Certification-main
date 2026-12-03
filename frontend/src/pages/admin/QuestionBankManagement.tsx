import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import type {
  QuestionResponse,
  CertificationResponse,
  QuestionRequest,
  QuestionOptionRequest,
  QuestionDifficulty,
} from '../../types';
import { HelpCircle, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';

export const QuestionBankManagement: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionResponse[]>([]);
  const [certifications, setCertifications] = useState<CertificationResponse[]>([]);
  const [selectedCertId, setSelectedCertId] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);

  // New Question Modal State
  const [showModal, setShowModal] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('MEDIUM');
  const [marks, setMarks] = useState<number>(2);
  const [options, setOptions] = useState<QuestionOptionRequest[]>([
    { optionLabel: 'A', optionText: '', correct: true },
    { optionLabel: 'B', optionText: '', correct: false },
    { optionLabel: 'C', optionText: '', correct: false },
    { optionLabel: 'D', optionText: '', correct: false },
  ]);

  const loadQuestions = () => {
    setLoading(true);
    const fetchPromise =
      selectedCertId === ''
        ? adminApi.getQuestions()
        : adminApi.getQuestionsByCertification(Number(selectedCertId));

    fetchPromise
      .then(setQuestions)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    adminApi.getCertifications().then((certs) => {
      setCertifications(certs);
      if (certs.length > 0 && selectedCertId === '') {
        setSelectedCertId(certs[0].id);
      }
    });
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [selectedCertId]);

  const handleCorrectToggle = (index: number) => {
    setOptions((prev) =>
      prev.map((opt, i) => ({
        ...opt,
        correct: i === index,
      }))
    );
  };

  const handleOptionTextChange = (index: number, text: string) => {
    setOptions((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, optionText: text } : opt))
    );
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCertId) return;

    try {
      const payload: QuestionRequest = {
        certificationId: Number(selectedCertId),
        questionText,
        questionType: 'MCQ',
        difficulty,
        marks,
        active: true,
        options,
      };

      await adminApi.createQuestion(payload);
      setShowModal(false);
      setQuestionText('');
      setOptions([
        { optionLabel: 'A', optionText: '', correct: true },
        { optionLabel: 'B', optionText: '', correct: false },
        { optionLabel: 'C', optionText: '', correct: false },
        { optionLabel: 'D', optionText: '', correct: false },
      ]);
      loadQuestions();
    } catch (err) {
      console.error('Error creating question', err);
      alert('Failed to save question. Ensure all options have text.');
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await adminApi.deleteQuestion(id);
      loadQuestions();
    } catch (err) {
      console.error('Delete error', err);
      alert('Could not delete question.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Question Bank Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Build and curate question pools with multiple choice options and answer keys.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Question</span>
        </button>
      </div>

      {/* Certification Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center space-x-3">
        <label className="text-xs font-bold text-slate-700 uppercase">Certification:</label>
        <select
          value={selectedCertId}
          onChange={(e) => setSelectedCertId(e.target.value === '' ? '' : Number(e.target.value))}
          className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white"
        >
          <option value="">All Certifications</option>
          {certifications.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.name}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-400">({questions.length} Questions)</span>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading question bank...</div>
        ) : questions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            No questions found for this certification. Click "Add New Question" above to build your question bank.
          </div>
        ) : (
          questions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    Q{idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {q.certificationCode}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 uppercase">{q.difficulty}</span>
                  <span className="text-xs text-slate-400">{q.marks} Marks</span>
                </div>

                <button
                  onClick={() => handleDeleteQuestion(q.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-base font-semibold text-slate-900">{q.questionText}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {q.options?.map((opt) => (
                  <div
                    key={opt.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center space-x-3 text-xs"
                  >
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-300 flex items-center justify-center font-bold text-[10px]">
                      {opt.optionLabel}
                    </span>
                    <span className="text-slate-800">{opt.optionText}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Question Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-base font-bold text-slate-900">Add Question to Question Bank</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Question Text / Prompt
                </label>
                <textarea
                  required
                  placeholder="Enter the question stem..."
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs h-24"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Marks
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">
                  Options (Select radio for correct answer key)
                </label>
                <div className="space-y-2.5">
                  {options.map((opt, i) => (
                    <div key={opt.optionLabel} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="correctOption"
                        checked={opt.correct}
                        onChange={() => handleCorrectToggle(i)}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span className="w-6 font-bold text-xs text-slate-600">{opt.optionLabel}:</span>
                      <input
                        type="text"
                        required
                        placeholder={`Option ${opt.optionLabel} text...`}
                        value={opt.optionText}
                        onChange={(e) => handleOptionTextChange(i, e.target.value)}
                        className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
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
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBankManagement;
