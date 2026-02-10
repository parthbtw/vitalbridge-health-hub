import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AuthForm } from '@/components/auth/AuthForm';

export default function Auth() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      const redirectPath = user.email === 'doctor@demo.com' ? '/doctor' : '/dashboard';
      navigate(redirectPath, { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0 bg-slate-950" />
      <div className="absolute inset-0 overflow-hidden">
        {/* Primary orbs */}
        <div className="absolute -top-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-teal-900/40 blur-[120px] animate-[pulse_8s_ease-in-out_infinite]" />
        <div className="absolute -bottom-1/4 -right-1/4 w-[500px] h-[500px] rounded-full bg-cyan-900/30 blur-[120px] animate-[pulse_10s_ease-in-out_infinite_1s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-teal-800/20 blur-[100px] animate-[pulse_12s_ease-in-out_infinite_2s]" />
        {/* Accent orbs */}
        <div className="absolute top-1/4 right-1/3 w-[200px] h-[200px] rounded-full bg-cyan-800/15 blur-[80px] animate-[pulse_6s_ease-in-out_infinite_0.5s]" />
        <div className="absolute bottom-1/3 left-1/3 w-[250px] h-[250px] rounded-full bg-emerald-900/10 blur-[90px] animate-[pulse_9s_ease-in-out_infinite_3s]" />
      </div>

      {/* Subtle grid overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4 py-8">
        {/* Floating branding above card */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            {/* Glow behind logo */}
            <div className="absolute inset-0 rounded-2xl bg-cyan-500/20 blur-xl scale-150" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 font-bold text-2xl text-white shadow-lg shadow-cyan-500/25">
              V
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">VitalBridge AI</h1>
          <p className="text-slate-400 text-sm mt-1">Clinical Health Monitoring Platform</p>
        </div>

        {/* Glass card */}
        <AuthForm />

        {/* Footer trust signals */}
        <div className="flex items-center justify-center gap-4 mt-8 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
            AES-256 Encrypted
          </span>
          <span className="text-slate-700">|</span>
          <span>HIPAA Compliant</span>
          <span className="text-slate-700">|</span>
          <span>SOC 2 Type II</span>
        </div>
      </div>
    </div>
  );
}
