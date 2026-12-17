import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

export function ErrorText({ id, children }) {
  const element = useRef(null);

  // A short nudge, so a message that appears is noticed.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(element.current, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    },
    { dependencies: [children] },
  );

  return (
    <p ref={element} className="error-text" id={id} role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      {children}
    </p>
  );
}

/** A labelled input with its error message underneath. */
export function Field({ label, error, suffix, action, type = 'text', ...inputProps }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
        {action}
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}

/** A password input that can show what was typed. */
export function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <Field
      {...props}
      type={isVisible ? 'text' : 'password'}
      className="password-input"
      action={
        <button
          type="button"
          className="button button-icon password-toggle"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          onClick={() => setIsVisible(!isVisible)}
        >
          <Icon aria-hidden="true" />
        </button>
      }
    />
  );
}
