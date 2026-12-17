import limes from '../assets/lime.webp';

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <img src={limes} alt="" width="1946" height="1090" />
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{error.message}</p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
