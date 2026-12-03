import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import type {
  CertificationResponse,
  CertificationCategoryResponse,
  CertificationRequest,
  CertificationCategoryRequest,
} from '../../types';
import { Award, FolderPlus, Plus, Trash2, X, Clock, CheckCircle2 } from 'lucide-react';

export const CertificationManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'certs' | 'categories'>('certs');
  const [certifications, setCertifications] = useState<CertificationResponse[]>([]);
  const [categories, setCategories] = useState<CertificationCategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // New Category Modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catCode, setCatCode] = useState('');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // New Certification Modal
  const [showCertModal, setShowCertModal] = useState(false);
  const [certCode, setCertCode] = useState('');
  const [certName, setCertName] = useState('');
  const [certDesc, setCertDesc] = useState('');
  const [certCatId, setCertCatId] = useState<number | ''>('');
  const [certFee, setCertFee] = useState<number>(99);
  const [certValidity, setCertValidity] = useState<number>(24);
  const [certPass, setCertPass] = useState<number>(70);
  const [certDuration, setCertDuration] = useState<number>(60);
  const [certActive, setCertActive] = useState<boolean>(true);
  const [certEligibility, setCertEligibility] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      adminApi.getCertifications().catch(() => []),
      adminApi.getCategories().catch(() => []),
    ])
      .then(([certs, cats]) => {
        setCertifications(certs);
        setCategories(cats);
        if (cats.length > 0 && certCatId === '') {
          setCertCatId(cats[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: CertificationCategoryRequest = {
        code: catCode,
        name: catName,
        description: catDesc,
        active: true,
      };
      await adminApi.createCategory(payload);
      setShowCategoryModal(false);
      setCatCode('');
      setCatName('');
      setCatDesc('');
      loadData();
    } catch (err) {
      console.error('Error creating category', err);
      alert('Failed to create category. Please check required fields.');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await adminApi.deleteCategory(id);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Could not delete category. Make sure it has no attached certifications.');
    }
  };

  const handleCreateCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (certCatId === '') return;

    try {
      const payload: CertificationRequest = {
        code: certCode,
        name: certName,
        description: certDesc,
        categoryId: Number(certCatId),
        fee: certFee,
        validityInMonths: certValidity,
        passingPercentage: certPass,
        examDurationMinutes: certDuration,
        active: certActive,
        eligibilityCriteria: certEligibility || 'Open to all registered candidates.',
      };
      await adminApi.createCertification(payload);
      setShowCertModal(false);
      setCertCode('');
      setCertName('');
      setCertDesc('');
      setCertEligibility('');
      loadData();
    } catch (err) {
      console.error('Error creating certification', err);
      alert('Failed to create certification.');
    }
  };

  const handleDeleteCertification = async (id: number) => {
    if (!confirm('Are you sure you want to delete this certification?')) return;
    try {
      await adminApi.deleteCertification(id);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Could not delete certification.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Certifications & Categories</h1>
          <p className="text-sm text-slate-500 mt-1">
            Build certification curricula, syllabus requirements, exam durations, and passing standards.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center space-x-1.5 shadow-xs cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 text-slate-500" />
            <span>New Category</span>
          </button>

          <button
            onClick={() => setShowCertModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Certification</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('certs')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'certs'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Certifications ({certifications.length})
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Categories ({categories.length})
        </button>
      </div>

      {/* Certifications Tab View */}
      {activeTab === 'certs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    {cert.code}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cert.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {cert.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    <button
                      onClick={() => handleDeleteCertification(cert.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900">{cert.name}</h3>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{cert.description}</p>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cert.examDurationMinutes} Mins</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Pass: {cert.passingPercentage}%</span>
                  </div>
                  <div className="col-span-2 text-slate-400 text-[11px]">
                    Fee: ${cert.fee} • Validity: {cert.validityInMonths} Mos
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categories Tab View */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-3.5">Code</th>
                <th className="px-6 py-3.5">Category Name</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{cat.code}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{cat.name}</td>
                  <td className="px-6 py-4 text-xs text-slate-500">{cat.description || '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-base font-bold text-slate-900">New Category</h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Category Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IT_CLOUD"
                  value={catCode}
                  onChange={(e) => setCatCode(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Architecture & DevOps"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Brief summary..."
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs h-20"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Certification Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-base font-bold text-slate-900">New Certification</h3>
              <button
                onClick={() => setShowCertModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCertification} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Certification Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AWS-SAA-C03"
                    value={certCode}
                    onChange={(e) => setCertCode(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Category
                  </label>
                  <select
                    required
                    value={certCatId}
                    onChange={(e) => setCertCatId(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Certification Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solutions Architect Associate"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Duration (Min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={certDuration}
                    onChange={(e) => setCertDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Pass (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={certPass}
                    onChange={(e) => setCertPass(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={certFee}
                    onChange={(e) => setCertFee(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Validity (Mos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={certValidity}
                    onChange={(e) => setCertValidity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Overview of syllabus and domains tested..."
                  value={certDesc}
                  onChange={(e) => setCertDesc(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs h-16"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Eligibility Criteria
                </label>
                <input
                  type="text"
                  placeholder="e.g. Completed Bachelor or Diploma"
                  value={certEligibility}
                  onChange={(e) => setCertEligibility(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCertModal(false)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl shadow-xs"
                >
                  Save Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificationManagement;
