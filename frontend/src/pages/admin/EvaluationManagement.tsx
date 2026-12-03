import React, { useState } from 'react';
import { adminApi } from '../../api/admin';
import { certificateApi } from '../../api/certificate';
import { candidateApi } from '../../api/candidate';
import type { ExamResultResponse, CertificateResponse } from '../../types';
import {
  CheckCircle2,
  Award,
  Download,
  ShieldCheck,
  Search,
  Check,
  X,
  AlertCircle,
  FileText,
} from 'lucide-react';

export const EvaluationManagement: React.FC = () => {
  const [attemptIdInput, setAttemptIdInput] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<ExamResultResponse | null>(null);
  const [certificate, setCertificate] = useState<CertificateResponse | null>(null);
  const [generatingCert, setGeneratingCert] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attemptIdInput) return;

    setEvaluating(true);
    setMessage(null);
    setResult(null);
    setCertificate(null);

    const aid = Number(attemptIdInput);
    try {
      await adminApi.evaluateAttempt(aid);
      setMessage({ type: 'success', text: `Attempt #${aid} evaluated successfully!` });
      // Fetch result
      const res = await candidateApi.getResult(aid);
      setResult(res);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setMessage({
        type: 'error',
        text: msg || 'Evaluation failed. Make sure the attempt has been submitted by the candidate.',
      });
    } finally {
      setEvaluating(false);
    }
  };

  const handleFetchResultOnly = async () => {
    if (!attemptIdInput) return;
    setMessage(null);
    try {
      const res = await candidateApi.getResult(Number(attemptIdInput));
      setResult(res);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setMessage({ type: 'error', text: msg || 'No evaluated result found for this attempt ID.' });
    }
  };

  const handleGenerateCertificate = async () => {
    if (!result?.resultId) return;
    setGeneratingCert(true);
    setMessage(null);

    try {
      const cert = await certificateApi.generateCertificate(result.resultId);
      setCertificate(cert);
      setMessage({
        type: 'success',
        text: `Certificate generated: ${cert.certificateNumber}!`,
      });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setMessage({
        type: 'error',
        text: msg || 'Could not generate certificate. Candidate must have passed the examination.',
      });
    } finally {
      setGeneratingCert(false);
    }
  };

  const handleDownloadPdf = async (certId: number) => {
    setDownloading(true);
    try {
      const blob = await certificateApi.downloadPdf(certId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${certId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to download PDF.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Exam Evaluations & Certificates</h1>
        <p className="text-sm text-slate-500 mt-1">
          Trigger grading algorithms for submitted candidate attempts and issue official verifiable certificates.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl flex items-center space-x-3 text-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Evaluate Input Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-1">Evaluate Candidate Attempt</h2>
        <p className="text-xs text-slate-500 mb-4">
          Enter an Attempt ID to calculate percentage, total marks, and evaluate pass/fail criteria.
        </p>

        <form onSubmit={handleEvaluate} className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min="1"
            required
            placeholder="Enter Attempt ID (e.g. 1)"
            value={attemptIdInput}
            onChange={(e) => setAttemptIdInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />

          <div className="flex space-x-2">
            <button
              type="submit"
              disabled={evaluating}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {evaluating ? 'Evaluating...' : 'Trigger Evaluation'}
            </button>

            <button
              type="button"
              onClick={handleFetchResultOnly}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-xs transition-colors cursor-pointer"
            >
              Fetch Result
            </button>
          </div>
        </form>
      </div>

      {/* Result Card */}
      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Evaluation Result</span>
              <h3 className="text-lg font-bold text-slate-900">
                Attempt #{result.attemptId} (Result #{result.resultId})
              </h3>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                result.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {result.passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-2xl font-bold text-slate-900">{result.percentage}%</div>
              <div className="text-xs text-slate-400 mt-1">Percentage</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-2xl font-bold text-slate-900">
                {result.obtainedMarks} / {result.totalMarks}
              </div>
              <div className="text-xs text-slate-400 mt-1">Marks</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-2xl font-bold text-emerald-600 flex items-center justify-center space-x-1">
                <Check className="w-5 h-5" />
                <span>{result.correctAnswers}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">Correct</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-2xl font-bold text-rose-600 flex items-center justify-center space-x-1">
                <X className="w-5 h-5" />
                <span>{result.wrongAnswers}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">Wrong</div>
            </div>
          </div>

          {/* Certificate Generation Action */}
          {result.passed && (
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Certificate Issuance</h4>
                  <p className="text-xs text-slate-500">
                    Candidate qualified for official certificate generation
                  </p>
                </div>
              </div>

              <button
                onClick={handleGenerateCertificate}
                disabled={generatingCert}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {generatingCert ? 'Generating...' : 'Issue Certificate'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Generated Certificate Banner */}
      {certificate && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                Certificate Issued
              </span>
              <div className="text-base font-bold text-slate-900 font-mono">
                {certificate.certificateNumber}
              </div>
              <div className="text-xs text-slate-500">
                Issued At: {new Date(certificate.issuedAt).toLocaleString()}
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadPdf(certificate.certificateId)}
            disabled={downloading}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs flex items-center space-x-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Downloading...' : 'Download PDF'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default EvaluationManagement;
