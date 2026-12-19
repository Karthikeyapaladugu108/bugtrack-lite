import { Circle, CircleDot, CheckCircle2, Pencil, Trash2, SearchX, Inbox, Plus, ArrowUp, ArrowDown, Minus, ChevronsUp } from 'lucide-react';
import { formatDate, shortId } from '../constants.js';

const statusIcons = { Open: Circle, 'In Progress': CircleDot, Resolved: CheckCircle2 };
const priorityIcons = { Critical: ChevronsUp, High: ArrowUp, Medium: Minus, Low: ArrowDown };

export function StatusBadge({ status }) {
  const Icon = statusIcons[status];
  return <span className={`status-badge status-${status.toLowerCase().replace(' ', '-')}`}><Icon size={14} /> {status}</span>;
}

export function PriorityBadge({ priority }) {
  const Icon = priorityIcons[priority];
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}><Icon size={15} strokeWidth={2.5} /> {priority}</span>;
}

export default function IssueTable({ issues, hasBugs, onEdit, onDelete, onCreate, onClear }) {
  if (!issues.length) {
    const Icon = hasBugs ? SearchX : Inbox;
    return (
      <div className="empty-state">
        <div className="empty-icon"><Icon size={30} /></div>
        <h3>{hasBugs ? 'No matching bugs' : 'Your issue desk is clear'}</h3>
        <p>{hasBugs ? 'Try a different search or reset the filters.' : 'Create your first bug report to start tracking issues.'}</p>
        <button className="button secondary" onClick={hasBugs ? onClear : onCreate}>{!hasBugs && <Plus size={17} />}{hasBugs ? 'Reset filters' : 'Create first bug'}</button>
      </div>
    );
  }
  return (
    <div className="table-scroll">
      <table className="issues-table">
        <thead><tr><th scope="col">Issue</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Reported</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {issues.map((bug) => (
            <tr key={bug._id}>
              <td className="issue-main">
                <button className="issue-title" onClick={() => onEdit(bug)} title={bug.title}>{bug.title}</button>
                <div className="issue-sub"><span className="issue-id">{shortId(bug._id)}</span><span className="issue-description">{bug.description}</span></div>
              </td>
              <td><StatusBadge status={bug.status} /></td>
              <td><PriorityBadge priority={bug.priority} /></td>
              <td className="date-cell"><time dateTime={bug.createdAt}>{formatDate(bug.createdAt)}</time></td>
              <td className="actions-cell">
                <button className="icon-button" title="Edit bug" aria-label={`Edit ${bug.title}`} onClick={() => onEdit(bug)}><Pencil size={16} /></button>
                <button className="icon-button trash-button" title="Delete bug" aria-label={`Delete ${bug.title}`} onClick={() => onDelete(bug)}><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
