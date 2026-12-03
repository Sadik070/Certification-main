import api from './client';
import type {
  CandidateResponse,
  VerificationStatus,
  DocumentVerificationStatus,
  DocumentResponse,
  CertificationCategoryResponse,
  CertificationCategoryRequest,
  CertificationResponse,
  CertificationRequest,
  QuestionResponse,
  QuestionRequest,
  ExamSessionResponse,
  ExamSessionRequest,
  ExamSessionStatus,
  ExamSessionQuestionResponse,
  ExamSessionQuestionRequest,
  ExamAssignmentResponse,
  ExamAssignmentRequest,
} from '../types';

export const adminApi = {
  // Candidates & KYC
  getCandidates: async (search?: string, verificationStatus?: VerificationStatus): Promise<CandidateResponse[]> => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (verificationStatus) params.verificationStatus = verificationStatus;
    const res = await api.get<CandidateResponse[]>('/candidates', { params });
    return res.data;
  },

  deleteCandidate: async (id: number): Promise<void> => {
    await api.delete(`/candidates/${id}`);
  },

  updateCandidateVerification: async (
    candidateId: number,
    verificationStatus: VerificationStatus
  ): Promise<CandidateResponse> => {
    const res = await api.patch<CandidateResponse>(`/candidates/${candidateId}/verification`, {
      verificationStatus,
    });
    return res.data;
  },

  getCandidateDocuments: async (candidateId: number): Promise<DocumentResponse[]> => {
    const res = await api.get<DocumentResponse[]>(`/candidates/${candidateId}/documents`);
    return res.data;
  },

  updateDocumentVerification: async (
    candidateId: number,
    documentId: number,
    verificationStatus: DocumentVerificationStatus
  ): Promise<DocumentResponse> => {
    const res = await api.patch<DocumentResponse>(
      `/candidates/${candidateId}/documents/${documentId}/verification`,
      { verificationStatus }
    );
    return res.data;
  },

  // Certification Categories
  getCategories: async (): Promise<CertificationCategoryResponse[]> => {
    const res = await api.get<CertificationCategoryResponse[]>('/certification-categories');
    return res.data;
  },

  createCategory: async (payload: CertificationCategoryRequest): Promise<CertificationCategoryResponse> => {
    const res = await api.post<CertificationCategoryResponse>('/certification-categories', payload);
    return res.data;
  },

  updateCategory: async (id: number, payload: CertificationCategoryRequest): Promise<CertificationCategoryResponse> => {
    const res = await api.put<CertificationCategoryResponse>(`/certification-categories/${id}`, payload);
    return res.data;
  },

  deleteCategory: async (id: number): Promise<void> => {
    await api.delete(`/certification-categories/${id}`);
  },

  // Certifications
  getCertifications: async (): Promise<CertificationResponse[]> => {
    const res = await api.get<CertificationResponse[]>('/certifications');
    return res.data;
  },

  getActiveCertifications: async (): Promise<CertificationResponse[]> => {
    const res = await api.get<CertificationResponse[]>('/certifications/active');
    return res.data;
  },

  getCertificationById: async (id: number): Promise<CertificationResponse> => {
    const res = await api.get<CertificationResponse>(`/certifications/${id}`);
    return res.data;
  },

  createCertification: async (payload: CertificationRequest): Promise<CertificationResponse> => {
    const res = await api.post<CertificationResponse>('/certifications', payload);
    return res.data;
  },

  updateCertification: async (id: number, payload: CertificationRequest): Promise<CertificationResponse> => {
    const res = await api.put<CertificationResponse>(`/certifications/${id}`, payload);
    return res.data;
  },

  deleteCertification: async (id: number): Promise<void> => {
    await api.delete(`/certifications/${id}`);
  },

  // Question Bank
  getQuestions: async (): Promise<QuestionResponse[]> => {
    const res = await api.get<QuestionResponse[]>('/questions');
    return res.data;
  },

  getQuestionsByCertification: async (certificationId: number): Promise<QuestionResponse[]> => {
    const res = await api.get<QuestionResponse[]>(`/questions/certification/${certificationId}`);
    return res.data;
  },

  createQuestion: async (payload: QuestionRequest): Promise<QuestionResponse> => {
    const res = await api.post<QuestionResponse>('/questions', payload);
    return res.data;
  },

  updateQuestion: async (id: number, payload: QuestionRequest): Promise<QuestionResponse> => {
    const res = await api.put<QuestionResponse>(`/questions/${id}`, payload);
    return res.data;
  },

  deleteQuestion: async (id: number): Promise<void> => {
    await api.delete(`/questions/${id}`);
  },

  // Exam Sessions
  getSessions: async (): Promise<ExamSessionResponse[]> => {
    const res = await api.get<ExamSessionResponse[]>('/exam-sessions');
    return res.data;
  },

  getSessionById: async (id: number): Promise<ExamSessionResponse> => {
    const res = await api.get<ExamSessionResponse>(`/exam-sessions/${id}`);
    return res.data;
  },

  createSession: async (payload: ExamSessionRequest): Promise<ExamSessionResponse> => {
    const res = await api.post<ExamSessionResponse>('/exam-sessions', payload);
    return res.data;
  },

  updateSession: async (id: number, payload: ExamSessionRequest): Promise<ExamSessionResponse> => {
    const res = await api.put<ExamSessionResponse>(`/exam-sessions/${id}`, payload);
    return res.data;
  },

  updateSessionStatus: async (id: number, status: ExamSessionStatus): Promise<ExamSessionResponse> => {
    const res = await api.patch<ExamSessionResponse>(`/exam-sessions/${id}/status`, { status });
    return res.data;
  },

  deleteSession: async (id: number): Promise<void> => {
    await api.delete(`/exam-sessions/${id}`);
  },

  // Session Question Allocation
  getSessionQuestions: async (sessionId: number): Promise<ExamSessionQuestionResponse[]> => {
    const res = await api.get<ExamSessionQuestionResponse[]>(`/exam-session-questions/exam-session/${sessionId}`);
    return res.data;
  },

  assignQuestionToSession: async (payload: ExamSessionQuestionRequest): Promise<ExamSessionQuestionResponse> => {
    const res = await api.post<ExamSessionQuestionResponse>('/exam-session-questions', payload);
    return res.data;
  },

  removeQuestionFromSession: async (sessionQuestionId: number): Promise<void> => {
    await api.delete(`/exam-session-questions/${sessionQuestionId}`);
  },

  // Candidate Exam Assignment
  assignCandidateToSession: async (payload: ExamAssignmentRequest): Promise<ExamAssignmentResponse> => {
    const res = await api.post<ExamAssignmentResponse>('/exam-assignments', payload);
    return res.data;
  },

  getSessionCandidateAssignments: async (sessionId: number): Promise<ExamAssignmentResponse[]> => {
    const res = await api.get<ExamAssignmentResponse[]>(`/exam-assignments/exam-session/${sessionId}`);
    return res.data;
  },

  removeCandidateAssignment: async (assignmentId: number): Promise<void> => {
    await api.delete(`/exam-assignments/${assignmentId}`);
  },

  // Examiner Assignment
  assignExaminerToSession: async (examinerId: number, examSessionId: number): Promise<unknown> => {
    const res = await api.post('/examiner-assignments', null, {
      params: { examinerId, examSessionId },
    });
    return res.data;
  },

  getSessionExaminers: async (examSessionId: number): Promise<unknown[]> => {
    const res = await api.get<unknown[]>(`/examiner-assignments/session/${examSessionId}`);
    return res.data;
  },

  removeExaminerFromSession: async (examinerId: number, examSessionId: number): Promise<void> => {
    await api.delete('/examiner-assignments', {
      params: { examinerId, examSessionId },
    });
  },

  getActiveExaminers: async (): Promise<{ id: number; username: string; email: string }[]> => {
    const res = await api.get<{ id: number; username: string; email: string }[]>('/examiners/active');
    return res.data;
  },

  // Evaluation & Results
  evaluateAttempt: async (attemptId: number): Promise<unknown> => {
    const res = await api.post(`/exam-evaluations/${attemptId}`);
    return res.data;
  },
};
