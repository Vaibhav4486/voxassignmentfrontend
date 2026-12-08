
import { useEffect, useState } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User
} from 'lucide-react';

import Logo from '../components/ui/Logo';
import { Spinner } from '../components/ui/States';
import { APP_NAME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fmtClock } from '../lib/format';
import { http } from '../api/http';

// Keep these imports according to your existing project structure:
// import { authApi } from '../api/auth';
// import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../config/demo';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(tab, f) {
  const e = {};

  if (tab === 'up' && !f.name.trim()) {
    e.name = 'Your name is required';
  }

  if (!f.email.trim()) {
    e.email = 'Email is required';
  } else if (!EMAIL_RE.test(f.email.trim())) {
    e.email = 'Enter a valid email address';
  }

  if (!f.password) {
    e.password = 'Password is required';
  } else if (f.password.length < 6) {
    e.password = 'Password must be at least 6 characters';
  }

  return e;
}

// Decorative ticking timer for brand panel
function DemoTimer() {
  const [ms, setMs] = useState(
    1 * 3600_000 + 42 * 60_000 + 9_000
  );

  useEffect(() => {
    const t = setInterval(() => {
      setMs((m) => m - 1000);
    }, 1000);

    return () => clearInterval(t);
  }, []);

  return <span className="mono">{fmtClock(ms)}</span>;
}

