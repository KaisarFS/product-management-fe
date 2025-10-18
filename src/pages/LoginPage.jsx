import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import ReCAPTCHA from 'react-google-recaptcha';
import Button from '../components/Button';
import Alert from '../components/Alert';
import TextField from '../components/TextField';
import Spinner from '../components/Spinner';
import useAuth from '../hooks/useAuth.js';

const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

function LoginPage() {
  const { register, handleSubmit, formState } = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
  });
  const { errors, isSubmitting } = formState;

  const { login, token } = useAuth();
  const navigate = useNavigate();
  const recaptchaRef = useRef(null);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaError, setCaptchaError] = useState('');
  const [apiError, setApiError] = useState('');

  if (token) {
    return <Navigate to="/" replace />;
  }

  const ensureCaptchaToken = async () => {
    if (!siteKey) {
      return null;
    }

    if (captchaToken) {
      return captchaToken;
    }

    if (!recaptchaRef.current) {
      return null;
    }

    try {
      const nextToken = await recaptchaRef.current.executeAsync();
      setCaptchaToken(nextToken);
      return nextToken;
    } catch {
      return null;
    }
  };

  const handleCaptchaChange = (value) => {
    setCaptchaToken(value);
    if (value) {
      setCaptchaError('');
    }
  };

  const onSubmit = async (values) => {
    setApiError('');
    setCaptchaError('');

    const tokenValue = await ensureCaptchaToken();
    if (!tokenValue) {
      setCaptchaError('Captcha verification is required.');
      return;
    }

    try {
      await login({ ...values, captchaToken: tokenValue });
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
      navigate('/', { replace: true });
    } catch (error) {
      const message = error?.response?.data?.message || 'Unable to login. Please try again.';
      setApiError(message);
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-100 lg:grid-cols-2">
          <div className="hidden h-full flex-col justify-between bg-gradient-to-br from-brand via-brand-dark to-slate-900 p-10 text-white lg:flex">
            <div>
              <p className="text-sm uppercase tracking-widest text-white/70">Product Console</p>
              <h1 className="mt-6 text-3xl font-semibold leading-tight">
                Welcome back!<br /> Manage products seamlessly.
              </h1>
              <p className="mt-5 text-sm text-white/80">
                Sign in to review, create, and update your catalog. Powered by a secure API with
                CAPTCHA-protected authentication.
              </p>
            </div>
            <p className="text-xs text-white/60">
              Tip: Use the credentials provided by the recruiter to explore the dashboard.
            </p>
          </div>

          <div className="flex flex-col gap-6 px-6 py-10 sm:p-12">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sign in</h2>
              <p className="mt-2 text-sm text-slate-500">Enter your credentials to access the dashboard.</p>
            </div>

            {!siteKey && (
              <Alert variant="warning" title="Captcha site key missing">
                Provide <code>VITE_RECAPTCHA_SITE_KEY</code> in your environment configuration to enable
                captcha validation.
              </Alert>
            )}

            {apiError && (
              <Alert variant="error" title="Authentication failed">
                {apiError}
              </Alert>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
              <TextField
                label="Username"
                placeholder="Your username"
                autoComplete="username"
                required
                {...register('username', { required: 'Username is required.' })}
                error={errors.username?.message}
              />
              <TextField
                label="Password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                required
                {...register('password', { required: 'Password is required.' })}
                error={errors.password?.message}
              />

              {captchaError && (
                <Alert variant="error" title="Captcha required">
                  {captchaError}
                </Alert>
              )}

              <Button type="submit" disabled={isSubmitting || !siteKey} className="mt-2">
                {isSubmitting ? (
                  <>
                    <Spinner className="h-4 w-4" /> Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </Button>
            </form>

            <p className="text-xs text-slate-400">
              This demo uses JWT authentication and Google reCAPTCHA to keep your product catalog secure.
            </p>

            {siteKey && (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={siteKey}
                size="invisible"
                onChange={handleCaptchaChange}
                onExpired={() => setCaptchaToken(null)}
                badge="bottomright"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
