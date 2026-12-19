import { Layers3, CircleDot, CheckCircle2, Zap, ArrowUpRight } from 'lucide-react';

export default function Summary({ bugs, ready, onUrgent }) {
  const active = bugs.filter((bug) => bug.status !== 'Resolved').length;
  const resolved = bugs.length - active;
  const urgent = bugs.filter((bug) => bug.status !== 'Resolved' && ['High', 'Critical'].includes(bug.priority)).length;
  const pct = bugs.length ? Math.round(resolved / bugs.length * 100) : 0;
  const show = (value) => ready ? value : '—';
  return (
    <section className="summary" aria-label="Issue overview">
      <article className="stat">
        <div className="stat-top"><span>Total bugs</span><span className="stat-icon"><Layers3 size={19} /></span></div>
        <strong>{show(bugs.length)}</strong><small>All reported issues</small>
      </article>
      <article className="stat">
        <div className="stat-top"><span>Unresolved</span><span className="stat-icon amber"><CircleDot size={19} /></span></div>
        <strong>{show(active)}</strong><small>Open + in progress</small>
      </article>
      <article className="stat">
        <div className="stat-top"><span>Resolved</span><span className="stat-icon mint"><CheckCircle2 size={19} /></span></div>
        <strong>{show(resolved)}{ready && <span className="stat-percent">{pct}%</span>}</strong>
        <div className="progress-track" role="progressbar" aria-label="Resolution progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ready ? pct : undefined}><div style={{ width: ready ? pct + '%' : '0%' }} /></div>
      </article>
      <button className="stat attention" onClick={onUrgent} disabled={!ready}>
        <div className="stat-top"><span>Needs attention</span><span className="stat-icon"><Zap size={19} /></span></div>
        <strong>{show(urgent)}</strong><small>Unresolved high / critical <ArrowUpRight size={15} /></small>
      </button>
    </section>
  );
}
