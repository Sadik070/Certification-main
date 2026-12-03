import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { CertificationResponse } from '../../types';
import Navbar from '../../components/layout/Navbar';
import { Award, Clock, CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [certifications, setCertifications] = useState<CertificationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminApi
      .getActiveCertifications()
      .then(setCertifications)
      .catch((err) => {
        console.warn('Could not load active certifications', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = certifications.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Examination & Verification System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Empowering Careers with{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Verified Certifications
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal">
            A comprehensive, secure testing platform for candidates, examiners, and administrators.
            Take proctored exams, verify credentials, and earn industry-recognized certifications.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-100 flex items-center space-x-2 transition-all transform hover:-translate-y-0.5"
            >
              <span>Get Certified Today</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/verify"
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium shadow-xs flex items-center space-x-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verify Certificate</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Certifications Catalog Section */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Available Certifications</h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse government & industry-standard certification exams
            </p>
          </div>

          <div className="w-full md:w-72">
            <input
              type="text"
              placeholder="Search by name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse p-6"></div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
            <Award className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No active certifications found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Check back soon or sign in as an Admin to create certifications and categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cert) => (
              <div
                key={cert.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {cert.code}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      ${cert.fee}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{cert.name}</h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-3">
                    {cert.description || 'Comprehensive evaluation covering domain knowledge, practical questions, and standards.'}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{cert.examDurationMinutes} Mins</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Pass: {cert.passingPercentage}%</span>
                    </div>
                    <div className="col-span-2 text-[11px] text-slate-400 mt-1">
                      Validity: {cert.validityInMonths} Months
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    to="/register"
                    className="w-full py-2.5 px-4 rounded-xl text-center text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white transition-colors block"
                  >
                    Enroll & Take Exam
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          © {new Date().getFullYear()} Global Certification & Examination System. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
