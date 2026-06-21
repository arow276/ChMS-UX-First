/* ============================================================================
 * app.js — UI controller, router, and views for Chapel Ops
 * ==========================================================================*/

/* ------------------------------- helpers ----------------------------------*/
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function toast(msg, kind = 'ok') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = `toast toast-${kind}`;
  setTimeout(() => t.classList.add('hidden'), 2600);
}

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}
function fmtDateTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

/* ------------------------------- modal ------------------------------------*/
function openModal(title, bodyHtml, onMount) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = bodyHtml;
  $('#modal-overlay').classList.remove('hidden');
  if (onMount) onMount($('#modal-body'));
}
function closeModal() {
  $('#modal-overlay').classList.add('hidden');
  $('#modal-body').innerHTML = '';
}

/* ------------------------------- state ------------------------------------*/
const state = { route: 'dashboard' };

const NAV = [
  { route: 'dashboard',  label: 'Dashboard',    icon: '◧', perm: 'dashboard.view' },
  { route: 'afcaars',    label: 'AFCAARS Log',  icon: '▤', perm: 'afcaars.view' },
  { route: 'rollups',    label: 'Reports',      icon: '▦', perm: 'rollup.view' },
  { route: 'invocation', label: 'Invocations',  icon: '✦', perm: 'invocation.view' },
  { route: 'users',      label: 'Personnel',    icon: '◍', perm: 'users.manage' },
  { route: 'audit',      label: 'Activity Log', icon: '◷', perm: 'users.manage' },
];

/* ============================ AUTH / SHELL =================================*/
function renderLogin() {
  const wrap = $('#demo-accounts');
  wrap.innerHTML = SEED_USERS.map((u) => {
    const r = ROLES[u.role];
    return `<button class="demo-account" data-user="${esc(u.username)}">
      <span class="demo-dot" style="background:${r.badge}"></span>
      <span class="demo-meta"><strong>${esc(u.username)}</strong><span>${esc(r.name)}</span></span>
    </button>`;
  }).join('');

  $$('.demo-account', wrap).forEach((b) =>
    b.addEventListener('click', () => {
      $('#login-user').value = b.dataset.user;
      $('#login-pass').value = 'chapel';
      $('#login-error').textContent = '';
    })
  );
}

function doLogin(e) {
  e.preventDefault();
  const res = Store.login($('#login-user').value, $('#login-pass').value);
  if (!res.ok) {
    $('#login-error').textContent = res.error;
    return;
  }
  enterApp();
}

function enterApp() {
  $('#login-screen').classList.add('hidden');
  $('#app').classList.remove('hidden');
  state.route = 'dashboard';
  renderShell();
  route();
}

function logout() {
  Store.logout();
  $('#app').classList.add('hidden');
  $('#login-screen').classList.remove('hidden');
  $('#login-form').reset();
  $('#login-error').textContent = '';
}

function renderShell() {
  const user = Store.currentUser();
  const r = Store.role();

  $('#nav').innerHTML = NAV.filter((n) => Store.can(n.perm))
    .map((n) => `<button class="nav-item" data-route="${n.route}">
      <span class="nav-ic">${n.icon}</span><span>${esc(n.label)}</span></button>`)
    .join('');
  $$('#nav .nav-item').forEach((b) =>
    b.addEventListener('click', () => { state.route = b.dataset.route; route(); })
  );

  $('#user-chip').innerHTML = `
    <span class="user-avatar" style="background:${r.badge}">${esc(initials(user.name))}</span>
    <span class="user-meta"><strong>${esc(user.name)}</strong>
    <span class="role-badge" style="--c:${r.badge}">${esc(r.short)}</span></span>`;
}

function initials(name) {
  return name.replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '–';
}

function setHeader(title, sub, actionsHtml) {
  $('#view-title').textContent = title;
  $('#view-sub').textContent = sub || '';
  $('#topbar-actions').innerHTML = actionsHtml || '';
}

function route() {
  $$('#nav .nav-item').forEach((b) =>
    b.classList.toggle('active', b.dataset.route === state.route)
  );
  const view = $('#view');
  view.scrollTop = 0;
  switch (state.route) {
    case 'dashboard':  return viewDashboard(view);
    case 'afcaars':    return viewAfcaars(view);
    case 'rollups':    return viewRollups(view);
    case 'invocation': return viewInvocation(view);
    case 'users':      return viewUsers(view);
    case 'audit':      return viewAudit(view);
    default:           return viewDashboard(view);
  }
}

