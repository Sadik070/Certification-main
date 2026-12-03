import React, { useState } from 'react';
import { certificateApi } from '../../api/certificate';
import type { CertificateVerificationResponse } from '../../types';
import Navbar from '../../components/layout/Navbar';
import { ShieldCheck, Search, AlertCircle, CheckCircle, Award, Calendar } from 'lucide-react';

export const VerifyCertificatePage: React.FC = () => {
  const [certNumber, setCertNumber] = useState('');
  const [result, setResult] = useState<CertificateVerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certNumber.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await certificateApi.verifyCertificate(certNumber.trim());
      setResult(data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Certificate could not be verified or does not exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-100 text-emerald-700 mb-4 shadow-xs">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Official Credential Verification
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Verify the authenticity of any certificate issued by our certified examination board.
          </p>
        </div>

        {/* Verification Search Bar */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-8">
          <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter Certificate Number (e.g. CERT-2026-XXXX)"
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify Now'}
            </button>
          </form>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center space-x-3 text-rose-700 text-sm mb-6">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <span className="font-semibold">Verification Notice:</span> {error}
            </div>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-emerald-50 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex items-center space-x-3 mb-6">
              <CheckCircle className="w-7 h-7 text-emerald-600" />
              <div>
                <span className="text-xs uppercase font-bold text-emerald-700 tracking-wider">
                  Verified Authentic Certificate
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  {result.certificateNumber}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Candidate Name</div>
                <div className="text-base font-bold text-slate-900 mt-1">{result.candidateName}</div>
              </div>

              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Certification</div>
                <div className="text-base font-bold text-indigo-700 mt-1 flex items-center space-x-1.5">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span>{result.certificationName}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Score / Status</div>
                <div className="text-base font-bold text-slate-900 mt-1 flex items-center space-x-2">
                  <span>{result.percentage}%</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    PASSED
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Issue Date</div>
                <div className="text-base font-medium text-slate-700 mt-1 flex items-center space-x-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{new Date(result.issuedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default VerifyCertificatePage;
