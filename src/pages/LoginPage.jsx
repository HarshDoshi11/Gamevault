import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { Loader2, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

/* ── Floating particle field (canvas-based, performant) ── */
function ParticleField() {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const mouse = useRef({ x: -1000, y: -1000 });
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const PARTICLE_COUNT = 80;
    const CONNECTION_DISTANCE = 140;
    const MOUSE_RADIUS = 200;

    // Initialize particles
    particles.current = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.2,
      hue: Math.random() > 0.5 ? 190 : 260, // cyan or violet
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      mouse.current = { x: -1000, y: -1000 };
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    function animate() {
      ctx.clearRect(0, 0, w, h);
      const pts = particles.current;
      const mx = mouse.current.x;
      const my = mouse.current.y;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];

        // Mouse interaction — particles gently push away
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS && dist > 0) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * 0.015;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        // Apply velocity with damping
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.998;
        p.vy *= 0.998;

        // Wrap around edges
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.opacity})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const cx = p.x - q.x;
          const cy = p.y - q.y;
          const cd = Math.sqrt(cx * cx + cy * cy);
          if (cd < CONNECTION_DISTANCE) {
            const alpha = (1 - cd / CONNECTION_DISTANCE) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `hsla(210, 60%, 60%, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}

/* ── Animated vault ring SVG ── */
function VaultRing() {
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(85vw, 700px)',
        height: 'min(85vw, 700px)',
        zIndex: 0,
        opacity: 0.07,
        pointerEvents: 'none',
      }}
    >
      <svg viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Outer ring */}
        <circle cx="200" cy="200" r="190" stroke="url(#ring1)" strokeWidth="0.5" opacity="0.8">
          <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="120s" repeatCount="indefinite" />
        </circle>
        {/* Middle ring with dashes */}
        <circle cx="200" cy="200" r="160" stroke="url(#ring2)" strokeWidth="0.8" strokeDasharray="8 12" opacity="0.6">
          <animateTransform attributeName="transform" type="rotate" from="360 200 200" to="0 200 200" dur="90s" repeatCount="indefinite" />
        </circle>
        {/* Inner ring */}
        <circle cx="200" cy="200" r="130" stroke="url(#ring1)" strokeWidth="0.3" strokeDasharray="4 20" opacity="0.4">
          <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="60s" repeatCount="indefinite" />
        </circle>
        {/* Tick marks */}
        {Array.from({ length: 36 }, (_, i) => {
          const angle = (i * 10 * Math.PI) / 180;
          const x1 = 200 + 185 * Math.cos(angle);
          const y1 = 200 + 185 * Math.sin(angle);
          const x2 = 200 + (i % 3 === 0 ? 175 : 180) * Math.cos(angle);
          const y2 = 200 + (i % 3 === 0 ? 175 : 180) * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(0,212,255,0.5)"
              strokeWidth={i % 3 === 0 ? 1 : 0.5}
            />
          );
        })}
        <defs>
          <linearGradient id="ring1" x1="0" y1="0" x2="400" y2="400">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="50%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#00d4ff" />
          </linearGradient>
          <linearGradient id="ring2" x1="400" y1="0" x2="0" y2="400">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#00d4ff" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ── Styled input ── */
function FormInput({ icon, type, placeholder, value, onChange, error, suffix, autoFocus }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 14 }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          background: focused ? 'rgba(0,212,255,0.04)' : 'rgba(255,255,255,0.03)',
          border: `1px solid ${error ? 'rgba(248,113,113,0.5)' : focused ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
          borderRadius: 12,
          transition: 'all 0.3s ease',
          boxShadow: focused ? '0 0 20px rgba(0,212,255,0.08)' : 'none',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 14,
            color: focused ? 'rgba(0,212,255,0.7)' : 'rgba(255,255,255,0.25)',
            transition: 'color 0.3s ease',
            display: 'flex',
          }}
        >
          {icon}
        </span>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus={autoFocus}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#fff',
            fontSize: 13,
            padding: '13px 40px 13px 40px',
            fontFamily: "'Syne', sans-serif",
            letterSpacing: '0.02em',
          }}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: 12, display: 'flex' }}>{suffix}</span>
        )}
      </div>
      {error && (
        <p style={{ color: 'rgba(248,113,113,0.85)', fontSize: 11, marginTop: 4, paddingLeft: 4 }}>
          {error}
        </p>
      )}
    </div>
  );
}

