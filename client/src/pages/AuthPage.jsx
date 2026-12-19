import { useState } from 'react';
import { ArrowRight, BookOpenCheck, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiErrorMessage } from '../utils/apiError.js';
import AuthIllustration from '../components/AuthIllustration.jsx';
import LoadingButton from '../components/LoadingButton.jsx';

function getValidationErrors(error) {
  return Object.fromEntries(
    (error.response?.data?.errors || [])
      .filter((item) => item.path && item.msg)
      .map((item) => [item.path, item.msg])
  );
}

function getDestination(location) {
  const from = location.state?.from;
  const pathname = from?.pathname;
  if (typeof pathname !== 'string' || !pathname.startsWith('/') || pathname.startsWith('//')) {
    return '/dashboard';
  }
  return `${pathname}${from.search || ''}`;
}

function FieldError({ children, id }) {
  if (!children) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-red-600" id={id} role="alert">
      {children}
    </p>
  );
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');

    const values = {
      ...(isRegister ? { name: name.trim() } : {}),
      email: email.trim(),
      password
    };

    if (isRegister && values.name.length < 2) {
      setFieldErrors({ name: 'Name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      setFieldErrors({ password: 'Password must be at least 8 characters.' });
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await signUp(values);
        toast.success('Your account has been created');
      } else {
        await signIn(values);
        toast.success('Welcome back');
      }
      navigate(getDestination(location), { replace: true });
    } catch (error) {
      const errors = getValidationErrors(error);
      setFieldErrors(errors);
      if (Object.keys(errors).length === 0) {
        const message = getApiErrorMessage(error);
        setFormError(message);
        toast.error(message);
      } else {
        toast.error('Please review the highlighted fields');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <section className="hidden min-h-screen flex-col bg-[#edf2f9] px-10 py-8 lg:flex xl:px-16">
        <Link aria-label="CampusDesk home" className="flex w-fit items-center gap-3" to="/">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-600 text-white">
            <BookOpenCheck aria-hidden="true" className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight text-slate-900">CampusDesk</span>
            <span className="block text-[11px] text-slate-500">Student services</span>
          </span>
        </Link>
        <div className="m-auto w-full max-w-[500px] py-10">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {isRegister ? 'Make student services feel simpler.' : 'A clearer view of every student.'}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
            {isRegister
              ? 'Build a more organized home for your campus team.'
              : 'Keep records and student details together in one thoughtful workspace.'}
          </p>
          <div className="mt-7 bg-white p-3 sm:p-5">
            <AuthIllustration />
          </div>
        </div>
        <p className="text-xs text-slate-400">Student Management System</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <Link aria-label="CampusDesk home" className="mb-9 flex w-fit items-center gap-3 lg:hidden" to="/">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-600 text-white">
              <BookOpenCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900">CampusDesk</span>
              <span className="block text-[11px] text-slate-500">Student services</span>
            </span>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isRegister
                ? 'Sign up to access student records and academic information.'
                : 'Sign in to manage student records and view your dashboard.'}
            </p>
          </div>

          <form className="mt-7 space-y-5" noValidate onSubmit={handleSubmit}>
            {formError && (
              <div
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                role="alert"
              >
                {formError}
              </div>
            )}

            {isRegister && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                  aria-invalid={Boolean(fieldErrors.name)}
                  autoComplete="name"
                  className={`h-11 w-full rounded-lg border px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                    fieldErrors.name
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
                  }`}
                  maxLength={80}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                  type="text"
                  value={name}
                />
                <FieldError id="name-error">{fieldErrors.name}</FieldError>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                aria-invalid={Boolean(fieldErrors.email)}
                autoComplete="email"
                className={`h-11 w-full rounded-lg border px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                  fieldErrors.email
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
                }`}
                maxLength={254}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@school.edu"
                required
                type="email"
                value={email}
              />
              <FieldError id="email-error">{fieldErrors.email}</FieldError>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  aria-invalid={Boolean(fieldErrors.password)}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  className={`h-11 w-full rounded-lg border px-3 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
                  }`}
                  maxLength={128}
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
              <FieldError id="password-error">{fieldErrors.password}</FieldError>
            </div>

            {isRegister && (
              <p className="text-xs leading-5 text-slate-500">
                New accounts are assigned the standard user role. Only administrators can
                create or modify student records.
              </p>
            )}

            <LoadingButton className="w-full" loading={submitting} type="submit">
              {isRegister ? 'Create account' : 'Sign in'}
              {!submitting && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </LoadingButton>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account?' : 'New to CampusDesk?'}{' '}
            <Link
              className="font-semibold text-brand-600 hover:text-brand-700"
              to={isRegister ? '/login' : '/register'}
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
          <p className="mt-8 text-center text-xs text-slate-400 lg:hidden">
            Student Management System
          </p>
        </div>
      </section>      
    </main>
  );
}