export default function Login() {
  const { login, register, isAuthed } = useAuth();

  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [alreadyAuthed] = useState(isAuthed);

  const [tab, setTab] = useState('in');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [touched, setTouched] = useState({});
  const [showPw, setShowPw] = useState(false);

  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [shake, setShake] = useState(0);

  const [seeding, setSeeding] = useState(false);

  if (alreadyAuthed) {
    return <Navigate to="/dashboard" replace />;
  }

  const errors = validate(tab, form);

  const set = (k) => (e) =>
    setForm((f) => ({
      ...f,
      [k]: e.target.value
    }));

  const blur = (k) => () =>
    setTouched((t) => ({
      ...t,
      [k]: true
    }));

  const show = (k) => touched[k] && errors[k];

  const fail = (msg) => {
    setServerError(msg);
    setShake((n) => n + 1);
    setStatus('idle');
  };

  // Create demo accounts using bootstrap manager
  const createDemoAccounts = async () => {
    setSeeding(true);

    try {
      // Log in as the bootstrap manager
      let managerToken;

      try {
        const res = await authApi.login(
          'admin@deskpilot.dev',
          'Admin@123'
        );

        managerToken = res.token;

      } catch {
        toast.error(
          'Bootstrap manager not found. Make sure the backend is running, then try again.'
        );

        setSeeding(false);
        return;
      }

      let created = 0;

      // Create demo accounts through admin endpoint
      for (const acc of DEMO_ACCOUNTS) {
        try {
          await http.post(
            '/admin/users',
            {
              ...acc,
              password: DEMO_PASSWORD
            },
            {
              headers: {
                Authorization: `Bearer ${managerToken}`
              }
            }
          );

          created += 1;

        } catch (err) {
          const msg =
            err?.response?.data?.message ||
            err.message ||
            '';

          // Existing accounts are expected during re-seeding
          if (!/taken/i.test(msg)) {
            throw err;
          }
        }
      }

      toast.success(
        created
          ? `Created ${created} demo account${created > 1 ? 's' : ''}. Demo accounts are ready.`
          : 'Demo accounts already exist.'
      );

    } catch (err) {
      toast.error(
        err?.response?.data?.message || err.message
      );
    } finally {
      setSeeding(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    setServerError('');

    setTouched({
      name: true,
      email: true,
      password: true
    });

    if (Object.keys(errors).length) {
      setShake((n) => n + 1);
      return;
    }

    setStatus('loading');

    try {
      if (tab === 'up') {
        // Public signup always creates an EMPLOYEE.
        // No role is sent to the backend.
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        });

        toast.success(
          'Account created. Signing you in...'
        );
      }

      await login(form.email, form.password);

      setStatus('success');

      setTimeout(() => {
        navigate(
          location.state?.from || '/dashboard',
          { replace: true }
        );
      }, 450);

    } catch (err) {
      fail(err.message);
    }
  };

  const switchTab = (t) => {
    setTab(t);
    setServerError('');
    setTouched({});
  };

  const btnLabel =
    status === 'loading' ? (
      <>
        <Spinner />
        {tab === 'in' ? 'Signing in' : 'Creating account'}
      </>
    ) : status === 'success' ? (
      <>
        <Check size={16} />
        Done
      </>
    ) : tab === 'in' ? (
      <>
        Sign in
        <ArrowRight size={16} />
      </>
    ) : (
      <>
        Create account
        <ArrowRight size={16} />
      </>
    );

  return (
    <div className="login">

      {/* BRAND PANEL */}
      <section className="login-brand">

        <div className="orb orb-a" />
        <div className="orb orb-b" />

        <Logo />

        <div className="login-hero">
          <h1>
            Resolve faster.
            <br />
            <span className="grad-text">
              Never breach.
            </span>
          </h1>

          <p>
            Raise, assign and track IT incidents with
            live SLA timers and a full audit trail.
          </p>
        </div>

        <div className="float-cards" aria-hidden="true">

          <div className="float-card fc-1">

            <span className="mono fc-no">
              TKT-2026-00042
            </span>

            <strong>
              VPN drops every 10 minutes
            </strong>

            <div className="fc-row">

              <span className="badge pr-CRITICAL">
                <i className="dot" />
                CRITICAL
              </span>

              <span className="fc-timer">
                <DemoTimer />
              </span>

            </div>
          </div>

          <div className="float-card fc-2">

            <span
              className="avatar"
              style={{
                width: 30,
                height: 30,
                fontSize: 12,
                background:
                  'linear-gradient(135deg,#a78bfa,#6366f1)'
              }}
            >
              AS
            </span>

            <div>
              <strong>
                Assigned to Arjun
              </strong>

              <span className="muted small">
                least-loaded agent · auto-assigned
              </span>
            </div>

          </div>

        </div>
      </section>

      {/* LOGIN FORM PANEL */}
      <section className="login-form-side">

        <div className="login-card">

          <div className="login-mobile-logo">
            <Logo />
          </div>

          {/* SIGN IN / SIGN UP TABS */}
          <div className="seg" role="tablist">

            <button
              role="tab"
              aria-selected={tab === 'in'}
              className={tab === 'in' ? 'on' : ''}
              onClick={() => switchTab('in')}
            >
              Sign in
            </button>

            <button
              role="tab"
              aria-selected={tab === 'up'}
              className={tab === 'up' ? 'on' : ''}
              onClick={() => switchTab('up')}
            >
              Create account
            </button>

          </div>

          <h2>
            {tab === 'in'
              ? 'Welcome back'
              : `Join ${APP_NAME}`}
          </h2>

          {/* UPDATED SUBTITLE */}
          <p className="muted">
            {tab === 'in'
              ? 'Sign in to your helpdesk workspace.'
              : 'Sign up to raise and track tickets. Managers can assign roles from the Team page.'}
          </p>

          {/* SESSION EXPIRED MESSAGE */}
          {params.get('expired') && !serverError && (
            <div
              className="banner banner-warn"
              role="status"
            >
              <AlertTriangle size={16} />
              Your session expired. Please sign in again.
            </div>
          )}

          <form onSubmit={submit} noValidate>

            {/* NAME FIELD */}
            {tab === 'up' && (
              <div className="field">

                <label htmlFor="name">
                  Full name
                </label>

                <div
                  className={`input-wrap ${
                    show('name') ? 'invalid' : ''
                  }`}
                >
                  <User size={16} />

                  <input
                    id="name"
                    value={form.name}
                    onChange={set('name')}
                    onBlur={blur('name')}
                    placeholder="Neha Tiwari"
                    autoComplete="name"
                  />
                </div>

                {show('name') && (
                  <span className="field-error">
                    {errors.name}
                  </span>
                )}

              </div>
            )}

            {/* EMAIL FIELD */}
            <div className="field">

              <label htmlFor="email">
                Email
              </label>

              <div
                className={`input-wrap ${
                  show('email') ? 'invalid' : ''
                }`}
              >
                <Mail size={16} />

                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  onBlur={blur('email')}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </div>

              {show('email') && (
                <span className="field-error">
                  {errors.email}
                </span>
              )}

            </div>

            {/* PASSWORD FIELD */}
            <div className="field">

              <label htmlFor="password">
                Password
              </label>

              <div
                className={`input-wrap ${
                  show('password') ? 'invalid' : ''
                }`}
              >
                <Lock size={16} />

                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  onBlur={blur('password')}
                  placeholder="At least 6 characters"
                  autoComplete={
                    tab === 'in'
                      ? 'current-password'
                      : 'new-password'
                  }
                />

                <button
                  type="button"
                  className="icon-btn"
                  onClick={() =>
                    setShowPw((s) => !s)
                  }
                  aria-label={
                    showPw
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPw
                    ? <EyeOff size={16} />
                    : <Eye size={16} />}
                </button>

              </div>

              {show('password') && (
                <span className="field-error">
                  {errors.password}
                </span>
              )}

            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={status !== 'idle'}
              className={`btn btn-primary btn-lg btn-block ${
                status === 'success' ? 'btn-done' : ''
              }`}
            >
              {btnLabel}
            </button>

            {/* SERVER ERROR */}
            {serverError && (
              <div
                key={shake}
                className="banner banner-error shake"
                role="alert"
                aria-live="assertive"
              >
                <AlertTriangle size={16} />
                {serverError}
              </div>
            )}

          </form>

          {/* DEMO ACCOUNT SEEDING */}
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={createDemoAccounts}
            disabled={seeding}
          >
            {seeding
              ? 'Creating demo accounts...'
              : 'Create demo accounts'}
          </button>

          {/* ROLE INFORMATION */}
          <p className="role-note">
            Self sign-up creates an{' '}
            <strong>employee</strong> account.
            Agent and manager accounts are created
            by a manager, so ask yours to add you.
          </p>

        </div>
      </section>

    </div>
  );
}
