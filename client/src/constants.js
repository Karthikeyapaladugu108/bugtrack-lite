export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const EMPTY_BUG = { title: '', description: '', priority: 'Medium', status: 'Open' };

export const priorityRank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
export const shortId = (id) => 'BT-' + id.slice(-6).toUpperCase();
export const formatDate = (value) => value
  ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date(value))
  : '—';
