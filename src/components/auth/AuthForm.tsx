import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

export function AuthForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupFullName, setSignupFullName] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      emailSchema.parse(loginEmail);
      passwordSchema.parse(loginPassword);
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast({ variant: 'destructive', title: 'Validation Error', description: err.errors[0].message });
        return;
      }
    }
    setIsLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setIsLoading(false);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message === 'Invalid login credentials' ? 'Invalid email or password. Please try again.' : error.message,
      });
    } else {
      const redirectPath = loginEmail === 'doctor@demo.com' ? '/doctor' : '/dashboard';
      navigate(redirectPath);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      emailSchema.parse(signupEmail);
      passwordSchema.parse(signupPassword);
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast({ variant: 'destructive', title: 'Validation Error', description: err.errors[0].message });
        return;
      }
    }
    setIsLoading(true);
    const { error } = await signUp(signupEmail, signupPassword, signupFullName);
    setIsLoading(false);
    if (error) {
      if (error.message.includes('already registered')) {
        toast({ variant: 'destructive', title: 'Account Exists', description: 'An account with this email already exists. Please sign in instead.' });
      } else {
        toast({ variant: 'destructive', title: 'Signup Failed', description: error.message });
      }
    } else {
      toast({ title: 'Account Created', description: 'Please check your email to confirm your account, or sign in if email confirmation is disabled.' });
    }
  };

  const inputClasses = "w-full h-12 rounded-xl bg-slate-900/50 border border-slate-700/50 text-white placeholder:text-slate-500 px-4 text-base transition-all duration-200 focus:outline-none focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/30 focus:bg-slate-900/70";
  const labelClasses = "block text-sm font-medium text-slate-300 mb-2";

  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl shadow-black/50 p-6 sm:p-8">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white">Welcome back</h2>
        <p className="text-slate-400 text-sm mt-1">Sign in to access your health dashboard</p>
      </div>

      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-800/50 border border-slate-700/30 rounded-xl p-1 h-auto">
          <TabsTrigger 
            value="login" 
            className="rounded-lg py-2.5 text-sm font-medium text-slate-400 data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            Sign In
          </TabsTrigger>
          <TabsTrigger 
            value="signup"
            className="rounded-lg py-2.5 text-sm font-medium text-slate-400 data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            Sign Up
          </TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className={labelClasses}>Email</label>
              <input 
                id="login-email" 
                type="email" 
                placeholder="you@example.com" 
                value={loginEmail} 
                onChange={(e) => setLoginEmail(e.target.value)} 
                required 
                className={inputClasses} 
              />
            </div>
            <div>
              <label htmlFor="login-password" className={labelClasses}>Password</label>
              <input 
                id="login-password" 
                type="password" 
                placeholder="••••••••" 
                value={loginPassword} 
                onChange={(e) => setLoginPassword(e.target.value)} 
                required 
                className={inputClasses} 
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold text-base shadow-lg shadow-teal-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-lg flex items-center justify-center gap-2 min-h-[44px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </TabsContent>

        <TabsContent value="signup">
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="signup-name" className={labelClasses}>Full Name</label>
              <input 
                id="signup-name" 
                type="text" 
                placeholder="John Doe" 
                value={signupFullName} 
                onChange={(e) => setSignupFullName(e.target.value)} 
                className={inputClasses} 
              />
            </div>
            <div>
              <label htmlFor="signup-email" className={labelClasses}>Email</label>
              <input 
                id="signup-email" 
                type="email" 
                placeholder="you@example.com" 
                value={signupEmail} 
                onChange={(e) => setSignupEmail(e.target.value)} 
                required 
                className={inputClasses} 
              />
            </div>
            <div>
              <label htmlFor="signup-password" className={labelClasses}>Password</label>
              <input 
                id="signup-password" 
                type="password" 
                placeholder="••••••••" 
                value={signupPassword} 
                onChange={(e) => setSignupPassword(e.target.value)} 
                required 
                className={inputClasses} 
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold text-base shadow-lg shadow-teal-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-lg flex items-center justify-center gap-2 min-h-[44px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
