import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { candidateApi } from '../../api/candidate';
import type { DocumentType, DocumentResponse } from '../../types';
import {
  User,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  ShieldCheck,
  Clock,
} from 'lucide-react';

export const CandidateProfile: React.FC = () => {
  const { user, candidateProfile, setCandidateProfile, refreshCandidateProfile } = useAuth();

  // Profile Form State
  const [firstName, setFirstName] = useState(candidateProfile?.firstName || '');
  const [lastName, setLastName] = useState(candidateProfile?.lastName || '');
  const [candidateCode, setCandidateCode] = useState(
    candidateProfile?.candidateCode || `CND-${Date.now().toString().slice(-6)}`
  );
  const [dateOfBirth, setDateOfBirth] = useState(candidateProfile?.dateOfBirth || '');
  const [phone, setPhone] = useState(candidateProfile?.phone || '');
  const [address, setAddress] = useState(candidateProfile?.address || '');

  // Documents State
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [docType, setDocType] = useState<DocumentType>('ID_PROOF');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (candidateProfile) {
      setFirstName(candidateProfile.firstName || '');
      setLastName(candidateProfile.lastName || '');
      setCandidateCode(candidateProfile.candidateCode || '');
      setDateOfBirth(candidateProfile.dateOfBirth || '');
      setPhone(candidateProfile.phone || '');
      setAddress(candidateProfile.address || '');

      candidateApi
        .getDocuments(candidateProfile.id)
        .then(setDocuments)
        .catch(console.error);
    }
  }, [candidateProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      if (candidateProfile?.id) {
        const updated = await candidateApi.updateProfile(candidateProfile.id, {
          firstName,
          lastName,
          dateOfBirth,
          phone,
          address,
        });
        setCandidateProfile(updated);
        localStorage.setItem('candidate_profile', JSON.stringify(updated));
        setStatusMessage({ type: 'success', text: 'Candidate profile updated successfully!' });
      } else {
        // Create candidate profile
        const payload: {
          userId?: number;
          candidateCode: string;
          firstName: string;
          lastName: string;
          dateOfBirth?: string;
          phone?: string;
          address?: string;
        } = {
          candidateCode,
          firstName,
          lastName,
          dateOfBirth: dateOfBirth || undefined,
          phone: phone || undefined,
          address: address || undefined,
        };

        const resolvedUserId = user?.id || user?.userId;
        if (resolvedUserId && resolvedUserId > 0) {
          payload.userId = resolvedUserId;
        }

        const created = await candidateApi.createProfile(payload as any);
        setCandidateProfile(created);
        localStorage.setItem('candidate_profile', JSON.stringify(created));
        setStatusMessage({ type: 'success', text: 'Candidate profile registered successfully!' });
      }
      await refreshCandidateProfile();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setStatusMessage({ type: 'error', text: msg || 'Failed to save profile. Please check all fields.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateProfile?.id || !selectedFile) return;

    setUploading(true);
    setStatusMessage(null);

    try {
      const doc = await candidateApi.uploadDocument(candidateProfile.id, docType, selectedFile);
      setDocuments((prev) => [doc, ...prev]);
      setSelectedFile(null);
      setStatusMessage({ type: 'success', text: 'Document uploaded for verification successfully!' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setStatusMessage({ type: 'error', text: msg || 'Failed to upload document.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadDoc = async (docId: number, fileName: string) => {
    if (!candidateProfile?.id) return;
    try {
      const blob = await candidateApi.downloadDocument(candidateProfile.id, docId);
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

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile & KYC Verification</h1>
        <p className="text-sm text-slate-500 mt-1">
          Complete your personal details and upload identity documents to qualify for examination sessions.
        </p>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center space-x-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Personal Information Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
            <p className="text-xs text-slate-500">Official candidate identification</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Candidate Code
              </label>
              <input
                type="text"
                disabled={!!candidateProfile}
                value={candidateCode}
                onChange={(e) => setCandidateCode(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm disabled:opacity-75 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Username / Email
              </label>
              <input
                type="text"
                disabled
                value={user?.username || ''}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                First Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Alex"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mercer"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Address
            </label>
            <input
              type="text"
              placeholder="Street address, city, state, zip"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : candidateProfile ? 'Update Details' : 'Create Candidate Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* KYC Document Upload Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Verification Documents (KYC)</h2>
            <p className="text-xs text-slate-500">Government ID proofs, degrees, and profile photos</p>
          </div>
        </div>

        {candidateProfile ? (
          <form onSubmit={handleUploadDocument} className="space-y-4 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Document Type
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ID_PROOF">Government ID Proof</option>
                  <option value="EDUCATION_CERTIFICATE">Education Degree / Diploma</option>
                  <option value="PROFILE_PHOTO">Passport Photograph</option>
                  <option value="OTHER">Other Verification Document</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Select File (PDF, PNG, JPG - Max 5MB)
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Document'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 text-center mb-6">
            Please save your candidate profile details above before uploading documents.
          </div>
        )}

        {/* Uploaded Documents List */}
        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-3">Uploaded Verification Documents</h3>
          {documents.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
              No documents uploaded yet. Upload your ID proof to start the verification process.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3 sm:p-4 flex items-center justify-between hover:bg-slate-50 transition-colors gap-3"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">{doc.fileName}</div>
                      <div className="text-xs text-slate-400 capitalize">
                        {doc.documentType.toLowerCase().replace('_', ' ')} • Uploaded{' '}
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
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
                      title="Download file"
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;
