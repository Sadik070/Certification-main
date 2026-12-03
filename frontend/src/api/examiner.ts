import api from './client';
import type {
  ExaminerSessionResponse,
  ExaminerSessionSummaryResponse,
  ExaminerAttemptResponse,
  ExaminerAnswerResponse,
  ExamResultResponse,
} from '../types';

export const examinerApi = {
  // Get sessions assigned to current examiner
  getMySessions: async (): Promise<ExaminerSessionResponse[]> => {
    const res = await api.get<ExaminerSessionResponse[]>('/examiner-assignments/my-sessions');
    return res.data;
  },

  // Get session overview & analytics summary
  getSessionSummary: async (examSessionId: number): Promise<ExaminerSessionSummaryResponse> => {
    const res = await api.get<ExaminerSessionSummaryResponse>(
      `/examiner-attempts/session/${examSessionId}/summary`
    );
    return res.data;
  },

  // Get all candidate attempts for a session
  getSessionAttempts: async (examSessionId: number): Promise<ExaminerAttemptResponse[]> => {
    const res = await api.get<ExaminerAttemptResponse[]>(
      `/examiner-attempts/session/${examSessionId}`
    );
    return res.data;
  },

  // Review candidate answers for an attempt
  getAttemptAnswers: async (attemptId: number): Promise<ExaminerAnswerResponse[]> => {
    const res = await api.get<ExaminerAnswerResponse[]>(`/examiner-answers/attempt/${attemptId}`);
    return res.data;
  },

  // Review candidate result for an attempt
  getAttemptResult: async (attemptId: number): Promise<ExamResultResponse> => {
    const res = await api.get<ExamResultResponse>(`/examiner-results/attempt/${attemptId}`);
    return res.data;
  },
};
