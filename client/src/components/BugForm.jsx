import { useEffect, useRef, useState } from 'react';
import { X, Save, Plus, AlertCircle } from 'lucide-react';
import { EMPTY_BUG, PRIORITIES, STATUSES, shortId } from '../constants.js';

export default function BugForm({ bug, onClose, onSave }) {
  const dialog = useRef(null);
  const [values, setValues] = useState(() => bug
    ? { title: bug.title, description: bug.description, priority: bug.priority, status: bug.status }
    : { ...EMPTY_BUG });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFields((current) => ({ ...current, [name]: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setFields({});
    setSaving(true);
    try {
      await onSave({ ...values, title: values.title.trim(), description: values.description.trim() }, bug?._id);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save the bug.');
      setFields(err.fields || {});
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="form-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
      <div className="dialog-head">
        <div>
          <span className="eyebrow">{bug ? shortId(bug._id) : 'Report an issue'}</span>
          <h2 id="form-title">{bug ? 'Edit bug' : 'New bug'}</h2>
          <p>Describe what went wrong and how urgent it is.</p>
        </div>
        <button className="icon-button" onClick={onClose} disabled={saving} aria-label="Close form"><X size={20} /></button>
      </div>
      <form onSubmit={submit} className="bug-form">
        {error && <div className="notice error" role="alert"><AlertCircle size={18} /> {error}</div>}
        <label className="field">
          <span>Bug title <span className="required">*</span></span>
          <input name="title" value={values.title} onChange={change} placeholder="e.g. Export button fails on mobile"
            minLength={3} maxLength={100} required autoFocus disabled={saving} aria-invalid={Boolean(fields.title)} />
          {fields.title && <small className="field-error">{fields.title}</small>}
        </label>
        <label className="field">
          <span>Description <span className="required">*</span></span>
          <textarea name="description" value={values.description} onChange={change}
            placeholder="What happened? What did you expect? Include steps to reproduce."
            rows={5} minLength={5} maxLength={2000} required disabled={saving} aria-invalid={Boolean(fields.description)} />
          <small className="field-hint">{fields.description ? <span className="field-error">{fields.description}</span> : 'At least 5 characters.'} <span>{values.description.length}/2000</span></small>
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Priority</span>
            <select aria-label="Priority" name="priority" value={values.priority} onChange={change} disabled={saving}>
              {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
            {fields.priority && <small className="field-error">{fields.priority}</small>}
          </label>
          <label className="field">
            <span>Status</span>
            <select aria-label="Status" name="status" value={values.status} onChange={change} disabled={saving}>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            {fields.status && <small className="field-error">{fields.status}</small>}
          </label>
        </div>
        <div className="dialog-actions">
          <button type="button" className="button secondary" disabled={saving} onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={saving}>
            {bug ? <Save size={18} /> : <Plus size={18} />} {saving ? 'Saving…' : bug ? 'Save changes' : 'Create bug'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
