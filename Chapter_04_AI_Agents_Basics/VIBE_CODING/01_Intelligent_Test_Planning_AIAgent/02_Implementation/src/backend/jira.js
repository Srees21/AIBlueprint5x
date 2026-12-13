// Read-only Jira Cloud client (REST API v3). Only GET requests are made.
export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;

async function jiraGet(jira, pathname) {
  if (!jira.baseUrl || !jira.email || !jira.token)
    throw new AppError(500, 'Jira is not configured. Set JIRA_BASE_URL, JIRA_EMAIL and JIRA_TOKEN.');
  const auth = Buffer.from(`${jira.email}:${jira.token}`).toString('base64');
  let res;
  try {
    res = await fetch(jira.baseUrl + pathname, {
      headers: { Authorization: `Basic ${auth}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new AppError(502, 'Could not reach Jira (network error or timeout). Check the base URL.');
  }
  if (res.ok) return res.json();
  const map = {
    400: 'Jira rejected the request (invalid issue ID?).',
    401: 'Jira authentication failed. Check the email and API token.',
    403: 'Permission denied: this account cannot view the issue.',
    404: 'Issue not found, or you do not have permission to view it.',
  };
  throw new AppError(res.status === 401 || res.status === 403 || res.status === 404 ? res.status : 502,
    map[res.status] || `Jira returned HTTP ${res.status}.`);
}

export async function testJira(jira) {
  const me = await jiraGet(jira, '/rest/api/3/myself');
  return `Connected as ${me.displayName || 'Jira user'}.`;
}

// Atlassian Document Format -> plain text (keeps list markers and line breaks).
function adfToText(node, depth = 0) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'mention') return node.attrs?.text || '@user';
  if (node.type === 'inlineCard') return node.attrs?.url || '';
  const kids = (node.content || []).map((c) => adfToText(c, depth + 1));
  switch (node.type) {
    case 'paragraph': case 'heading': case 'codeBlock': case 'blockquote': case 'panel':
      return kids.join('') + '\n';
    case 'listItem': return '- ' + kids.join('').trim() + '\n';
    case 'tableRow': return '| ' + kids.map((k) => k.trim()).join(' | ') + ' |\n';
    default: return kids.join('');
  }
}

const fieldText = (v) => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (v.type === 'doc') return adfToText(v).trim();
  if (Array.isArray(v)) return v.map(fieldText).filter(Boolean).join(', ');
  return v.name || v.value || v.displayName || '';
};

export async function getIssue(jira, key) {
  const d = await jiraGet(jira, `/rest/api/3/issue/${encodeURIComponent(key)}?expand=names`);
  const f = d.fields || {}, names = d.names || {};
  // Custom fields that commonly carry requirements/planning data, found by name.
  const extra = {};
  for (const [id, name] of Object.entries(names)) {
    if (id.startsWith('customfield_') && /acceptance|criteria|sprint|story point|test/i.test(name)) {
      const t = fieldText(f[id]);
      if (t) extra[name] = t;
    }
  }
  return {
    key: d.key,
    url: `${jira.baseUrl}/browse/${d.key}`,
    summary: f.summary || '',
    type: fieldText(f.issuetype),
    status: fieldText(f.status),
    priority: fieldText(f.priority),
    labels: (f.labels || []).join(', '),
    components: fieldText(f.components),
    fixVersions: fieldText(f.fixVersions),
    assignee: fieldText(f.assignee),
    reporter: fieldText(f.reporter),
    parent: f.parent ? `${f.parent.key}: ${f.parent.fields?.summary || ''}` : '',
    links: (f.issuelinks || []).map((l) => {
      const o = l.outwardIssue || l.inwardIssue;
      return o ? `${l.type?.name}: ${o.key} ${o.fields?.summary || ''}` : '';
    }).filter(Boolean),
    subtasks: (f.subtasks || []).map((s) => `${s.key}: ${s.fields?.summary || ''}`),
    description: fieldText(f.description),
    customFields: extra,
  };
}
