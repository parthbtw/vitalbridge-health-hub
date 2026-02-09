import React, { createContext, useContext } from 'react';

// Demo mode: no real auth, hardcoded mock user

interface MockUser {
  id: string;
  email: string;
  user_metadata: { full_name: string };
}

interface AuthContextType {
  user: MockUser;
  session: { user: MockUser };
  loading: false;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: null }>;
  signIn: (email: string, password: string) => Promise<{ error: null }>;
  signOut: () => Promise<void>;
}

const DEMO_USER: MockUser = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'patient@demo.com',
  user_metadata: { full_name: 'Demo Patient' },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const value: AuthContextType = {
    user: DEMO_USER,
    session: { user: DEMO_USER },
    loading: false,
    signUp: async () => ({ error: null }),
    signIn: async () => ({ error: null }),
    signOut: async () => {},
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
