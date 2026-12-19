import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, RefreshCw, AlertCircle, CheckCircle2, X, ArrowDownUp, ListFilter } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Summary from './components/Summary.jsx';
import IssueTable from './components/IssueTable.jsx';
import BugForm from './components/BugForm.jsx';
import DeleteDialog from './components/DeleteDialog.jsx';
import { bugApi } from './services/bugs.js';
import { STATUSES, PRIORITIES, priorityRank, shortId } from './constants.js';

export default function App() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState('newest');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');

  const loadBugs = useCallback(async (signal) => {
    setLoading(true);
    setLoadError('');
    try {
      const result = await bugApi.list(signal);
      if (!signal?.aborted) setBugs(result);
    } catch (error) {
      if (!signal?.aborted) setLoadError(error.message || 'Could not load bugs.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBugs(controller.signal);
    return () => controller.abort();
  }, [loadBugs]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const ready = !loading && !loadError;
  const counts = useMemo(() => {
    if (!ready) return {};
    return { All: bugs.length, ...Object.fromEntries(STATUSES.map((item) => [item, bugs.filter((bug) => bug.status === item).length])) };
  }, [bugs, ready]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const result = bugs.filter((bug) =>
      (!term || [bug.title, bug.description, shortId(bug._id)].some((value) => value.toLowerCase().includes(term))) &&
      (status === 'All' || bug.status === status) &&
      (priority === 'All' || bug.priority === priority) &&
      (!urgentOnly || (bug.status !== 'Resolved' && ['High', 'Critical'].includes(bug.priority)))
    );
    return result.sort((a, b) => {
      const chronological = new Date(b.createdAt) - new Date(a.createdAt);
      if (sort === 'priority') return priorityRank[b.priority] - priorityRank[a.priority] || chronological;
      return sort === 'oldest' ? -chronological : chronological;
    });
  }, [bugs, search, status, priority, sort, urgentOnly]);

  function clearFilters() {
    setSearch(''); setStatus('All'); setPriority('All'); setUrgentOnly(false);
  }
  function chooseView(value) { setStatus(value); setUrgentOnly(false); }
  function showUrgent() { clearFilters(); setUrgentOnly(true); setSort('priority'); }
  async function saveBug(data, id) {
    const saved = id ? await bugApi.update(id, data) : await bugApi.create(data);
    setBugs((current) => id ? current.map((bug) => bug._id === id ? saved : bug) : [saved, ...current]);
    if (!id) { clearFilters(); setSort('newest'); }
    setNotice(id ? 'Bug updated successfully.' : 'Bug report created.');
  }
  async function deleteBug(id) {
    await bugApi.remove(id);
    setBugs((current) => current.filter((bug) => bug._id !== id));
    setNotice('Bug deleted.');
  }
  const filtersActive = search.trim() || status !== 'All' || priority !== 'All' || urgentOnly;

  return (
    <div className="app-shell">
      <Sidebar status={urgentOnly ? '' : status} onSelect={chooseView} counts={counts} />
      <main>
        <header className="topbar">
          <span className="breadcrumb">Workspace <span>/</span> <strong>Issue desk</strong></span>
          <div className="connection" title="Status of the last API load">
            <span className={`connection-dot ${loadError ? 'offline' : loading ? 'checking' : ''}`} />
            {loading ? 'Connecting…' : loadError ? 'API unavailable' : 'Workspace ready'}
          </div>
        </header>
        <div className="page">
          <div className="page-heading">
            <div><h1>Issue desk<span>.</span></h1><p>Report, prioritize and resolve software issues.</p></div>
            <button className="button primary new-button" disabled={!ready} onClick={() => setForm({ bug: null })}><Plus size={20} /> New bug</button>
          </div>
          <Summary bugs={bugs} ready={ready} onUrgent={showUrgent} />
          <section className="issue-panel" aria-labelledby="issues-title">
            <div className="panel-heading">
              <div><h2 id="issues-title">{urgentOnly ? 'Needs attention' : 'Bug reports'} <span className="count-tag">{ready ? filtered.length : '—'}</span></h2><p>{urgentOnly ? 'High and critical bugs that are still unresolved.' : 'Track every issue from report to resolution.'}</p></div>
              <button className="icon-button refresh-button" disabled={loading} onClick={() => loadBugs()} aria-label="Refresh bugs" title="Refresh from database"><RefreshCw size={19} className={loading ? 'spin' : ''} /></button>
            </div>
            <div className="toolbar">
              <label className="search-control"><Search size={18} /><input type="search" aria-label="Search bugs" placeholder="Search title, description or ID…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
              <div className="filter-controls">
                <label className="select-control"><SlidersHorizontal size={16}/><select aria-label="Filter by status" value={status} onChange={(event) => chooseView(event.target.value)}><option value="All">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label className="select-control"><ListFilter size={16}/><select aria-label="Filter by priority" value={priority} onChange={(event) => { setPriority(event.target.value); setUrgentOnly(false); }}><option value="All">All priorities</option>{PRIORITIES.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label className="select-control sort-control"><ArrowDownUp size={15}/><select aria-label="Sort bugs" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="priority">Priority</option></select></label>
              </div>
            </div>
            {filtersActive && <div className="filter-line"><span>{urgentOnly ? 'Urgent bugs' : 'Filters applied'}{ready && ` · ${filtered.length} of ${bugs.length} results`}</span><button className="text-button" onClick={clearFilters}>Clear filters <X size={14} /></button></div>}
            {loading ? <div className="empty-state" role="status"><RefreshCw size={28} className="spin" /><h3>Loading bug reports…</h3></div>
            : loadError ? <div className="empty-state" role="alert"><div className="empty-icon error-icon"><AlertCircle size={28}/></div><h3>Couldn't load bugs</h3><p>{loadError}. Check the API and database connection.</p><button className="button secondary" onClick={() => loadBugs()}><RefreshCw size={16} /> Retry</button></div>
            : <IssueTable issues={filtered} hasBugs={bugs.length > 0} onEdit={(bug) => setForm({ bug })} onDelete={setDeleting} onCreate={() => setForm({ bug: null })} onClear={clearFilters} />}
            <footer className="panel-footer"><span>{ready ? `Showing ${filtered.length} of ${bugs.length} bugs` : 'Waiting for API'}</span><span><span className="footer-dot"/> {ready ? 'MongoDB-backed workspace' : 'Not synchronized'}</span></footer>
          </section>
        </div>
      </main>
      {notice && <div className="toast" role="status"><CheckCircle2 size={21} /><span>{notice}</span><button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={17} /></button></div>}
      {form && <BugForm bug={form.bug} onSave={saveBug} onClose={() => setForm(null)} />}
      {deleting && <DeleteDialog bug={deleting} onDelete={deleteBug} onClose={() => setDeleting(null)} />}
    </div>
  );
}
