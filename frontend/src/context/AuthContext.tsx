import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Role, AuthUser, CandidateResponse, RegisterRequest } from '../types';
import { authApi } from '../api/auth';
import { candidateApi } from '../api/candidate';

interface AuthContextType {
  user: AuthUser | null;
  candidateProfile: CandidateResponse | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshCandidateProfile: () => Promise<void>;
  setCandidateProfile: (profile: CandidateResponse | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = localStorage.getItem('auth_user');
    const token = localStorage.getItem('auth_token');
    if (savedUser && token) {
      try {
        const parsed = JSON.parse(savedUser);
        return { ...parsed, token };
      } catch {
        return null;
      }
    }
    return null;
  });

  const [candidateProfile, setCandidateProfile] = useState<CandidateResponse | null>(() => {
    const saved = localStorage.getItem('candidate_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(true);

  // Sync candidate profile whenever logged in as CANDIDATE
  const refreshCandidateProfile = async () => {
    if (!user || user.role !== 'CANDIDATE') return;
    try {
      const me = await candidateApi.getMyProfile();
      if (me) {
        setCandidateProfile(me);
        localStorage.setItem('candidate_profile', JSON.stringify(me));
        return;
      }
      // Fallback: search candidates with username or candidateCode
      const candidates = await candidateApi.searchCandidates(user.username);
      if (candidates && candidates.length > 0) {
        setCandidateProfile(candidates[0]);
        localStorage.setItem('candidate_profile', JSON.stringify(candidates[0]));
      }
    } catch (err) {
      console.warn('Could not auto-fetch candidate profile', err);
    }
  };

  useEffect(() => {
    if (user && user.role === 'CANDIDATE') {
      refreshCandidateProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const login = async (username: string, password: string): Promise<AuthUser> => {
    const res = await authApi.login({ username, password });
    const authData: AuthUser = {
      id: res.userId,
      userId: res.userId,
      username: res.username,
      role: res.role as Role,
      token: res.token,
    };
    localStorage.setItem('auth_token', res.token);
    localStorage.setItem(
      'auth_user',
      JSON.stringify({ id: res.userId, userId: res.userId, username: res.username, role: res.role })
    );
    setUser(authData);

    if (res.role === 'CANDIDATE') {
      try {
        const me = await candidateApi.getMyProfile();
        if (me) {
          setCandidateProfile(me);
          localStorage.setItem('candidate_profile', JSON.stringify(me));
        } else {
          const candidates = await candidateApi.searchCandidates(username);
          if (candidates && candidates.length > 0) {
            setCandidateProfile(candidates[0]);
            localStorage.setItem('candidate_profile', JSON.stringify(candidates[0]));
          }
        }
      } catch (e) {
        console.warn('Candidate profile lookup', e);
      }
    }

    return authData;
  };

  const register = async (payload: RegisterRequest) => {
    await authApi.register(payload);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('candidate_profile');
    setUser(null);
    setCandidateProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        candidateProfile,
        loading,
        login,
        register,
        logout,
        refreshCandidateProfile,
        setCandidateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
