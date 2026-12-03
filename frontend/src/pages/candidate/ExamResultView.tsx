import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { candidateApi } from '../../api/candidate';
import { certificateApi } from '../../api/certificate';
import type { ExamResultResponse } from '../../types';
import Navbar from '../../components/layout/Navbar';
import {
  Award,
  CheckCircle2,
  XCircle,
  Download,
  ShieldCheck,
  RefreshCw,
  Home,
  Check,
  X,
} from 'lucide-react';

export const ExamResultView: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const parsedAttemptId = Number(attemptId);

  const [result, setResult] = useState<ExamResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [certificateId, setCertificateId] = useState<number | null>(null);

  const loadResult = () => {
    if (!parsedAttemptId) return;
    setLoading(true);

    candidateApi
      .getResult(parsedAttemptId)
      .then((data) => {
        setResult(data);
        if (data.passed && data.resultId) {
          // Attempt certificate generation or retrieval
          certificateApi
            .generateCertificate(data.resultId)
            .then((cert) => setCertificateId(cert.certificateId))
            .catch(() => {
              // May already be generated
              setCertificateId(data.resultId);
            });
        }
      })
      .catch((err) => {
        console.warn('Result pending evaluation', err);
        setResult(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadResult();
  }, [parsedAttemptId]);

  const handleDownloadCertificate = async () => {
    if (!certificateId) return;
    setDownloading(true);
    try {
      const blob = await certificateApi.downloadPdf(certificateId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${certificateId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('Download failed', err);
      alert('Could not download certificate PDF at this time.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-800">Retrieving Scorecard...</h2>
          </div>
        ) : !result ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
            <Award className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900">Exam Submitted Successfully</h2>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              Your exam attempt has been saved. The examination board is currently evaluating your answers.
            </p>

            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={loadResult}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center space-x-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check Status</span>
              </button>
              <Link
                to="/candidate"
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center space-x-1.5"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header Status Banner */}
            <div
              className={`p-8 text-center text-white ${
                result.passed
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                  : 'bg-gradient-to-r from-rose-600 to-red-600'
              }`}
            >
              <div className="inline-flex p-3 rounded-full bg-white/20 backdrop-blur-xs mb-3">
                {result.passed ? (
                  <CheckCircle2 className="w-10 h-10 text-white" />
                ) : (
                  <XCircle className="w-10 h-10 text-white" />
                )}
              </div>
              <h1 className="text-3xl font-black tracking-tight">
                {result.passed ? 'Congratulations! You Passed!' : 'Exam Not Cleared'}
              </h1>
              <p className="text-white/80 text-sm mt-1">
                Attempt #{result.attemptId} • Evaluated on{' '}
                {new Date(result.evaluatedAt).toLocaleDateString()}
              </p>
            </div>

            {/* Score Metrics Grid */}
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-2xl font-black text-slate-900">{result.percentage}%</div>
                  <div className="text-xs text-slate-500 font-semibold mt-1">Final Score</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-2xl font-black text-slate-900">
                    {result.obtainedMarks} / {result.totalMarks}
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-1">Marks Earned</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-2xl font-black text-emerald-600 flex items-center justify-center space-x-1">
                    <Check className="w-5 h-5" />
                    <span>{result.correctAnswers}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-1">Correct</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-2xl font-black text-rose-600 flex items-center justify-center space-x-1">
                    <X className="w-5 h-5" />
                    <span>{result.wrongAnswers}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-1">Wrong</div>
                </div>
              </div>

              {/* Certificate Download CTA if passed */}
              {result.passed && (
                <div className="mt-8 p-6 rounded-2xl bg-indigo-50 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="p-3 rounded-xl bg-indigo-600 text-white">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Official Certificate Ready
                      </h3>
                      <p className="text-xs text-slate-500">
                        Download your verified credential as an official signed PDF document.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleDownloadCertificate}
                    disabled={downloading}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Downloading...' : 'Download PDF Certificate'}</span>
                  </button>
                </div>
              )}

              {/* Bottom Navigation */}
              <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs">
                <Link
                  to="/candidate"
                  className="font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
                >
                  <Home className="w-4 h-4" />
                  <span>Return to Candidate Dashboard</span>
                </Link>

                <Link
                  to="/verify"
                  className="font-semibold text-indigo-600 hover:underline flex items-center space-x-1"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Public Verification Portal</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ExamResultView;
