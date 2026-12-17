import { useState } from 'react';
import { Link } from 'react-router';
import oranges from '../assets/orange-pair.webp';
import orangesSmall from '../assets/orange-pair-small.webp';
import { ErrorText, Field, PasswordField } from '../components/Field.jsx';
import { Glass } from '../components/Glass.jsx';
import { Logo } from '../components/Logo.jsx';
import { Sweety } from '../components/Sweety.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { ROLES } from '../lib/roles.js';

const AT_THE_FORM = { x: 0.35, y: -0.9 };

const COPY = {
  login: { title: 'Welcome back', submit: 'Log in', busy: 'Logging in…' },
  register: { title: 'Join Sweety', submit: 'Create account', busy: 'Creating account…' },
};

export function AuthPage({ mode }) {
  const auth = useAuth();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [typingIn, setTypingIn] = useState(null); // the type of the input in use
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
          // Sweety reads along, but not while a hidden password is typed.
          gaze={typingIn ? AT_THE_FORM : undefined}
          mood={
            typingIn === 'password' ? 'shy' : Object.keys(errors).length > 0 ? 'worried' : 'calm'
          }
        />
        <div className="auth-panel">
          <h1>{copy.title}</h1>
          <form
            onSubmit={handleSubmit}
            onFocus={(event) => setTypingIn(event.target.type)}
            onBlur={() => setTypingIn(null)}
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
            {isRegister && (
              <fieldset className="slot-picker">
                <legend>Type of account</legend>
                <div className="slot-options">
                  {ROLES.map(({ id, label }, index) => (
                    <label key={id} className="slot-option">
                      <input type="radio" name="role" value={id} defaultChecked={index === 0} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {errors.role && <ErrorText>{errors.role}</ErrorText>}
              </fieldset>
            )}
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

      <img
        className="auth-fruit"
        src={oranges}
        srcSet={`${orangesSmall} 900w, ${oranges} 1496w`}
        sizes="clamp(16rem, 46vw, 42rem)"
        alt=""
        width="1496"
        height="966"
      />
    </div>
  );
}