/* ── Main Login Page ── */
export function LoginPage() {
  const [tab, setTab] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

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

  const triggerShake = () => setShakeKey((k) => k + 1);

  const handleSignIn = async (e) => {
    e.preventDefault();
    clearErrors();
    if (!email.trim()) { setEmailError('Email is required'); triggerShake(); return; }
    if (!password) { setPasswordError('Password is required'); triggerShake(); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) { setGeneralError(error.message); triggerShake(); }
    else setSuccess(true);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    clearErrors();
    if (!email.trim()) { setEmailError('Email is required'); triggerShake(); return; }
    if (!USERNAME_RE.test(username)) {
      setUsernameError('3–20 chars: letters, numbers & underscores');
      triggerShake(); return;
    }
    if (!password || password.length < 6) {
      setPasswordError('Min 6 characters');
      triggerShake(); return;
    }
    setLoading(true);
    const { data: existing, error: lookupErr } = await supabase
      .from('profiles').select('id').eq('username', username);
    if (lookupErr) { setLoading(false); setGeneralError(lookupErr.message); triggerShake(); return; }
    if (existing && existing.length > 0) {
      setLoading(false); setUsernameError('Username already taken'); triggerShake(); return;
    }
    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({ email: email.trim(), password });
    if (signUpErr) { setLoading(false); setGeneralError(signUpErr.message); triggerShake(); return; }
    const user = signUpData?.user;
    if (user) {
      const { error: profileErr } = await supabase.from('profiles').insert({ id: user.id, username, avatar_url: null });
      if (profileErr) { setLoading(false); setGeneralError(profileErr.message); triggerShake(); return; }
    }
    setLoading(false);
    setSuccess(true);
  };

  const handleForgotPassword = async () => {
    clearErrors();
    if (!email.trim()) { setEmailError('Enter your email first'); triggerShake(); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);
    if (error) { setGeneralError(error.message); triggerShake(); }
    else setForgotSent(true);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap');

        @keyframes login-shake {
          0%,100% { transform: translateX(0); }
          15% { transform: translateX(-6px); }
          30% { transform: translateX(6px); }
          45% { transform: translateX(-4px); }
          60% { transform: translateX(4px); }
          75% { transform: translateX(-2px); }
          90% { transform: translateX(2px); }
        }
        .auth-shake { animation: login-shake 0.45s ease; }

        @keyframes glow-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }

        @keyframes float-up {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          fontFamily: "'Syne', sans-serif",
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at 50% 40%, rgba(10,12,28,1) 0%, rgba(5,5,10,1) 70%)',
        }}
      >
        {/* Particle field */}
        <ParticleField />

        {/* Vault ring decoration */}
        <VaultRing />

        {/* Top/bottom gradient bands */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 200,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)',
          zIndex: 2, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 200,
          background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
          zIndex: 2, pointerEvents: 'none',
        }} />

        {/* Center form card */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  style={{
                    width: 380,
                    maxWidth: '90vw',
                    background: 'rgba(8,8,20,0.85)',
                    backdropFilter: 'blur(40px)',
                    WebkitBackdropFilter: 'blur(40px)',
                    border: '1px solid rgba(0,212,255,0.2)',
                    borderRadius: 20,
                    padding: '56px 32px',
                    textAlign: 'center',
                    boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(0,212,255,0.06)',
                  }}
                >
                  <motion.div
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      border: '2px solid rgba(0,212,255,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                      boxShadow: '0 0 30px rgba(0,212,255,0.2)',
                    }}
                  >
                    <span style={{ fontSize: 24, color: '#00d4ff' }}>✓</span>
                  </motion.div>
                  <div style={{
                    fontWeight: 800,
                    fontSize: 18,
                    letterSpacing: '0.15em',
                    color: '#00d4ff',
                    marginBottom: 6,
                    textTransform: 'uppercase',
                  }}>
                    Access Granted
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, letterSpacing: '0.1em' }}>
                    Loading your vault…
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  style={{
                    width: 380,
                    maxWidth: '90vw',
                    background: 'rgba(8,8,20,0.80)',
                    backdropFilter: 'blur(40px)',
                    WebkitBackdropFilter: 'blur(40px)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 20,
                    padding: '32px 28px 28px',
                    boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(0,212,255,0.04)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Top glow line */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: '20%',
                    right: '20%',
                    height: 1,
                    background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)',
                    animation: 'glow-pulse 3s ease infinite',
                  }} />

                  {/* Logo */}
                  <div style={{ textAlign: 'center', marginBottom: 6, overflow: 'visible' }}>
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <span style={{
                        fontWeight: 800,
                        fontSize: 28,
                        letterSpacing: '0.15em',
                        color: '#fff',
                      }}>
                        GAME
                      </span>
                      <span style={{
                        fontWeight: 800,
                        fontSize: 28,
                        letterSpacing: '0.15em',
                        color: '#00d4ff',
                        textShadow: '0 0 30px rgba(0,212,255,0.3)',
                      }}>
                        VAULT
                      </span>
                    </motion.div>
                  </div>
                  <p style={{
                    textAlign: 'center',
                    fontSize: 11,
                    letterSpacing: '0.25em',
                    color: 'rgba(255,255,255,0.3)',
                    textTransform: 'uppercase',
                    marginBottom: 24,
                    fontWeight: 600,
                  }}>
                    Your game library awaits
                  </p>

                  {/* Tabs */}
                  <div style={{
                    display: 'flex',
                    position: 'relative',
                    marginBottom: 24,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    overflow: 'hidden',
                  }}>
                    {/* Sliding background */}
                    <motion.div
                      animate={{ x: tab === 'signin' ? '0%' : '100%' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '50%',
                        height: '100%',
                        background: 'rgba(0,212,255,0.1)',
                        borderRadius: 10,
                      }}
                    />
                    {['signin', 'signup'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => switchTab(t)}
                        style={{
                          flex: 1,
                          padding: '10px 0',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: '0.18em',
                          textTransform: 'uppercase',
                          color: tab === t ? '#00d4ff' : 'rgba(255,255,255,0.35)',
                          transition: 'color 0.3s ease',
                          fontFamily: "'Syne', sans-serif",
                          position: 'relative',
                          zIndex: 1,
                        }}
                      >
                        {t === 'signin' ? 'Sign In' : 'Sign Up'}
                      </button>
                    ))}
                  </div>

                  {/* Forms */}
                  <AnimatePresence mode="wait">
                    {tab === 'signin' ? (
                      <motion.form
                        key="signin"
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleSignIn}
                      >
                        <FormInput
                          icon={<Mail size={14} />}
                          type="email"
                          placeholder="Email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          error={emailError}
                          autoFocus
                        />
                        <FormInput
                          icon={<Lock size={14} />}
                          type={showPass ? 'text' : 'password'}
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          error={passwordError}
                          suffix={
                            <button type="button" onClick={() => setShowPass((v) => !v)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer',
                                color: 'rgba(255,255,255,0.3)', display: 'flex', padding: 0 }}>
                              {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                            </button>
                          }
                        />

                        {generalError && (
                          <motion.p
                            key={`err-${shakeKey}`}
                            className="auth-shake"
                            style={{ color: 'rgba(230,80,80,0.85)', fontSize: 11, textAlign: 'center', marginBottom: 12 }}
                          >
                            {generalError}
                          </motion.p>
                        )}

                        <button
                          type="submit"
                          disabled={loading}
                          style={{
                            width: '100%',
                            padding: '13px 0',
                            borderRadius: 12,
                            border: '1px solid rgba(0,212,255,0.3)',
                            background: loading ? 'rgba(0,212,255,0.08)' : 'rgba(0,212,255,0.12)',
                            color: '#00d4ff',
                            fontWeight: 700,
                            fontSize: 12,
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontFamily: "'Syne', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            transition: 'all 0.3s ease',
                            boxShadow: '0 0 30px rgba(0,212,255,0.08)',
                            opacity: loading ? 0.7 : 1,
                            marginBottom: 12,
                          }}
                          onMouseEnter={(e) => {
                            if (!loading) e.currentTarget.style.boxShadow = '0 0 40px rgba(0,212,255,0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = '0 0 30px rgba(0,212,255,0.08)';
                          }}
                        >
                          {loading && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
                          Enter the Vault
                        </button>

                        <div style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={handleForgotPassword}
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer',
                              fontSize: 10, color: 'rgba(255,255,255,0.35)',
                              fontFamily: "'Syne', sans-serif",
                              letterSpacing: '0.05em',
                            }}
                          >
                            Forgot password?
                          </button>
                          {forgotSent && (
                            <p style={{ color: 'rgba(90,210,140,0.85)', fontSize: 10, marginTop: 4 }}>
                              Reset link sent — check inbox.
                            </p>
                          )}
                        </div>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="signup"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleSignUp}
                      >
                        <FormInput
                          icon={<Mail size={14} />}
                          type="email"
                          placeholder="Email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          error={emailError}
                          autoFocus
                        />
                        <FormInput
                          icon={<User size={14} />}
                          type="text"
                          placeholder="Username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          error={usernameError}
                        />
                        <FormInput
                          icon={<Lock size={14} />}
                          type={showPass ? 'text' : 'password'}
                          placeholder="Password (min 6 characters)"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          error={passwordError}
                          suffix={
                            <button type="button" onClick={() => setShowPass((v) => !v)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer',
                                color: 'rgba(255,255,255,0.3)', display: 'flex', padding: 0 }}>
                              {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                            </button>
                          }
                        />

                        {generalError && (
                          <motion.p
                            key={`err-${shakeKey}`}
                            className="auth-shake"
                            style={{ color: 'rgba(230,80,80,0.85)', fontSize: 11, textAlign: 'center', marginBottom: 12 }}
                          >
                            {generalError}
                          </motion.p>
                        )}

                        <button
                          type="submit"
                          disabled={loading}
                          style={{
                            width: '100%',
                            padding: '13px 0',
                            borderRadius: 12,
                            border: '1px solid rgba(167,139,250,0.3)',
                            background: loading ? 'rgba(167,139,250,0.08)' : 'rgba(167,139,250,0.12)',
                            color: '#a78bfa',
                            fontWeight: 700,
                            fontSize: 12,
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontFamily: "'Syne', sans-serif",
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            transition: 'all 0.3s ease',
                            boxShadow: '0 0 30px rgba(167,139,250,0.08)',
                            opacity: loading ? 0.7 : 1,
                          }}
                          onMouseEnter={(e) => {
                            if (!loading) e.currentTarget.style.boxShadow = '0 0 40px rgba(167,139,250,0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = '0 0 30px rgba(167,139,250,0.08)';
                          }}
                        >
                          {loading && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
                          Create Account
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom branding */}
        <div style={{
          position: 'absolute',
          bottom: 20,
          left: 0,
          right: 0,
          textAlign: 'center',
          zIndex: 10,
          fontSize: 9,
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.15)',
          fontWeight: 600,
        }}>
          © 2025 Game Vault · Your Collection Awaits
        </div>
      </div>
    </>
  );
}
