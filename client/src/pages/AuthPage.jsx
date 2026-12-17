import { useState } from 'react';
import { Link } from 'react-router';
import oranges from '../assets/orange-pair.webp';
import { ErrorText, Field, PasswordField } from '../components/Field.jsx';
import { Glass } from '../components/Glass.jsx';
import { Logo } from '../components/Logo.jsx';
import { Sweety } from '../components/Sweety.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

const COPY = {
  login: { title: 'Welcome back', submit: 'Log in', busy: 'Logging in…' },
  register: { title: 'Start your log', submit: 'Create account', busy: 'Creating account…' },
};

export function AuthPage({ mode }) {
  const auth = useAuth();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [isSecret, setIsSecret] = useState(false); // a hidden password is being typed
  const isRegister = mode === 'register';
  const copy = COPY[mode];

  async function handleSubmit(event) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setErrors({});
    setBusy(true);
    try {
      // Once this succeeds the router moves on to the log, because the user is set.
      await auth[mode](details);
    } catch (error) {
      const hasFields = Object.keys(error.fields).length > 0;
      setErrors(hasFields ? error.fields : { form: error.message });
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <header className="auth-header">
        <Link to="/" aria-label="Sweety home">
          <Logo />
        </Link>
      </header>

      <main className="auth-card glass">
        <Glass rim={34} strength={110} blur={2} />
        <Sweety
          size={104}
          className="auth-sweety"
          mood={isSecret ? 'shy' : Object.keys(errors).length > 0 ? 'worried' : 'calm'}
        />
        <div className="auth-panel">
          <h1>{copy.title}</h1>
          <form
            onSubmit={handleSubmit}
            onFocus={(event) => setIsSecret(event.target.type === 'password')}
            onBlur={() => setIsSecret(false)}
            noValidate
          >
            {isRegister && (
              <Field label="Name" name="name" autoComplete="name" error={errors.name} />
            )}
            <Field
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              error={errors.email}
            />
            <PasswordField
              label={isRegister ? 'Password (at least 8 characters)' : 'Password'}
              name="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              error={errors.password}
            />
            {errors.form && <ErrorText>{errors.form}</ErrorText>}
            <button type="submit" className="button button-primary" disabled={busy}>
              {busy ? copy.busy : copy.submit}
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? 'Already have an account? ' : 'New to Sweety? '}
            <Link to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </main>

      <img className="auth-fruit" src={oranges} alt="" width="1496" height="966" />
    </div>
  );
}
