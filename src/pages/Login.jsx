import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import ViewPickers from '../components/ViewPickers.jsx';
import GoogleButton from '../components/GoogleButton.jsx';
import authService from '../services/authService.js';
import { SUPPORT_WHATSAPP } from '../utils/payment.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errMsg } from '../services/api.js';
import Seo from '../seo/Seo.jsx';
import { privateScreenSeo } from '../seo/pages.js';

// The same box serves both kinds of account, so the "@" decides which endpoint gets the
// password. Anything else is read as a number and the server normalizes +91 and leading zeros.
const CONTACT_ADMIN_TEXT =
  'Hi Call2Now, I forgot my account password. Please set a new one for me. My registered email or mobile number is: ';

export default function Login() {
  const [form, setForm] = useState({ id: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login, phoneLogin, googleLogin } = useAuth();
  const { t } = useLang();
  const toast = useToast();
  const navigate = useNavigate();

  const afterAuth = (data) => {
    toast(t('Welcome back, {name}', { name: data.user.name }));
    navigate(data.hasProfile ? '/profile' : '/create-profile');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const id = form.id.trim();
    if (!id) return setError(t('Enter your email or mobile number'));
    if (id.includes('@') && !/^\S+@\S+\.\S+$/.test(id)) return setError(t('Valid email required'));
    if (!id.includes('@') && id.replace(/\D/g, '').length < 10) return setError(t('10-digit mobile number required'));
    if (!form.password) return setError(t('Password is required'));
    setBusy(true);
    try {
      const data = id.includes('@') ? await login(id, form.password) : await phoneLogin({ phone: id, password: form.password });
      afterAuth(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async (payload) => {
    try {
      afterAuth(await googleLogin(payload));
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <Seo {...privateScreenSeo('/login')} />
      <div className="card w-full max-w-md p-8">
        <div className="text-center">
          <Logo to="/" className="mx-auto h-12 w-auto" />
          <div className="mt-3 flex justify-center">
            <ViewPickers showLocation={false} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{t('Log In')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('Log in to access your profile')}</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <input
            aria-label={t('Email or mobile number')}
            className="input"
            autoComplete="username"
            placeholder={t('Email or mobile number')}
            value={form.id}
            onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
          />
          <div className="relative">
            <input
              aria-label={t('Password')}
              className="input pr-12"
              type={showPass ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={t('Password')}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={t('Toggle password visibility')}
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>
          {error && <p className="err text-center">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? t('Logging in...') : t('Log In')}
          </button>
          <p className="text-center text-xs text-slate-500">
            {t('Forgot your password?')}{' '}
            <a
              href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(CONTACT_ADMIN_TEXT)}`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              {t('Contact Admin')}
            </a>
          </p>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="h-px flex-1 bg-slate-200" /> {t('OR')} <span className="h-px flex-1 bg-slate-200" />
        </div>
        <GoogleButton onCredential={onGoogle} />
        <p className="mt-6 text-center text-sm text-slate-500">
          {t("Don't have an account?")}{' '}
          <Link to="/signup" className="font-semibold text-primary hover:underline">
            {t('Sign Up')}
          </Link>
        </p>
      </div>
    </div>
  );
}
