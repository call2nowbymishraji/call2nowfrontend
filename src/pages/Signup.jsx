import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import ViewPickers from '../components/ViewPickers.jsx';
import GoogleButton from '../components/GoogleButton.jsx';
import authService from '../services/authService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errMsg } from '../services/api.js';
import Seo from '../seo/Seo.jsx';
import { privateScreenSeo } from '../seo/pages.js';

const EMPTY = { name: '', phone: '', email: '', password: '', confirm: '' };

export default function Signup() {
  const [form, setForm] = useState(EMPTY);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const { startSession, googleLogin } = useAuth();
  const { t } = useLang();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = t('Name is required');
    if (form.phone.length !== 10) e.phone = t('10-digit mobile number required');
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = t('Valid email required');
    if (form.password.length < 6) e.password = t('Minimum 6 characters');
    if (form.confirm !== form.password) e.confirm = t('Passwords do not match');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const data = await authService.signupPhone({
        name: form.name,
        phone: form.phone,
        email: form.email.trim(),
        password: form.password,
      });
      startSession(data);
      toast(t('Account created! Now create your business profile.'));
      navigate(data.hasProfile ? '/profile' : '/create-profile');
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async (payload) => {
    try {
      const data = await googleLogin(payload);
      toast(t('Welcome, {name}', { name: data.user.name }));
      navigate(data.hasProfile ? '/profile' : '/create-profile');
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <Seo {...privateScreenSeo('/signup')} />
      <div className="card w-full max-w-md p-8">
        <div className="text-center">
          <Logo to="/" className="mx-auto h-12 w-auto" />
          <div className="mt-3 flex justify-center">
            <ViewPickers showLocation={false} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{t('Sign Up')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('Create your account to register your business')}</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div>
            <input aria-label={t('Your name')} className="input" placeholder={t('Name')} value={form.name} onChange={set('name')} />
            {errors.name && <p className="err">{errors.name}</p>}
          </div>
          <div>
            <input
              aria-label={t('Mobile number')}
              className="input"
              inputMode="numeric"
              placeholder={t('10-digit mobile')}
              value={form.phone}
              onChange={set('phone')}
            />
            {errors.phone && <p className="err">{errors.phone}</p>}
          </div>
          <div>
            <input
              aria-label={t('Email address')}
              className="input"
              type="email"
              placeholder={t('Email ID (optional)')}
              value={form.email}
              onChange={set('email')}
            />
            {errors.email && <p className="err">{errors.email}</p>}
          </div>
          <div className="relative">
            <input
              aria-label={t('Password')}
              className="input pr-12"
              type={showPass ? 'text' : 'password'}
              placeholder={t('Password')}
              value={form.password}
              onChange={set('password')}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={t('Toggle password visibility')}
            >
              {showPass ? '🙈' : '👁️'}
            </button>
            {errors.password && <p className="err">{errors.password}</p>}
          </div>
          <div>
            <input
              aria-label={t('Confirm password')}
              className="input"
              type={showPass ? 'text' : 'password'}
              placeholder={t('Confirm password')}
              value={form.confirm}
              onChange={set('confirm')}
            />
            {errors.confirm && <p className="err">{errors.confirm}</p>}
          </div>
          <p className="text-xs text-slate-500">{t('Your mobile number is your login. Add an email for a second way in.')}</p>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? t('Creating account...') : t('Sign Up')}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="h-px flex-1 bg-slate-200" /> {t('OR')} <span className="h-px flex-1 bg-slate-200" />
        </div>
        <GoogleButton onCredential={onGoogle} />
        <p className="mt-6 text-center text-sm text-slate-500">
          {t('Already have an account?')}{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            {t('Log In')}
          </Link>
        </p>
      </div>
    </div>
  );
}
