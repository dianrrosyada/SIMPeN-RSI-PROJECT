import { useState, type FormEvent } from 'react';
import FormField, { fieldA11y } from '../components/FormField';
import { Spinner } from '../components/Icon';
import { useAuth } from '../context/authContext';
import { ApiError } from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { navigate, safeNextPath } from '../lib/router';
import { buttonPrimary, inputClass } from '../lib/styles';
import { compact, required, type FormErrors } from '../lib/validation';

type Field = 'email' | 'password';

/** SCR-01 Login (FSD-2.1). Pesan gagal dibuat generik supaya tidak membocorkan email terdaftar. */
export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors<Field>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    const next = compact({
      email: email.trim() ? undefined : required('Email'),
      password: password ? undefined : required('Kata sandi'),
    });
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      const target = safeNextPath(new URLSearchParams(window.location.search).get('next'));
      navigate(target, { replace: true });
    } catch (error) {
      setFormError(
        error instanceof ApiError && error.status === 401
          ? error.message
          : getErrorMessage(error, 'Gagal masuk. Silakan coba lagi.'),
      );
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1fr_1fr]">
      <section className="flex flex-col justify-center bg-sidebar px-8 py-12 sm:px-14 lg:px-24">
        <h1 className="font-heading text-5xl font-bold text-white sm:text-6xl">SIMPeN</h1>
        <p className="mt-4 text-lg text-sidebar-text sm:text-2xl">Sistem Informasi Manajemen Penjualan</p>
        <p className="mt-2 text-sm text-sidebar-text/70">CV. Barokah Media Globalindo</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-[38rem]">
          <h2 className="font-heading text-4xl font-bold text-text">Masuk</h2>
          <p className="mt-3 text-text-muted">Silakan masuk menggunakan akun Anda</p>

          {formError ? (
            <div role="alert" className="mt-6 rounded-control border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-bold text-danger">
              {formError}
            </div>
          ) : null}

          <div className="mt-8 space-y-6">
            <FormField id="email" label="Email" error={errors.email}>
              <input
                {...fieldA11y('email', errors.email)}
                className={inputClass(Boolean(errors.email))}
                type="email"
                placeholder="nama@contoh.com"
                autoComplete="email"
                maxLength={100}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </FormField>
            <FormField id="password" label="Kata sandi" error={errors.password}>
              <input
                {...fieldA11y('password', errors.password)}
                type="password"
                className={inputClass(Boolean(errors.password))}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormField>
          </div>

          <button type="submit" className={`${buttonPrimary} mt-9 h-12 w-full text-base`} disabled={submitting}>
            {submitting ? <Spinner size={18} /> : null}
            {submitting ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>
      </section>
    </div>
  );
}
