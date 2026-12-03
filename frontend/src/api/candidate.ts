import api from './client';
import type {
  CandidateResponse,
  CandidateCreateRequest,
  CandidateUpdateRequest,
  DocumentResponse,
  DocumentType,
  ExamAssignmentResponse,
  ExamSessionResponse,
  ExamAttemptResponse,
  CandidateExamQuestionResponse,
  ExamAnswerRequest,
  ExamAnswerResponse,
  ExamSubmitResponse,
  ExamResultResponse,
} from '../types';

export const candidateApi = {
  // Candidate Profile
  getMyProfile: async (): Promise<CandidateResponse | null> => {
    try {
      const res = await api.get<CandidateResponse>('/candidates/me');
      return res.data || null;
    } catch {
      return null;
    }
  },

  createProfile: async (payload: CandidateCreateRequest): Promise<CandidateResponse> => {
    const res = await api.post<CandidateResponse>('/candidates', payload);
    return res.data;
  },

  getProfile: async (id: number): Promise<CandidateResponse> => {
    const res = await api.get<CandidateResponse>(`/candidates/${id}`);
    return res.data;
  },

  updateProfile: async (id: number, payload: CandidateUpdateRequest): Promise<CandidateResponse> => {
    const res = await api.put<CandidateResponse>(`/candidates/${id}`, payload);
    return res.data;
  },

  searchCandidates: async (search?: string): Promise<CandidateResponse[]> => {
    const params = search ? { search } : {};
    const res = await api.get<CandidateResponse[]>('/candidates', { params });
    return res.data;
  },

  // Candidate Documents
  getDocuments: async (candidateId: number): Promise<DocumentResponse[]> => {
    const res = await api.get<DocumentResponse[]>(`/candidates/${candidateId}/documents`);
    return res.data;
  },

  uploadDocument: async (
    candidateId: number,
    documentType: DocumentType,
    file: File
  ): Promise<DocumentResponse> => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('file', file);

    const res = await api.post<DocumentResponse>(`/candidates/${candidateId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  downloadDocument: async (candidateId: number, documentId: number): Promise<Blob> => {
    const res = await api.get(`/candidates/${candidateId}/documents/${documentId}/download`, {
      responseType: 'blob',
    });
    return res.data;
  },

  // Exam Sessions & Enrollment
  getAvailableSessions: async (): Promise<ExamSessionResponse[]> => {
    const res = await api.get<ExamSessionResponse[]>('/exam-sessions');
    return res.data;
  },

  enrollInSession: async (examSessionId: number): Promise<ExamAssignmentResponse> => {
    const res = await api.post<ExamAssignmentResponse>(`/exam-assignments/enroll/${examSessionId}`);
    return res.data;
  },

  // Exam Assignments
  getAssignments: async (candidateId: number): Promise<ExamAssignmentResponse[]> => {
    const res = await api.get<ExamAssignmentResponse[]>(`/exam-assignments/candidate/${candidateId}`);
    return res.data;
  },

  // Live Exam Actions
  startExam: async (examSessionId: number): Promise<ExamAttemptResponse> => {
    const res = await api.post<ExamAttemptResponse>('/exam-attempts/start', { examSessionId });
    return res.data;
  },

  getQuestions: async (attemptId: number): Promise<CandidateExamQuestionResponse[]> => {
    const res = await api.get<CandidateExamQuestionResponse[]>(`/exam-attempts/${attemptId}/questions`);
    return res.data;
  },

  saveAnswer: async (payload: ExamAnswerRequest): Promise<ExamAnswerResponse> => {
    const res = await api.post<ExamAnswerResponse>('/exam-answers', payload);
    return res.data;
  },

  submitExam: async (attemptId: number): Promise<ExamSubmitResponse> => {
    const res = await api.post<ExamSubmitResponse>('/exam-attempts/submit', { attemptId });
    return res.data;
  },

  getResult: async (attemptId: number): Promise<ExamResultResponse> => {
    const res = await api.get<ExamResultResponse>(`/exam-results/attempt/${attemptId}`);
    return res.data;
  },
};