/* ============================== DASHBOARD ==================================*/
function viewDashboard(view) {
  const now = new Date();
  const monthEntries = Store.entriesInMonth(now.getFullYear(), now.getMonth());
  const agg = Store.buildAggregate(monthEntries);
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  setHeader('Dashboard', `Chapel operations snapshot · ${monthLabel}`);

  const services = (agg.byActivity.worship_service || {}).events || 0;
  const counseling = ((agg.byActivity.counseling || {}).events || 0) + ((agg.byActivity.crisis || {}).events || 0);

  const kpis = [
    { label: 'Activities Logged', value: agg.totals.events, sub: `${agg.count} entries`, color: '#3b6fb6' },
    { label: 'Airmen Reached',    value: agg.totals.attendance, sub: 'total attendance', color: '#4c9a72' },
    { label: 'Worship Services',  value: services, sub: 'this month', color: '#7a5db6' },
    { label: 'Care Sessions',     value: counseling, sub: 'counseling + crisis', color: '#c9772b' },
    { label: 'Chaplain Hours',    value: agg.totals.hours, sub: 'ministry hours', color: '#b6553b' },
  ];

  const maxCap = Math.max(1, ...Object.values(agg.byCapability).map((c) => c.events));
  const capBars = AFCAARS_CAPABILITIES.map((cap) => {
    const c = agg.byCapability[cap.key];
    const pct = Math.round((c.events / maxCap) * 100);
    return `<div class="bar-row">
      <div class="bar-label">${cap.icon} ${esc(cap.name)}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${cap.color}"></div></div>
      <div class="bar-val">${c.events}</div>
    </div>`;
  }).join('');

  const recent = Store.listEntries().slice(0, 6).map(entryRow).join('') ||
    `<p class="empty-note">No activity logged yet.</p>`;

  const rollups = Store.listRollups();
  const pending = rollups.filter((r) => r.status === 'submitted');
  let rollupCard = '';
  if (Store.can('rollup.approve') && pending.length) {
    rollupCard = `<div class="callout callout-warn">
      <strong>${pending.length}</strong> AFCAARS rollup${pending.length > 1 ? 's' : ''} awaiting your approval.
      <button class="btn-link" data-go="rollups">Review →</button></div>`;
  } else if (rollups[0]) {
    const r = rollups[0];
    rollupCard = `<div class="callout">Latest rollup — <strong>${esc(r.label)}</strong>
      ${statusPill(r.status)} <button class="btn-link" data-go="rollups">View reports →</button></div>`;
  }

  view.innerHTML = `
    ${rollupCard}
    <div class="kpi-grid">
      ${kpis.map((k) => `<div class="kpi-card">
        <div class="kpi-accent" style="background:${k.color}"></div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${esc(k.label)}</div>
        <div class="kpi-sub">${esc(k.sub)}</div>
      </div>`).join('')}
    </div>

    <div class="grid-2">
      <section class="panel">
        <h3 class="panel-title">Ministry by capability <span class="muted">· ${esc(monthLabel)}</span></h3>
        <div class="bars">${capBars}</div>
      </section>
      <section class="panel">
        <h3 class="panel-title">Recent activity</h3>
        <div class="entry-list">${recent}</div>
      </section>
    </div>`;

  $$('[data-go]', view).forEach((b) =>
    b.addEventListener('click', () => { state.route = b.dataset.go; route(); })
  );
}

function statusPill(status) {
  const map = {
    submitted: ['Pending', 'pending'],
    approved:  ['Approved', 'ok'],
    returned:  ['Returned', 'warn'],
    draft:     ['Draft', 'muted'],
  };
  const [label, cls] = map[status] || [status, 'muted'];
  return `<span class="pill pill-${cls}">${label}</span>`;
}

function entryRow(e) {
  const meta = AFCAARS_ACTIVITY_INDEX[e.activity] || { name: e.activity, icon: '•', color: '#888' };
  const owner = Store.userName(e.ownerId);
  const stat = [];
  if (e.attendance) stat.push(`${e.attendance} reached`);
  if (e.hours) stat.push(`${e.hours}h`);
  if (e.confidential) stat.push('confidential');
  return `<div class="entry-item">
    <span class="entry-ic" style="background:${meta.color}1a;color:${meta.color}">${meta.icon}</span>
    <div class="entry-main">
      <div class="entry-title">${esc(meta.name)} ${e.events > 1 ? `<span class="muted">×${e.events}</span>` : ''}</div>
      <div class="entry-sub">${fmtDate(e.date)} · ${esc(e.unit || '—')} · ${esc(owner)}${stat.length ? ' · ' + stat.join(' · ') : ''}</div>
    </div>
  </div>`;
}

