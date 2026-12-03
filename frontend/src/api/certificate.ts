import api from './client';
import type { CertificateResponse, CertificateVerificationResponse } from '../types';

export const certificateApi = {
  // Public verification of certificate
  verifyCertificate: async (certificateNumber: string): Promise<CertificateVerificationResponse> => {
    const res = await api.get<CertificateVerificationResponse>(
      `/certificates/verify/${encodeURIComponent(certificateNumber)}`
    );
    return res.data;
  },

  // Get certificate by ID
  getCertificate: async (certificateId: number): Promise<CertificateResponse> => {
    const res = await api.get<CertificateResponse>(`/certificates/${certificateId}`);
    return res.data;
  },

  // Generate certificate after passing evaluation
  generateCertificate: async (resultId: number): Promise<CertificateResponse> => {
    const res = await api.post<CertificateResponse>(`/certificates/generate/${resultId}`);
    return res.data;
  },

  // Download official certificate PDF
  downloadPdf: async (certificateId: number): Promise<Blob> => {
    const res = await api.get(`/certificates/${certificateId}/pdf`, {
      responseType: 'blob',
    });
    return res.data;
  },
};
