import { Bug, Layers3, Circle, CircleDot, CheckCircle2, Workflow } from 'lucide-react';

const views = [
  ['All', 'All bugs', Layers3],
  ['Open', 'Open', Circle],
  ['In Progress', 'In progress', CircleDot],
  ['Resolved', 'Resolved', CheckCircle2],
];

export default function Sidebar({ status, onSelect, counts }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Bug size={24} strokeWidth={2.2} /></div>
        <div><strong>bugtrack<span>.</span></strong><small>LITE / ISSUE DESK</small></div>
      </div>
      <nav aria-label="Bug status views">
        <p className="sidebar-label">WORKSPACE</p>
        {views.map(([value, label, Icon]) => (
          <button key={value} className={`nav-item ${status === value ? 'active' : ''}`} aria-pressed={status === value} onClick={() => onSelect(value)}>
            <Icon size={18} /><span>{label}</span><span className="nav-count">{counts[value] ?? '—'}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="workspace-mark"><Workflow size={18} /></div>
        <div><strong>Developer workspace</strong><small>Single-workspace mode</small></div>
      </div>
    </aside>
  );
}
