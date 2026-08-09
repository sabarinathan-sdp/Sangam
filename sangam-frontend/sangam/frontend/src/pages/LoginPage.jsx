import { useState, lazy, Suspense, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { WebGLFallback } from '@/components/3d/WebGLFallback';
import { Shield, Eye, EyeOff, Loader2, CheckCircle2, Lock, Radar, KeyRound, Cpu, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const LoginSphere = lazy(() => import('@/components/3d/LoginSphere').then(m => ({ default: m.LoginSphere })));

// Auth stages with display text and descriptive helper
const AUTH_STAGES = {
  connecting: {
    text: 'ESTABLISHING SECURE CONNECTION',
    progress: 20,
    helper: 'Negotiating encrypted uplink to the SANGAM command core',
    icon: Radar,
  },
  verifying: {
    text: 'VERIFYING OFFICER CREDENTIALS',
    progress: 50,
    helper: 'Cross-checking identity against the ward registry',
    icon: KeyRound,
  },
  establishing: {
    text: 'LOADING WARD ASSIGNMENTS',
    progress: 80,
    helper: 'Binding your session to North Zone operations',
    icon: Cpu,
  },
  granted: {
    text: 'ACCESS GRANTED',
    progress: 100,
    helper: 'Welcome back, Officer — entering the Command Center',
    icon: BadgeCheck,
  },
};

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [stage, setStage] = useState(null);
  const [error, setError] = useState('');
  const [isWebGLSupported] = useState(hasWebGLSupport());

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Credentials required');
      setTimeout(() => setError(''), 1000);
      return;
    }

    setStage('connecting');
    await new Promise((r) => setTimeout(r, 600));
    setStage('verifying');

    try {
      await login(email, password);
      setStage('establishing');
      await new Promise((r) => setTimeout(r, 600));
      setStage('granted');
      // Brief success pause so the "ACCESS GRANTED" state is legible
      await new Promise((r) => setTimeout(r, 900));
      navigate('/dashboard');
    } catch (err) {
      setStage(null);
      setError('Invalid credentials');
      setTimeout(() => setError(''), 1000);
    }
  };

  if (isAuthenticated) return null;

  const stageIdx = stage ? Object.keys(AUTH_STAGES).indexOf(stage) : -1;
  const stageKeys = Object.keys(AUTH_STAGES);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050a12]">
      {/* Animated grid overlay */}
      <div className="cyber-grid pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      {/* Radial vignette for depth */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(5,10,18,0.7)_100%)]" aria-hidden="true" />

      <div className="absolute inset-0 z-0">
        <Suspense fallback={<WebGLFallback />}>
          {isWebGLSupported ? (
            <LoginSphere intensity={stage ? 'accelerated' : 'normal'} />
          ) : (
            <WebGLFallback />
          )}
        </Suspense>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md p-6 sm:p-8"
      >
        <div className="glass-panel relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl">
          {/* Animated top scan line */}
          <div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-primary/10 to-transparent" aria-hidden="true" />

          <div className="mb-8 text-center">
            <motion.div
              animate={{ scale: stage ? [1, 1.06, 1] : 1 }}
              transition={{ duration: 0.6 }}
              className="relative mx-auto mb-4 flex size-16 items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full border border-primary/30 animate-pulse-glow" aria-hidden="true" />
              <div className="relative flex size-12 items-center justify-center rounded-full bg-primary/20 text-primary shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                <Shield className="size-6" />
              </div>
            </motion.div>
            <h1 className="font-lexend text-2xl font-bold tracking-wider text-white">SANGAM</h1>
            <p className="mt-2 text-sm font-medium tracking-widest text-primary">Municipal Grievance Triage Platform</p>
            <p className="mt-1 text-xs text-white/50">Officer Console · Coimbatore Corporation</p>
          </div>

          {!stage ? (
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* Email */}
              <div className="group relative">
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="peer w-full border-b border-white/20 bg-transparent px-0 py-2.5 text-sm text-white placeholder-transparent focus:border-primary focus:outline-none transition-colors"
                  placeholder="Email"
                  autoComplete="username"
                />
                <label
                  htmlFor="email"
                  className="pointer-events-none absolute left-0 top-2.5 origin-[0] -translate-y-6 scale-75 text-sm text-white/50 transition-all peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-primary"
                >
                  Officer Email
                </label>
                <span className="absolute -bottom-px left-0 h-px w-0 bg-primary transition-all duration-300 group-focus-within:w-full" aria-hidden="true" />
              </div>

              {/* Password */}
              <div className="group relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="peer w-full border-b border-white/20 bg-transparent px-0 py-2.5 text-sm text-white placeholder-transparent focus:border-primary focus:outline-none pr-10 transition-colors"
                  placeholder="Password"
                  autoComplete="current-password"
                />
                <label
                  htmlFor="password"
                  className="pointer-events-none absolute left-0 top-2.5 origin-[0] -translate-y-6 scale-75 text-sm text-white/50 transition-all peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-primary"
                >
                  Security Key
                </label>
                <span className="absolute -bottom-px left-0 h-px w-0 bg-primary transition-all duration-300 group-focus-within:w-full" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-2.5 text-white/50 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              {/* Remember me */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="size-4 rounded border-white/20 bg-black/50 accent-primary"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-white/70">
                  Remember secure session
                </label>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all hover:bg-primary/90 hover:shadow-[0_0_25px_rgba(34,197,94,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {error ? error : (
                    <>
                      <Lock className="size-4" />
                      INITIALIZE UPLINK
                    </>
                  )}
                </span>
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-2"
            >
              {/* Sequential auth checklist */}
              <div className="mb-6 space-y-3">
                {stageKeys.map((key, i) => {
                  const s = AUTH_STAGES[key];
                  const isDone = i < stageIdx;
                  const isActive = i === stageIdx;
                  const Icon = s.icon;
                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className={cn(
                        'flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-all',
                        isActive && 'border-primary/40 bg-primary/10',
                        isDone && 'border-white/10 bg-white/5 opacity-70'
                      )}
                    >
                      <div className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full',
                        isDone ? 'bg-primary text-primary-foreground' : isActive ? 'bg-primary/20 text-primary' : 'bg-white/5 text-white/30'
                      )}>
                        {isDone ? <CheckCircle2 className="size-4" /> : isActive ? <Icon className="size-4 animate-pulse" /> : <Icon className="size-4" />}
                      </div>
                      <div className="flex-1">
                        <p className={cn('text-xs font-semibold tracking-wider', isActive ? 'text-primary' : isDone ? 'text-white/70' : 'text-white/30')}>
                          {s.text}
                        </p>
                        {isActive && (
                          <motion.p
                            key={`helper-${key}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-[10px] text-white/50"
                          >
                            {s.helper}
                          </motion.p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${AUTH_STAGES[stage].progress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-primary shadow-[0_0_10px_rgba(34,197,94,0.8)]"
                />
              </div>

              {stage === 'granted' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 flex items-center justify-center gap-2 text-primary"
                >
                  <BadgeCheck className="size-5" />
                  <span className="font-mono text-xs tracking-widest">WELCOME TO THE COMMAND CENTER</span>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>

        {/* Footer blurb */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-white/30"
        >
          Secured channel · AES-256 · Zero-trust session
        </motion.p>
      </motion.div>

      <AnimatePresence>{/* place for potential exit transitions */}</AnimatePresence>
    </div>
  );
}

