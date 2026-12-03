// User Roles
export type Role = 'ADMIN' | 'CANDIDATE' | 'EXAMINER';

// Verification Statuses
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type DocumentVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

// Document Types
export type DocumentType =
  | 'ID_PROOF'
  | 'EDUCATION_CERTIFICATE'
  | 'PROFILE_PHOTO'
  | 'OTHER';

// Exam Mode & Statuses
export type ExamMode = 'ONLINE' | 'OFFLINE';
export type ExamSessionStatus = 'DRAFT' | 'SCHEDULED' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
export type ExamAttemptStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'EVALUATED';

// Questions
export type QuestionType = 'MCQ';
export type QuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

// Auth Responses & User
export interface AuthUser {
  id?: number;
  userId?: number;
  username: string;
  role: Role;
  token: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  userId?: number;
  username: string;
  role: Role;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: Role;
}

export interface AuthResponse {
  message: string;
  userId: number;
  username: string;
  email: string;
}

// Candidates
export interface CandidateResponse {
  id: number;
  userId: number;
  candidateCode: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  address?: string;
  verificationStatus: VerificationStatus;
}

export interface CandidateCreateRequest {
  userId?: number;
  candidateCode: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  address?: string;
}

export interface CandidateUpdateRequest {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  phone?: string;
  address?: string;
}

export interface DocumentResponse {
  id: number;
  candidateId: number;
  documentType: DocumentType;
  fileName: string;
  fileDownloadUri: string;
  verificationStatus: DocumentVerificationStatus;
  uploadedAt: string;
}

// Certification Category & Certification
export interface CertificationCategoryResponse {
  id: number;
  code: string;
  name: string;
  description?: string;
  active: boolean;
}

export interface CertificationCategoryRequest {
  code: string;
  name: string;
  description?: string;
  active: boolean;
}

export interface CertificationResponse {
  id: number;
  categoryId: number;
  categoryName?: string;
  code: string;
  name: string;
  description?: string;
  fee: number;
  validityInMonths: number;
  passingPercentage: number;
  examDurationMinutes: number;
  active: boolean;
  eligibilityCriteria: string;
}

export interface CertificationRequest {
  code: string;
  name: string;
  description?: string;
  categoryId: number;
  fee: number;
  validityInMonths: number;
  passingPercentage: number;
  examDurationMinutes: number;
  active: boolean;
  eligibilityCriteria: string;
}

// Questions & Options
export interface QuestionOptionResponse {
  id: number;
  optionLabel: string;
  optionText: string;
}

export interface QuestionResponse {
  id: number;
  certificationId: number;
  certificationCode: string;
  certificationName: string;
  questionText: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  active: boolean;
  options: QuestionOptionResponse[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionOptionRequest {
  optionLabel: string;
  optionText: string;
  correct: boolean;
}

export interface QuestionRequest {
  certificationId: number;
  questionText: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  active: boolean;
  options: QuestionOptionRequest[];
}

// Exam Sessions
export interface ExamSessionResponse {
  id: number;
  sessionCode: string;
  certificationId: number;
  certificationCode: string;
  certificationName: string;
  examDate: string;
  startTime: string;
  endTime: string;
  examMode: ExamMode;
  status: ExamSessionStatus;
  examCenter?: string;
  examCenterAddress?: string;
  passingMarks: number;
  maxCandidates?: number;
  maximumCandidates?: number;
}

export interface ExamSessionRequest {
  sessionCode: string;
  certificationId: number;
  examDate: string;
  startTime: string;
  endTime: string;
  examMode: ExamMode;
  examCenter?: string;
  examCenterAddress?: string;
  passingMarks: number;
  maxCandidates?: number;
  maximumCandidates?: number;
}

// Exam Session Questions
export interface ExamSessionQuestionResponse {
  id: number;
  examSessionId: number;
  questionId: number;
  questionText: string;
  questionOrder: number;
  marks: number;
}

export interface ExamSessionQuestionRequest {
  examSessionId: number;
  questionId: number;
  questionOrder: number;
}

// Assignments
export interface ExamAssignmentResponse {
  id: number;
  candidateId: number;
  candidateCode: string;
  candidateName: string;
  examSessionId: number;
  sessionCode: string;
  certificationCode: string;
  certificationName: string;
  assignedAt: string;
}

export interface ExamAssignmentRequest {
  candidateId: number;
  examSessionId: number;
}

// Candidate Taking Exam
export interface CandidateExamQuestionResponse {
  questionId: number;
  questionText: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  questionOrder: number;
  options: QuestionOptionResponse[];
}

export interface ExamAttemptResponse {
  id: number;
  candidateId: number;
  candidateCode: string;
  candidateName: string;
  examSessionId: number;
  sessionCode: string;
  certificationCode: string;
  certificationName: string;
  status: ExamAttemptStatus;
  startedAt: string;
  submittedAt?: string;
}

export interface ExamAttemptRequest {
  examSessionId: number;
}

export interface ExamAnswerRequest {
  attemptId: number;
  questionId: number;
  selectedOptionId: number;
}

export interface ExamAnswerResponse {
  id: number;
  attemptId: number;
  questionId: number;
  selectedOptionId: number;
  answeredAt: string;
}

export interface ExamSubmitRequest {
  attemptId: number;
}

export interface ExamSubmitResponse {
  attemptId: number;
  status: ExamAttemptStatus;
  submittedAt: string;
  message: string;
}

// Results & Certificates
export interface ExamResultResponse {
  resultId: number;
  attemptId: number;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  passed: boolean;
  evaluatedAt: string;
}

export interface CertificateResponse {
  certificateId: number;
  resultId: number;
  attemptId: number;
  certificateNumber: string;
  issuedAt: string;
}

export interface CertificateVerificationResponse {
  valid: boolean;
  certificateNumber: string;
  candidateName: string;
  certificationName: string;
  percentage: number;
  passed: boolean;
  issuedAt: string;
}

// Examiner Specific
export interface ExaminerSessionResponse {
  id: number;
  sessionCode: string;
  certificationId: number;
  certificationCode: string;
  certificationName: string;
  examDate: string;
  startTime: string;
  endTime: string;
  examMode: ExamMode;
  status: ExamSessionStatus;
  examCenter?: string;
  examCenterAddress?: string;
}

export interface ExaminerSessionSummaryResponse {
  sessionId: number;
  sessionCode: string;
  certificationCode: string;
  totalCandidates: number;
  inProgressAttempts: number;
  submittedAttempts: number;
  evaluatedAttempts: number;
  passedCandidates: number;
  failedCandidates: number;
  averageScore: number;
}

export interface ExaminerAttemptResponse {
  attemptId: number;
  candidateId: number;
  candidateCode: string;
  candidateName: string;
  status: ExamAttemptStatus;
  startedAt: string;
  submittedAt?: string;
}

export interface ExaminerAnswerResponse {
  questionId: number;
  questionText: string;
  selectedOptionId: number;
  selectedOptionText: string;
  correctOptionId: number;
  correctOptionText: string;
  correct: boolean;
  marksAwarded: number;
}
