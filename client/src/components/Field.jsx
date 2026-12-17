import { CircleAlert } from 'lucide-react';
import { useId } from 'react';

export function ErrorText({ id, children }) {
  return (
    <p className="error-text" id={id} role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      {children}
    </p>
  );
}

/** A labelled input with its error message underneath. */
export function Field({ label, error, suffix, type = 'text', ...inputProps }) {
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
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}
