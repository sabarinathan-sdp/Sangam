import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Loader2, Send, CheckCircle2, AlertTriangle, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Public citizen intake page. No auth required.
 * POSTs to /api/complaints and surfaces the backend's guidance:
 *  - if the complaint merged into an existing incident (duplicate === true),
 *    show response.message
 *  - otherwise show a confirmation with the created incident_id
 */
export default function ReportPage() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [location, setLocation] = useState(null);
  const [locError, setLocError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const useMyLocation = () => {
    setLocError('');
    if (!('geolocation' in navigator)) {
      setLocError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => setLocError('Could not read your location. Please allow access or skip.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_text: text.trim(),
          source: 'citizen',
          lat: location?.lat ?? null,
          lon: location?.lon ?? null,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.detail || `Request failed (${res.status})`);
      setResult(body);
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const isDuplicate = result?.duplicate === true;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050a12] p-4">
      <div className="cyber-grid pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(5,10,18,0.7)_100%)]" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="glass-panel overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl">
          <div className="interactive-scan-line mb-6 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" aria-hidden="true" />

          <div className="mb-6 text-center">
            <div className="relative mx-auto mb-4 flex size-16 items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-primary/30 animate-pulse-glow" aria-hidden="true" />
              <div className="relative flex size-12 items-center justify-center rounded-full bg-primary/20 text-primary shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                <Shield className="size-6" />
              </div>
            </div>
            <h1 className="font-lexend text-2xl font-bold tracking-wider text-white">SANGAM</h1>
            <p className="mt-2 text-sm font-medium tracking-widest text-primary">Citizen Grievance Intake</p>
            <p className="mt-1 text-xs text-white/50">Coimbatore Corporation</p>
          </div>

          {result ? (
            <div className="space-y-4">
              <div
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-4',
                  result.error ? 'border-red-500/40 bg-red-500/10' : isDuplicate ? 'border-amber-500/40 bg-amber-500/10' : 'border-primary/40 bg-primary/10',
                )}
              >
                {result.error ? (
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-400" />
                ) : isDuplicate ? (
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-400" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    {result.error ? 'Submission failed' : isDuplicate ? 'Already reported' : 'Report logged'}
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    {result.error
                      ? result.error
                      : isDuplicate
                        ? result.message
                        : `Your report has been logged as Incident ${result.incident_id}.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setResult(null); setText(''); }}
                className="w-full cursor-pointer rounded-md border border-white/10 px-4 py-3 text-sm font-semibold text-white/80 hover:bg-white/5"
              >
                Report another issue
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="complaint" className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                  Describe the issue
                </label>
                <textarea
                  id="complaint"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={5}
                  required
                  placeholder="e.g. Water pipe burst near MG Road, flooding the street…"
                  className="w-full resize-none rounded-md border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-white/60">
                  <MapPin className="size-4 text-primary" />
                  {location ? (
                    <span className="font-mono">{location.lat.toFixed(4)}, {location.lon.toFixed(4)}</span>
                  ) : (
                    <span>No location set</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={useMyLocation}
                  className="cursor-pointer rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/5"
                >
                  Use my location
                </button>
              </div>
              {locError ? <p className="text-xs text-red-400">{locError}</p> : null}

              <motion.button
                type="submit"
                disabled={submitting || !text.trim()}
                whileTap={{ scale: 0.98 }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {submitting ? 'SUBMITTING…' : 'SUBMIT REPORT'}
              </motion.button>
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-4 w-full cursor-pointer text-center text-xs text-white/40 hover:text-white/70"
          >
            Officer sign in →
          </button>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-white/30">
          Your report goes straight to the triage pipeline
        </p>
      </motion.div>
    </div>
  );
}