/* ============================== AFCAARS LOG ================================*/
const afState = { capability: 'all', month: 'all' };

function viewAfcaars(view) {
  setHeader('AFCAARS Log', 'Air Force Chaplain Corps Activity & Resource Reporting',
    Store.can('afcaars.create') ? `<button class="btn-primary" id="add-entry">+ Log activity</button>` : '');

  if (Store.can('afcaars.create')) $('#add-entry').addEventListener('click', () => entryModal());

  const months = Array.from(new Set(Store.listEntries().map((e) => e.date.slice(0, 7)))).sort().reverse();

  let entries = Store.listEntries();
  if (afState.capability !== 'all') {
    entries = entries.filter((e) => (AFCAARS_ACTIVITY_INDEX[e.activity] || {}).capabilityKey === afState.capability);
  }
  if (afState.month !== 'all') entries = entries.filter((e) => e.date.slice(0, 7) === afState.month);

  const rows = entries.map((e) => {
    const meta = AFCAARS_ACTIVITY_INDEX[e.activity] || { name: e.activity, color: '#888', capabilityName: '' };
    const canEdit = Store.canModifyEntry(e);
    return `<tr>
      <td>${fmtDate(e.date)}</td>
      <td><span class="dot" style="background:${meta.color}"></span>${esc(meta.name)}
        <div class="cell-sub">${esc(meta.capabilityName)}</div></td>
      <td>${esc(e.unit || '—')}</td>
      <td class="num">${e.events}</td>
      <td class="num">${e.attendance || '—'}</td>
      <td class="num">${e.hours || '—'}</td>
      <td>${e.confidential ? '<span class="pill pill-muted">conf.</span>' : ''}</td>
      <td>${esc(Store.userName(e.ownerId))}</td>
      <td class="row-actions">
        ${canEdit ? `<button class="icon-btn" data-edit="${e.id}" title="Edit">✎</button>
        <button class="icon-btn" data-del="${e.id}" title="Delete">🗑</button>` : ''}
      </td>
    </tr>`;
  }).join('');

  view.innerHTML = `
    <div class="toolbar">
      <select id="f-cap">
        <option value="all">All capabilities</option>
        ${AFCAARS_CAPABILITIES.map((c) => `<option value="${c.key}" ${afState.capability === c.key ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
      </select>
      <select id="f-month">
        <option value="all">All months</option>
        ${months.map((m) => `<option value="${m}" ${afState.month === m ? 'selected' : ''}>${monthName(m)}</option>`).join('')}
      </select>
      <span class="toolbar-count">${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}</span>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th>Date</th><th>Activity</th><th>Unit</th><th class="num">Events</th>
          <th class="num">Reached</th><th class="num">Hrs</th><th>Priv.</th><th>Logged by</th><th></th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="9" class="empty-cell">No entries match these filters.</td></tr>`}</tbody>
      </table>
    </div>`;

  $('#f-cap').addEventListener('change', (e) => { afState.capability = e.target.value; route(); });
  $('#f-month').addEventListener('change', (e) => { afState.month = e.target.value; route(); });
  $$('[data-edit]', view).forEach((b) => b.addEventListener('click', () => entryModal(b.dataset.edit)));
  $$('[data-del]', view).forEach((b) => b.addEventListener('click', () => {
    if (confirm('Delete this AFCAARS entry?')) {
      try { Store.deleteEntry(b.dataset.del); toast('Entry deleted'); route(); }
      catch (err) { toast(err.message, 'err'); }
    }
  }));
}

function monthName(ym) {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function entryModal(editId) {
  const editing = editId ? Store.listEntries().find((e) => e.id === editId) : null;
  const allActs = AFCAARS_CAPABILITIES.map((c) =>
    `<optgroup label="${esc(c.name)}">${c.activities.map((a) =>
      `<option value="${a.key}" ${editing && editing.activity === a.key ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>`
  ).join('');

  openModal(editing ? 'Edit AFCAARS Entry' : 'Log AFCAARS Activity', `
    <form id="entry-form" class="form">
      <div class="form-row">
        <div class="field"><label class="field-label">Date</label>
          <input type="date" name="date" value="${editing ? editing.date : new Date().toISOString().slice(0,10)}" required /></div>
        <div class="field"><label class="field-label">Unit / Location</label>
          <input type="text" name="unit" placeholder="e.g. 335 FS" value="${editing ? esc(editing.unit) : ''}" /></div>
      </div>
      <div class="field"><label class="field-label">Activity</label>
        <select name="activity" id="act-select" required>${allActs}</select></div>
      <div class="form-row" id="metric-row">
        <div class="field"><label class="field-label">Events / sessions</label>
          <input type="number" name="events" min="0" value="${editing ? editing.events : 1}" /></div>
        <div class="field" data-metric="attendance"><label class="field-label">Airmen reached</label>
          <input type="number" name="attendance" min="0" value="${editing ? editing.attendance : 0}" /></div>
        <div class="field"><label class="field-label">Chaplain hours</label>
          <input type="number" name="hours" min="0" step="0.5" value="${editing ? editing.hours : 1}" /></div>
      </div>
      <label class="check" data-metric="confidential">
        <input type="checkbox" name="confidential" ${editing && editing.confidential ? 'checked' : ''} />
        Privileged / confidential communication</label>
      <div class="field"><label class="field-label">Notes <span class="muted">(no PII for privileged contacts)</span></label>
        <textarea name="notes" rows="2">${editing ? esc(editing.notes) : ''}</textarea></div>
      <div class="modal-actions">
        <button type="button" class="btn-ghost" id="cancel-entry">Cancel</button>
        <button type="submit" class="btn-primary">${editing ? 'Save changes' : 'Log activity'}</button>
      </div>
    </form>`, (body) => {
      const adapt = () => {
        const act = AFCAARS_ACTIVITY_INDEX[$('#act-select', body).value];
        const m = act ? act.metrics : [];
        $$('[data-metric]', body).forEach((node) => {
          node.style.display = m.includes(node.dataset.metric) ? '' : 'none';
        });
      };
      adapt();
      $('#act-select', body).addEventListener('change', adapt);
      $('#cancel-entry', body).addEventListener('click', closeModal);
      $('#entry-form', body).addEventListener('submit', (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const data = {
          date: fd.get('date'), activity: fd.get('activity'), unit: fd.get('unit'),
          events: fd.get('events'), attendance: fd.get('attendance'), hours: fd.get('hours'),
          confidential: fd.get('confidential') === 'on', notes: fd.get('notes'),
        };
        try {
          if (editing) { Store.updateEntry(editing.id, data); toast('Entry updated'); }
          else { Store.addEntry(data); toast('Activity logged'); }
          closeModal(); route();
        } catch (err) { toast(err.message, 'err'); }
      });
    });
}

/* =============================== REPORTS ===================================*/
function viewRollups(view) {
  const canSubmit = Store.can('rollup.submit');
  setHeader('AFCAARS Reports', 'Period rollups & approval workflow',
    canSubmit ? `<button class="btn-primary" id="gen-rollup">+ Generate rollup</button>` : '');
  if (canSubmit) $('#gen-rollup').addEventListener('click', generateRollupModal);

  const rollups = Store.listRollups();
  const cards = rollups.map((r) => `
    <div class="rollup-card">
      <div class="rollup-head">
        <div>
          <h3>${esc(r.label)} ${statusPill(r.status)}</h3>
          <p class="muted">${r.entryCount} entries · ${r.snapshot.totals.events} activities · ${r.snapshot.totals.attendance} reached · ${r.snapshot.totals.hours}h</p>
          <p class="muted small">Submitted by ${esc(r.submittedByName)} · ${fmtDateTime(r.submittedAt)}
          ${r.decidedAt ? ` · ${r.status === 'approved' ? 'Approved' : 'Returned'} by ${esc(r.decidedByName)}` : ''}</p>
        </div>
      </div>
      ${r.decisionNote ? `<div class="rollup-note">“${esc(r.decisionNote)}”</div>` : ''}
      <div class="rollup-actions">
        <button class="btn-ghost btn-small" data-view="${r.id}">View detail</button>
        ${r.status === 'submitted' && Store.can('rollup.approve')
          ? `<button class="btn-ok btn-small" data-approve="${r.id}">Approve</button>
             <button class="btn-warn btn-small" data-return="${r.id}">Return</button>` : ''}
      </div>
    </div>`).join('') || `<p class="empty-note">No rollups yet.${canSubmit ? ' Generate one to start the approval workflow.' : ''}</p>`;

  view.innerHTML = `<div class="rollup-list">${cards}</div>`;

  $$('[data-view]', view).forEach((b) => b.addEventListener('click', () => rollupDetailModal(b.dataset.view)));
  $$('[data-approve]', view).forEach((b) => b.addEventListener('click', () => decideModal(b.dataset.approve, 'approved')));
  $$('[data-return]', view).forEach((b) => b.addEventListener('click', () => decideModal(b.dataset.return, 'returned')));
}

function generateRollupModal() {
  const now = new Date();
  const opts = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    opts.push({ y: d.getFullYear(), m: d.getMonth(),
      label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) });
  }
  openModal('Generate AFCAARS Rollup', `
    <form id="rollup-form" class="form">
      <p class="muted">A rollup snapshots all AFCAARS entries for the selected month and submits them to the Wing Chaplain for approval.</p>
      <div class="field"><label class="field-label">Reporting period</label>
        <select name="period">${opts.map((o) => `<option value="${o.y}-${o.m}">${o.label}</option>`).join('')}</select></div>
      <div class="modal-actions">
        <button type="button" class="btn-ghost" id="cancel-rollup">Cancel</button>
        <button type="submit" class="btn-primary">Generate & submit</button>
      </div>
    </form>`, (body) => {
      $('#cancel-rollup', body).addEventListener('click', closeModal);
      $('#rollup-form', body).addEventListener('submit', (ev) => {
        ev.preventDefault();
        const [y, m] = new FormData(ev.target).get('period').split('-').map(Number);
        try { Store.createRollup(y, m); toast('Rollup submitted for approval'); closeModal(); route(); }
        catch (err) { toast(err.message, 'err'); }
      });
    });
}

function rollupDetailModal(id) {
  const r = Store.listRollups().find((x) => x.id === id);
  if (!r) return;
  const caps = AFCAARS_CAPABILITIES.map((cap) => {
    const c = r.snapshot.byCapability[cap.key];
    if (!c.events) return '';
    return `<tr><td><span class="dot" style="background:${cap.color}"></span>${esc(cap.name)}</td>
      <td class="num">${c.events}</td><td class="num">${c.attendance}</td><td class="num">${c.hours}</td></tr>`;
  }).join('');
  const hist = r.history.map((h) =>
    `<li><strong>${esc(h.action)}</strong> — ${esc(h.by)} · ${fmtDateTime(h.ts)}${h.note ? `<br><span class="muted">“${esc(h.note)}”</span>` : ''}</li>`
  ).join('');

  openModal(`AFCAARS Rollup — ${r.label}`, `
    <div class="rollup-detail">
      <p>${statusPill(r.status)} <span class="muted">${r.entryCount} source entries</span></p>
      <table class="data-table compact">
        <thead><tr><th>Capability</th><th class="num">Events</th><th class="num">Reached</th><th class="num">Hours</th></tr></thead>
        <tbody>${caps || '<tr><td colspan="4" class="empty-cell">No activity in this period.</td></tr>'}</tbody>
        <tfoot><tr><th>Total</th><th class="num">${r.snapshot.totals.events}</th>
          <th class="num">${r.snapshot.totals.attendance}</th><th class="num">${r.snapshot.totals.hours}</th></tr></tfoot>
      </table>
      <p class="muted small">Includes ${r.snapshot.totals.confidential} privileged contact(s), reported as counts only.</p>
      <h4 class="mt">Routing history</h4>
      <ul class="history">${hist}</ul>
      <div class="modal-actions"><button class="btn-ghost" id="close-detail">Close</button></div>
    </div>`, (body) => $('#close-detail', body).addEventListener('click', closeModal));
}

function decideModal(id, decision) {
  const isApprove = decision === 'approved';
  openModal(isApprove ? 'Approve Rollup' : 'Return Rollup', `
    <form id="decide-form" class="form">
      <p class="muted">${isApprove ? 'Approve this rollup as the official AFCAARS submission for the period.'
        : 'Return this rollup to the submitter with feedback for rework.'}</p>
      <div class="field"><label class="field-label">Note ${isApprove ? '(optional)' : '(required)'}</label>
        <textarea name="note" rows="3" ${isApprove ? '' : 'required'}></textarea></div>
      <div class="modal-actions">
        <button type="button" class="btn-ghost" id="cancel-decide">Cancel</button>
        <button type="submit" class="${isApprove ? 'btn-ok' : 'btn-warn'}">${isApprove ? 'Approve' : 'Return'}</button>
      </div>
    </form>`, (body) => {
      $('#cancel-decide', body).addEventListener('click', closeModal);
      $('#decide-form', body).addEventListener('submit', (ev) => {
        ev.preventDefault();
        const note = new FormData(ev.target).get('note');
        try { Store.decideRollup(id, decision, note); toast(isApprove ? 'Rollup approved' : 'Rollup returned'); closeModal(); route(); }
        catch (err) { toast(err.message, 'err'); }
      });
    });
}

/* ============================= INVOCATIONS =================================*/
const invState = { text: '', ctx: null };

function viewInvocation(view) {
  const canCreate = Store.can('invocation.create');
  setHeader('Invocation Creator', 'Draft ceremony invocations & prayers');

  const occOpts = Object.entries(INVOCATION_OCCASIONS).map(([k, v]) =>
    `<option value="${k}">${esc(v.name)}</option>`).join('');
  const toneOpts = Object.entries(INVOCATION_TONES).map(([k, v]) =>
    `<option value="${k}">${esc(v.name)}</option>`).join('');
  const valueChecks = Object.entries(INVOCATION_VALUES).map(([k]) =>
    `<label class="chip-check"><input type="checkbox" name="val" value="${k}"> ${k[0].toUpperCase() + k.slice(1)}</label>`).join('');

  const builder = canCreate ? `
    <section class="panel inv-builder">
      <h3 class="panel-title">Compose</h3>
      <form id="inv-form" class="form">
        <div class="form-row">
          <div class="field"><label class="field-label">Occasion</label>
            <select name="occasion">${occOpts}</select></div>
          <div class="field"><label class="field-label">Tone</label>
            <select name="tone" id="tone-sel">${toneOpts}</select></div>
        </div>
        <p class="tone-desc muted small" id="tone-desc"></p>
        <div class="form-row">
          <div class="field"><label class="field-label">Unit / Command</label>
            <input type="text" name="unit" placeholder="e.g. 4th Fighter Wing" /></div>
          <div class="field"><label class="field-label">Honoree / Subject <span class="muted">(optional)</span></label>
            <input type="text" name="honoree" placeholder="e.g. Col. Smith" /></div>
        </div>
        <label class="field-label">Emphasize values <span class="muted">(optional)</span></label>
        <div class="chip-group">${valueChecks}</div>
        <div class="field"><label class="field-label">Custom line <span class="muted">(optional)</span></label>
          <input type="text" name="custom" placeholder="A specific sentence to include" /></div>
        <button type="submit" class="btn-primary btn-block">✦ Generate draft</button>
      </form>
    </section>` : '';

  view.innerHTML = `
    <div class="inv-layout ${canCreate ? '' : 'single'}">
      ${builder}
      <section class="panel inv-output">
        <div class="panel-title-row">
          <h3 class="panel-title">Draft</h3>
          <span id="inv-readtime" class="muted small"></span>
        </div>
        <textarea id="inv-text" class="inv-text" placeholder="${canCreate ? 'Your generated invocation will appear here — edit freely.' : 'You have read-only access to the invocation library below.'}" ${canCreate ? '' : 'readonly'}>${esc(invState.text)}</textarea>
        ${canCreate ? `<div class="inv-actions">
          <input type="text" id="inv-title" placeholder="Title for the library" />
          <button class="btn-ghost btn-small" id="inv-copy">Copy</button>
          <button class="btn-ghost btn-small" id="inv-print">Print</button>
          <button class="btn-primary btn-small" id="inv-save">Save to library</button>
        </div>` : ''}
        <p class="disclaimer">Drafts are a starting point — review and adapt for the occasion, audience, and any guidance on voluntary vs. mandatory observances.</p>
      </section>
    </div>
    <section class="panel">
      <h3 class="panel-title">Invocation library</h3>
      <div id="inv-library" class="inv-library"></div>
    </section>`;

  if (canCreate) {
    const form = $('#inv-form', view);
    const toneDesc = () => { $('#tone-desc').textContent = INVOCATION_TONES[$('#tone-sel').value].desc; };
    toneDesc();
    $('#tone-sel').addEventListener('change', toneDesc);

    const updateReadtime = () => {
      const rt = Invocation.readingTime($('#inv-text').value);
      $('#inv-readtime').textContent = $('#inv-text').value.trim() ? `${rt.words} words · ~${rt.label} spoken` : '';
    };

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const ctx = {
        occasion: fd.get('occasion'), tone: fd.get('tone'),
        unit: fd.get('unit'), honoree: fd.get('honoree'), custom: fd.get('custom'),
        values: fd.getAll('val'),
      };
      invState.ctx = ctx;
      invState.text = Invocation.generate(ctx);
      $('#inv-text').value = invState.text;
      $('#inv-title').value = Invocation.suggestTitle(ctx);
      updateReadtime();
    });

    $('#inv-text').addEventListener('input', () => { invState.text = $('#inv-text').value; updateReadtime(); });
    updateReadtime();

    $('#inv-copy').addEventListener('click', () => {
      navigator.clipboard?.writeText($('#inv-text').value).then(() => toast('Copied to clipboard'),
        () => toast('Copy failed', 'err'));
    });
    $('#inv-print').addEventListener('click', () => printInvocation($('#inv-title').value, $('#inv-text').value));
    $('#inv-save').addEventListener('click', () => {
      const text = $('#inv-text').value.trim();
      if (!text) return toast('Nothing to save', 'err');
      try {
        Store.saveInvocation({
          title: $('#inv-title').value.trim() || 'Untitled invocation',
          occasion: invState.ctx ? invState.ctx.occasion : null,
          tone: invState.ctx ? invState.ctx.tone : null,
          meta: invState.ctx || {}, text,
        });
        toast('Saved to library');
        renderLibrary();
      } catch (err) { toast(err.message, 'err'); }
    });

    // Restore any in-progress title suggestion when text was loaded from library
    if (invState.text && invState.ctx) $('#inv-title').value = Invocation.suggestTitle(invState.ctx);
  }

  renderLibrary();
}

function renderLibrary() {
  const wrap = $('#inv-library');
  if (!wrap) return;
  const items = Store.listInvocations();
  if (!items.length) { wrap.innerHTML = `<p class="empty-note">No saved invocations yet.</p>`; return; }
  wrap.innerHTML = items.map((inv) => {
    const occ = (INVOCATION_OCCASIONS[inv.occasion] || {}).name || 'Custom';
    const tone = (INVOCATION_TONES[inv.tone] || {}).name || '';
    const mine = Store.currentUser().id === inv.authorId || Store.can('users.manage');
    return `<div class="lib-item">
      <div class="lib-main">
        <div class="lib-title">${esc(inv.title)}</div>
        <div class="lib-sub">${esc(occ)}${tone ? ' · ' + esc(tone) : ''} · ${esc(inv.authorName)} · ${fmtDate(inv.createdAt.slice(0,10))}</div>
      </div>
      <div class="lib-actions">
        <button class="btn-ghost btn-small" data-open="${inv.id}">Open</button>
        ${mine ? `<button class="icon-btn" data-rm="${inv.id}" title="Delete">🗑</button>` : ''}
      </div>
    </div>`;
  }).join('');

  $$('[data-open]', wrap).forEach((b) => b.addEventListener('click', () => {
    const inv = Store.listInvocations().find((x) => x.id === b.dataset.open);
    invocationViewModal(inv);
  }));
  $$('[data-rm]', wrap).forEach((b) => b.addEventListener('click', () => {
    if (confirm('Delete this invocation?')) {
      try { Store.deleteInvocation(b.dataset.rm); toast('Deleted'); renderLibrary(); }
      catch (err) { toast(err.message, 'err'); }
    }
  }));
}

function invocationViewModal(inv) {
  if (!inv) return;
  openModal(inv.title, `
    <div class="inv-read">
      <pre class="inv-pre">${esc(inv.text)}</pre>
      <div class="modal-actions">
        <button class="btn-ghost" id="inv-modal-copy">Copy</button>
        <button class="btn-ghost" id="inv-modal-print">Print</button>
        ${Store.can('invocation.create') ? `<button class="btn-primary" id="inv-modal-load">Load into editor</button>` : ''}
        <button class="btn-ghost" id="inv-modal-close">Close</button>
      </div>
    </div>`, (body) => {
      $('#inv-modal-copy', body).addEventListener('click', () =>
        navigator.clipboard?.writeText(inv.text).then(() => toast('Copied')));
      $('#inv-modal-print', body).addEventListener('click', () => printInvocation(inv.title, inv.text));
      $('#inv-modal-close', body).addEventListener('click', closeModal);
      const load = $('#inv-modal-load', body);
      if (load) load.addEventListener('click', () => {
        invState.text = inv.text; invState.ctx = inv.meta || null;
        closeModal();
        if (state.route === 'invocation') route(); else { state.route = 'invocation'; route(); }
      });
    });
}

function printInvocation(title, text) {
  const w = window.open('', '_blank');
  if (!w) return toast('Pop-up blocked', 'err');
  w.document.write(`<html><head><title>${esc(title)}</title>
    <style>body{font-family:'Source Serif 4',Georgia,serif;max-width:42rem;margin:3rem auto;padding:0 2rem;line-height:1.7;color:#1a2236}
    h1{font-size:1.3rem;border-bottom:2px solid #c9a227;padding-bottom:.5rem}
    pre{white-space:pre-wrap;font-family:inherit;font-size:1.05rem}</style></head>
    <body><h1>${esc(title || 'Invocation')}</h1><pre>${esc(text)}</pre></body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}

/* =============================== PERSONNEL =================================*/
function viewUsers(view) {
  setHeader('Personnel & Roles', 'Manage accounts and role-based access',
    `<button class="btn-primary" id="add-user">+ Add account</button>`);
  $('#add-user').addEventListener('click', addUserModal);

  const me = Store.currentUser();
  const rows = Store.listUsers().map((u) => {
    const r = ROLES[u.role];
    return `<tr class="${u.active ? '' : 'row-inactive'}">
      <td><span class="user-avatar sm" style="background:${r.badge}">${esc(initials(u.name))}</span>
        <strong>${esc(u.name)}</strong><div class="cell-sub">@${esc(u.username)}</div></td>
      <td>
        <select data-role="${u.id}" ${u.id === me.id ? 'disabled' : ''}>
          ${Object.values(ROLES).map((ro) => `<option value="${ro.key}" ${u.role === ro.key ? 'selected' : ''}>${esc(ro.name)}</option>`).join('')}
        </select>
      </td>
      <td>${u.active ? '<span class="pill pill-ok">Active</span>' : '<span class="pill pill-muted">Inactive</span>'}</td>
      <td class="row-actions">
        ${u.id === me.id ? '<span class="muted small">you</span>'
          : `<button class="btn-ghost btn-small" data-toggle="${u.id}">${u.active ? 'Deactivate' : 'Activate'}</button>`}
      </td>
    </tr>`;
  }).join('');

  const roleLegend = Object.values(ROLES).map((r) =>
    `<div class="legend-item"><span class="dot" style="background:${r.badge}"></span>
      <strong>${esc(r.name)}</strong> — <span class="muted">${esc(r.desc)}</span></div>`).join('');

  view.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Account</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <section class="panel mt">
      <h3 class="panel-title">Role definitions</h3>
      <div class="legend">${roleLegend}</div>
    </section>`;

  $$('[data-role]', view).forEach((s) => s.addEventListener('change', () => {
    try { Store.updateUserRole(s.dataset.role, s.value); toast('Role updated'); route(); }
    catch (err) { toast(err.message, 'err'); }
  }));
  $$('[data-toggle]', view).forEach((b) => b.addEventListener('click', () => {
    try { Store.toggleUserActive(b.dataset.toggle); route(); }
    catch (err) { toast(err.message, 'err'); }
  }));
}

function addUserModal() {
  openModal('Add Account', `
    <form id="user-form" class="form">
      <div class="form-row">
        <div class="field"><label class="field-label">Full name / rank</label>
          <input type="text" name="name" placeholder="e.g. Ch., Capt. J. Doe" required /></div>
        <div class="field"><label class="field-label">Username</label>
          <input type="text" name="username" placeholder="e.g. jdoe" required /></div>
      </div>
      <div class="form-row">
        <div class="field"><label class="field-label">Role</label>
          <select name="role">${Object.values(ROLES).map((r) => `<option value="${r.key}">${esc(r.name)}</option>`).join('')}</select></div>
        <div class="field"><label class="field-label">Temp password</label>
          <input type="text" name="password" value="chapel" /></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn-ghost" id="cancel-user">Cancel</button>
        <button type="submit" class="btn-primary">Create account</button>
      </div>
    </form>`, (body) => {
      $('#cancel-user', body).addEventListener('click', closeModal);
      $('#user-form', body).addEventListener('submit', (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          Store.addUser({ name: fd.get('name'), username: fd.get('username'), role: fd.get('role'), password: fd.get('password') });
          toast('Account created'); closeModal(); route();
        } catch (err) { toast(err.message, 'err'); }
      });
    });
}

/* ============================== ACTIVITY LOG ===============================*/
function viewAudit(view) {
  setHeader('Activity Log', 'System audit trail');
  const items = Store.listAudit();
  view.innerHTML = `<div class="audit-list">${
    items.map((a) => `<div class="audit-item">
      <span class="audit-action">${esc(a.action)}</span>
      <span class="audit-detail">${esc(a.detail)}</span>
      <span class="audit-meta">${esc(a.userName)} · ${fmtDateTime(a.ts)}</span>
    </div>`).join('') || '<p class="empty-note">No activity recorded.</p>'
  }</div>`;
}

/* ================================ BOOT ====================================*/
function boot() {
  renderLogin();
  $('#login-form').addEventListener('submit', doLogin);
  $('#logout-btn').addEventListener('click', logout);
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal-overlay').addEventListener('click', (e) => { if (e.target.id === 'modal-overlay') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  if (Store.currentUser()) enterApp();
}
boot();
