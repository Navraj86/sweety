import limes from '../assets/lime-small.webp';
import { Sweety } from './Sweety.jsx';

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-picture">
        <img src={limes} alt="" width="640" height="358" />
        <Sweety size={108} />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

export function Loading({ children }) {
  return (
    <p className="loading" role="status">
      <Sweety size={48} className="sweety-bounce" />
      {children}
    </p>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <Sweety size={84} mood="worried" />
      <p>{error.message}</p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
