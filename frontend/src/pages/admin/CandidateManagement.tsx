import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import { candidateApi } from '../../api/candidate';
import type { CandidateResponse, DocumentResponse, VerificationStatus } from '../../types';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  X,
  ShieldCheck,
  AlertCircle,
  Trash2,
} from 'lucide-react';

export const CandidateManagement: React.FC = () => {
  const [candidates, setCandidates] = useState<CandidateResponse[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | ''>('');
  const [loading, setLoading] = useState(true);

  // Document Inspection Modal State
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);

  const loadCandidates = () => {
    setLoading(true);
    adminApi
      .getCandidates(search || undefined, (statusFilter as VerificationStatus) || undefined)
      .then(setCandidates)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCandidates();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadCandidates();
  };

  const handleUpdateStatus = async (id: number, status: VerificationStatus) => {
    try {
      await adminApi.updateCandidateVerification(id, status);
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, verificationStatus: status } : c))
      );
      if (selectedCandidate && selectedCandidate.id === id) {
        setSelectedCandidate((prev) => (prev ? { ...prev, verificationStatus: status } : null));
      }
    } catch (err) {
      console.error('Failed to update candidate verification', err);
      alert('Error updating status');
    }
  };

  const handleOpenDocs = (c: CandidateResponse) => {
    setSelectedCandidate(c);
    setDocsLoading(true);
    adminApi
      .getCandidateDocuments(c.id)
      .then(setDocuments)
      .catch(() => setDocuments([]))
      .finally(() => setDocsLoading(false));
  };

  const handleVerifyDocument = async (docId: number, status: 'VERIFIED' | 'REJECTED') => {
    if (!selectedCandidate) return;
    try {
      await adminApi.updateDocumentVerification(selectedCandidate.id, docId, status);
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, verificationStatus: status } : d))
      );
    } catch (err) {
      console.error('Doc verify error', err);
    }
  };

  const handleDownloadDoc = async (docId: number, fileName: string) => {
    if (!selectedCandidate) return;
    try {
      const blob = await candidateApi.downloadDocument(selectedCandidate.id, docId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('Download error', err);
    }
  };

  const handleDeleteCandidate = async (candidateId: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete candidate "${name}"? This action cannot be undone.`)) return;
    try {
      await adminApi.deleteCandidate(candidateId);
      loadCandidates();
    } catch (err: any) {
      console.error('Candidate delete error', err);
      alert(err.response?.data?.message || 'Failed to delete candidate.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate & KYC Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review registered candidates, verify uploaded identity proofs, and authorize examination access.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search candidates by code, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </form>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | '')}
            className="w-full sm:w-48 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Verification Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading candidate records...</div>
        ) : candidates.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No candidate records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-3.5">Candidate Code</th>
                  <th className="px-6 py-3.5">Full Name</th>
                  <th className="px-6 py-3.5">Phone / Contact</th>
                  <th className="px-6 py-3.5">KYC Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-800">
                      {c.candidateCode}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {c.firstName} {c.lastName}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {c.phone || 'No phone'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          c.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.verificationStatus === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.verificationStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenDocs(c)}
                        className="px-3 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                      >
                        Inspect Docs
                      </button>

                      {c.verificationStatus !== 'VERIFIED' && (
                        <button
                          onClick={() => handleUpdateStatus(c.id, 'VERIFIED')}
                          title="Approve KYC"
                          className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                      )}

                      {c.verificationStatus !== 'REJECTED' && (
                        <button
                          onClick={() => handleUpdateStatus(c.id, 'REJECTED')}
                          title="Reject KYC"
                          className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteCandidate(c.id, `${c.firstName} ${c.lastName}`)}
                        title="Delete Candidate"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Document Inspection Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  KYC Documents: {selectedCandidate.firstName} {selectedCandidate.lastName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Code: {selectedCandidate.candidateCode}
                </p>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {docsLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading documents...</div>
            ) : documents.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                Candidate has not uploaded any verification documents yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:bg-slate-50 transition-colors gap-3"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{doc.fileName}</div>
                        <div className="text-xs text-slate-400 capitalize">
                          {doc.documentType.toLowerCase().replace('_', ' ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          doc.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : doc.verificationStatus === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {doc.verificationStatus}
                      </span>

                      <button
                        onClick={() => handleDownloadDoc(doc.id, doc.fileName)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                        title="Download Document"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleVerifyDocument(doc.id, 'VERIFIED')}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        title="Approve Document"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleVerifyDocument(doc.id, 'REJECTED')}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Reject Document"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
              <div className="space-x-2">
                <button
                  onClick={() => handleUpdateStatus(selectedCandidate.id, 'VERIFIED')}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Approve Candidate KYC
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedCandidate.id, 'REJECTED')}
                  className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Reject Candidate KYC
                </button>
              </div>

              <button
                onClick={() => setSelectedCandidate(null)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateManagement;
