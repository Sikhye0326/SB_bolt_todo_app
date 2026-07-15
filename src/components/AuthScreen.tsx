import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const fn = mode === 'login' ? signIn : signUp;
    const { error } = await fn(email.trim(), password);
    setSubmitting(false);
    if (error) setError(error);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f7f5f1] px-6 py-12">
      {/* Subtle ambient */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#e8e3da]/60 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <div className="mb-12 text-center">
          <div className="mb-3 inline-block">
            <span className="font-serif text-5xl font-medium tracking-[0.05em] text-[#1a1a1a]">
              MAISON
            </span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[#c4bfb4]" />
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#9a948a]">
              Task Atelier
            </p>
            <span className="h-px w-12 bg-[#c4bfb4]" />
          </div>
        </div>

        {/* Card */}
        <div className="rounded-sm border border-[#e0dcd3] bg-white/70 p-10 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_20px_60px_-20px_rgba(0,0,0,0.08)] backdrop-blur-sm">
          <h2 className="mb-1 font-serif text-2xl font-medium text-[#1a1a1a]">
            {mode === 'login' ? '로그인' : '회원가입'}
          </h2>
          <p className="mb-8 text-sm text-[#9a948a]">
            {mode === 'login' ? '계정에 로그인하세요' : '새 계정을 만드세요'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-xs font-medium tracking-wide text-[#6b665e]">
                이메일
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4bfb4]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-sm border border-[#e0dcd3] bg-white/60 py-3 pl-11 pr-4 text-sm text-[#1a1a1a] placeholder-[#c4bfb4] outline-none transition-all duration-300 focus:border-[#1a1a1a] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium tracking-wide text-[#6b665e]">
                비밀번호
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4bfb4]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-sm border border-[#e0dcd3] bg-white/60 py-3 pl-11 pr-11 text-sm text-[#1a1a1a] placeholder-[#c4bfb4] outline-none transition-all duration-300 focus:border-[#1a1a1a] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#c4bfb4] transition-colors hover:text-[#6b665e]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-sm border border-[#d4cfc6] bg-[#f7f5f1] px-4 py-3 text-xs text-[#8a6d3b]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-sm bg-[#1a1a1a] py-3.5 text-sm font-medium tracking-wide text-white transition-all duration-300 hover:bg-[#333] disabled:opacity-50"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  처리 중...
                </span>
              ) : mode === 'login' ? (
                '로그인'
              ) : (
                '가입하기'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError(null);
              }}
              className="text-sm text-[#6b665e] transition-colors hover:text-[#1a1a1a]"
            >
              {mode === 'login' ? '계정이 없으신가요? ' : '이미 계정이 있으신가요? '}
              <span className="underline underline-offset-4">
                {mode === 'login' ? '회원가입' : '로그인'}
              </span>
            </button>
          </div>
        </div>

        <p className="mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-[#c4bfb4]">
          Est. 2026 · Refined Task Management
        </p>
      </div>
    </div>
  );
}
