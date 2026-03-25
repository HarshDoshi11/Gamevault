import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

export function AuthModal() {
  const [tab, setTab] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const clearErrors = () => {
    setEmailError('');
    setPasswordError('');
    setUsernameError('');
    setGeneralError('');
  };

  const switchTab = (t) => {
    setTab(t);
    clearErrors();
    setForgotSent(false);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    clearErrors();

    if (!email.trim()) { setEmailError('Email is required'); return; }
    if (!password) { setPasswordError('Password is required'); return; }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      setGeneralError(error.message);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    clearErrors();

    if (!email.trim()) { setEmailError('Email is required'); return; }
    if (!password) { setPasswordError('Password is required'); return; }
    if (password.length < 6) { setPasswordError('Password must be at least 6 characters'); return; }
    if (!USERNAME_RE.test(username)) {
      setUsernameError('3–20 characters, letters, numbers & underscores only');
      return;
    }

    setLoading(true);

    // Check if username is taken
    const { data: existing, error: lookupErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username);

    if (lookupErr) {
      setLoading(false);
      setGeneralError(lookupErr.message);
      return;
    }

    if (existing && existing.length > 0) {
      setLoading(false);
      setUsernameError('Username already taken');
      return;
    }

    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (signUpErr) {
      setLoading(false);
      setGeneralError(signUpErr.message);
      return;
    }

    const user = signUpData?.user;
    if (user) {
      const { error: profileErr } = await supabase.from('profiles').insert({
        id: user.id,
        username,
        avatar_url: null,
      });
      if (profileErr) {
        setLoading(false);
        setGeneralError(profileErr.message);
        return;
      }
    }

    setLoading(false);
  };

  const handleForgotPassword = async () => {
    clearErrors();
    if (!email.trim()) {
      setEmailError('Enter your email first');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);
    if (error) {
      setGeneralError(error.message);
    } else {
      setForgotSent(true);
    }
  };

  const inputClass =
    'w-full bg-[rgba(12,12,30,0.8)] border border-white/12 text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-cyan-400/50 placeholder:text-white/25 transition-colors';
  const errorClass = 'text-red-400/80 text-xs mt-1.5 pl-1';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ background: 'rgba(4,4,12,0.96)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="w-full max-w-md mx-4 rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
        style={{ background: 'rgba(8,8,20,0.97)' }}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-4 text-center">
          <h1 className="font-[Syne] text-3xl font-bold text-white tracking-wider">
            GAME<span className="text-cyan-400">VAULT</span>
          </h1>
          <p className="text-white/40 text-xs mt-2 tracking-wide">Sign in to access your vault</p>
        </div>

        {/* Tabs */}
        <div className="flex mx-8 mb-6 rounded-xl overflow-hidden border border-white/10 bg-white/[0.03]">
          {['signin', 'signup'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchTab(t)}
              className={`flex-1 py-3 text-xs font-bold tracking-[0.15em] uppercase transition-colors ${
                tab === t
                  ? 'bg-cyan-500/15 text-cyan-300 border-b-2 border-cyan-400'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              {t === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Forms */}
        <div className="px-8 pb-8">
          <AnimatePresence mode="wait">
            {tab === 'signin' ? (
              <motion.form
                key="signin"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSignIn}
                className="space-y-4"
              >
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    autoFocus
                  />
                  {emailError && <p className={errorClass}>{emailError}</p>}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                  />
                  {passwordError && <p className={errorClass}>{passwordError}</p>}
                </div>

                {generalError && (
                  <p className="text-red-400/80 text-sm text-center py-1">{generalError}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-sm tracking-[0.15em] uppercase bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Sign In
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-cyan-400/60 hover:text-cyan-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                  {forgotSent && (
                    <p className="text-emerald-400/80 text-xs mt-2">
                      Password reset email sent — check your inbox.
                    </p>
                  )}
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="signup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSignUp}
                className="space-y-4"
              >
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    autoFocus
                  />
                  {emailError && <p className={errorClass}>{emailError}</p>}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputClass}
                    maxLength={20}
                  />
                  {usernameError && <p className={errorClass}>{usernameError}</p>}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                  />
                  {passwordError && <p className={errorClass}>{passwordError}</p>}
                </div>

                {generalError && (
                  <p className="text-red-400/80 text-sm text-center py-1">{generalError}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-sm tracking-[0.15em] uppercase bg-violet-500/15 border border-violet-400/40 text-violet-300 hover:bg-violet-500/25 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Account
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
