import React, { useEffect, useState } from 'react';
import { Aperture, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Studio Admin Login | CAPTURES BY VAMSHI';
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your administrator email and password.');
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-ivory-100 flex flex-col justify-center px-5 py-12">
      <div className="max-w-md w-full mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-ivory-400 hover:text-gold-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>

          <div className="h-12 w-12 mx-auto rounded-full border border-gold-400/50 bg-charcoal-900 flex items-center justify-center text-gold-400">
            <Aperture className="w-5 h-5" />
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl tracking-wide text-ivory-100">
            CAPTURES BY VAMSHI
          </h1>
          <p className="text-xs uppercase tracking-widest2 text-gold-400">
            Authorized Studio Control Room
          </p>
        </div>

        <form onSubmit={handleSubmit} className="luxury-card p-7 sm:p-9 space-y-5 border-gold-500/25">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="luxury-label" htmlFor="admin-email">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kommuvamshi4@gmail.com"
              className="luxury-input"
            />
          </div>

          <div>
            <label className="luxury-label" htmlFor="admin-password">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your studio password"
                className="luxury-input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory-400 hover:text-ivory-100"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-luxury-gold w-full">
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Signing In...' : 'Enter Studio Dashboard'}</span>
          </button>

          <p className="text-[11px] text-center text-ivory-400/80 pt-2">
            Protected by encrypted session cookies and role-based access control.
          </p>
        </form>
      </div>
    </div>
  );
}
