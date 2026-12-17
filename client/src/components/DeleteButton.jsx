import { Trash2 } from 'lucide-react';
import { useState } from 'react';

/** Asks once more before deleting, in place, without a dialog. */
export function DeleteButton({ label, onDelete }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    await onDelete();
    setBusy(false);
    setAsking(false);
  }

  if (!asking) {
    return (
      <button
        type="button"
        className="button button-quiet"
        aria-label={`Delete ${label}`}
        onClick={() => setAsking(true)}
      >
        <Trash2 size={18} aria-hidden="true" /> Delete
      </button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label={`Delete ${label}?`}>
      <button
        type="button"
        className="button button-danger"
        autoFocus
        disabled={busy}
        onClick={confirm}
      >
        Yes, delete
      </button>
      <button type="button" className="button button-quiet" onClick={() => setAsking(false)}>
        Keep
      </button>
    </span>
  );
}
