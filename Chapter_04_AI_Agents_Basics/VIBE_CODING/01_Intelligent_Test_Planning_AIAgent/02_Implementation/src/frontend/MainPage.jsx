import { useState } from 'react';
import { marked } from 'marked';
import { api } from './api.js';

// Escape raw HTML so Jira/LLM content can never inject markup; Markdown still renders.
const render = (md) => marked.parse(md.replace(/&/g, '&amp;').replace(/</g, '&lt;'));

export default function MainPage() {
  const [issueKey, setIssueKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (loading) return;
    const key = issueKey.trim().toUpperCase();
    if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(key)) { setError('Enter a valid Jira issue ID, e.g. QA-123.'); return; }
    setLoading(true); setError('');
    try {
      setResult(await api('/api/testplan', { issueKey: key }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card reply">
        {loading && <p className="muted center">Fetching {issueKey.toUpperCase()} from Jira and generating the test plan…</p>}
        {!loading && !result && !error && <p className="muted center">Reply with Test Plan will appear here.</p>}
        {!loading && error && <p className="error">{error}</p>}
        {!loading && result && (
          <>
            <div className="meta">
              Source: <a href={result.source.url} target="_blank" rel="noreferrer">{result.source.key}</a> — {result.source.summary}
              <span className="muted"> · {result.provider}</span>
              <button className="small" onClick={() => navigator.clipboard.writeText(result.plan)}>Copy Markdown</button>
            </div>
            {result.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
            <article className="plan" dangerouslySetInnerHTML={{ __html: render(result.plan) }} />
          </>
        )}
      </section>
      <form className="card prompt" onSubmit={submit}>
        <input
          value={issueKey}
          onChange={(e) => setIssueKey(e.target.value)}
          placeholder="Prompt (JIRA Ticket) — e.g. QA-123"
          disabled={loading}
          aria-label="Jira issue ID"
        />
        <button type="submit" disabled={loading || !issueKey.trim()}>{loading ? 'Generating…' : 'Generate'}</button>
      </form>
    </main>
  );
}
