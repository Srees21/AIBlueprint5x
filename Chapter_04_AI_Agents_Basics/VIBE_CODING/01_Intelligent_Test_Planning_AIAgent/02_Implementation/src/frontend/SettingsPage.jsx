import { useEffect, useState } from 'react';
import { api } from './api.js';

const empty = {
  jira: { baseUrl: '', email: '', token: '' },
  llm: { provider: 'groq', groqKey: '', groqModel: '', ollamaUrl: '', ollamaModel: '' },
};

function Status({ s }) {
  if (!s) return null;
  return <p className={s.ok === null ? 'muted' : s.ok ? 'ok' : 'error'}>{s.msg}</p>;
}

export default function SettingsPage() {
  const [form, setForm] = useState(empty);
  const [saved, setSaved] = useState(null); // public settings from server (no secrets)
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState({});

  const load = (s) => {
    setSaved(s);
    // Secrets are never sent to the browser; the fields stay blank = keep server value.
    setForm({ jira: { ...s.jira, token: '' }, llm: { ...s.llm, groqKey: '' } });
  };

  useEffect(() => {
    api('/api/settings').then(load).catch((e) => setStatus({ save: { ok: false, msg: e.message } }));
  }, []);

  const set = (group, field) => (e) =>
    setForm((f) => ({ ...f, [group]: { ...f[group], [field]: e.target.value } }));

  async function run(name, fn) {
    if (busy) return;
    setBusy(name); setStatus((s) => ({ ...s, [name]: { ok: null, msg: 'Working…' } }));
    try {
      const msg = await fn();
      setStatus((s) => ({ ...s, [name]: { ok: true, msg } }));
    } catch (e) {
      setStatus((s) => ({ ...s, [name]: { ok: false, msg: e.message } }));
    } finally { setBusy(''); }
  }

  const testJira = () => run('jira', async () => (await api('/api/test/jira', { jira: form.jira })).message);
  const testLLM = () => run('llm', async () => (await api('/api/test/llm', { llm: form.llm })).message);
  const save = () => run('save', async () => { load(await api('/api/settings', form)); return 'Saved for this server session.'; });

  const g = form.llm.provider === 'groq';
  return (
    <main className="page">
      <section className="card">
        <h2>JIRA Connection</h2>
        <label>URL<input value={form.jira.baseUrl} onChange={set('jira', 'baseUrl')} placeholder="https://your-domain.atlassian.net" /></label>
        <label>Email<input value={form.jira.email} onChange={set('jira', 'email')} placeholder="you@example.com" /></label>
        <label>Token<input type="password" value={form.jira.token} onChange={set('jira', 'token')}
          placeholder={saved?.jira.tokenSet ? '•••••• configured on server (leave blank to keep)' : 'Jira API token'} autoComplete="off" /></label>
        <button onClick={testJira} disabled={!!busy}>Test Connection</button>
        <Status s={status.jira} />
      </section>

      <section className="card">
        <h2>LLM Configuration</h2>
        <label className="radio"><input type="radio" checked={!g} onChange={() => setForm((f) => ({ ...f, llm: { ...f.llm, provider: 'ollama' } }))} /> 1. Ollama Connection</label>
        {!g && <div className="indent">
          <label>Ollama URL<input value={form.llm.ollamaUrl} onChange={set('llm', 'ollamaUrl')} placeholder="http://localhost:11434" /></label>
          <label>Model<input value={form.llm.ollamaModel} onChange={set('llm', 'ollamaModel')} placeholder="e.g. a locally installed model name" /></label>
        </div>}
        <label className="radio"><input type="radio" checked={g} onChange={() => setForm((f) => ({ ...f, llm: { ...f.llm, provider: 'groq' } }))} /> 2.&nbsp;<a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Groq.com ↗</a>&nbsp;(API Key)</label>
        {g && <div className="indent">
          <label>API Key<input type="password" value={form.llm.groqKey} onChange={set('llm', 'groqKey')}
            placeholder={saved?.llm.groqKeySet ? '•••••• configured on server (leave blank to keep)' : 'Groq API key'} autoComplete="off" /></label>
          <label>Model<input value={form.llm.groqModel} onChange={set('llm', 'groqModel')} /></label>
        </div>}
        <button onClick={testLLM} disabled={!!busy}>{g ? 'Test Groq.com' : 'Test Local LLM'}</button>
        <Status s={status.llm} />
      </section>

      <div className="actions">
        <button onClick={save} disabled={!!busy}>Save settings</button>
        <Status s={status.save} />
      </div>
    </main>
  );
}
