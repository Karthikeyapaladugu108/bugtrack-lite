import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';

export default function DeleteDialog({ bug, onClose, onDelete }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  async function remove() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onDelete(bug._id);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to delete bug.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog ref={dialog} className="dialog delete-dialog" aria-labelledby="delete-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
      <div className="delete-content">
        <div className="delete-icon"><AlertTriangle size={26} /></div>
        <h2 id="delete-title">Delete this bug?</h2>
        <p><strong>{bug.title}</strong> will be permanently removed. This cannot be undone.</p>
        {error && <p className="notice error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button autoFocus className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="button danger" onClick={remove} disabled={busy}><Trash2 size={17} /> {busy ? 'Deleting…' : 'Delete bug'}</button>
        </div>
      </div>
    </dialog>
  );
}
