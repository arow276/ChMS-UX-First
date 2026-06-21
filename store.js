/* ============================================================================
 * store.js — State, persistence, auth, and permissions for Chapel Ops
 *   All data lives in localStorage under a single namespaced key. The app is
 *   "multiuser" in that many distinct accounts share one installation and each
 *   action is attributed to the signed-in user; role-based permissions gate
 *   what each account may do. (Client-only demo — no network/back end.)
 * ==========================================================================*/

const Store = (() => {
  const DB_KEY = 'chapelops.db.v1';
  const SESSION_KEY = 'chapelops.session.v1';

  let db = null;       // { users, entries, rollups, invocations, audit }
  let sessionUser = null;

  /* ----------------------------- utilities ------------------------------- */
  const uid = (p = 'id') =>
    p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* Lightweight, deterministic hash. Not cryptographic — this is a local demo
   * with no server; it simply avoids storing plaintext passwords at rest.    */
  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16);
  }

  const todayISO = () => new Date().toISOString().slice(0, 10);
  function isoFromOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  /* ------------------------------ persistence ---------------------------- */
  function save() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function load() {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      try { db = JSON.parse(raw); } catch (e) { db = null; }
    }
    if (!db) seed();

    const su = localStorage.getItem(SESSION_KEY);
    if (su) sessionUser = db.users.find((u) => u.id === su) || null;
  }

  function seed() {
    db = { users: [], entries: [], rollups: [], invocations: [], audit: [] };

    SEED_USERS.forEach((u) => {
      db.users.push({
        id: uid('usr'),
        username: u.username,
        name: u.name,
        role: u.role,
        passhash: hash(u.password),
        active: true,
        createdAt: todayISO(),
      });
    });

    SEED_ENTRIES.forEach((e) => {
      const ownerId = (db.users.find((u) => u.username === e.owner) || {}).id;
      db.entries.push({
        id: uid('ent'),
        date: isoFromOffset(e.dayOffset),
        activity: e.activity,
        events: e.events,
        attendance: e.attendance,
        hours: e.hours,
        confidential: e.confidential,
        unit: e.unit,
        notes: e.notes,
        ownerId,
        createdAt: isoFromOffset(e.dayOffset),
      });
    });

    log('system', 'Seeded demo data');
    save();
  }

  function log(action, detail) {
    db.audit.unshift({
      id: uid('log'),
      ts: new Date().toISOString(),
      userId: sessionUser ? sessionUser.id : null,
      userName: sessionUser ? sessionUser.name : 'system',
      action,
      detail,
    });
    db.audit = db.audit.slice(0, 200);
  }

  /* -------------------------------- auth --------------------------------- */
  function login(username, password) {
    const u = db.users.find(
      (x) => x.username.toLowerCase() === String(username).trim().toLowerCase()
    );
    if (!u || !u.active) return { ok: false, error: 'Unknown or inactive account.' };
    if (u.passhash !== hash(password)) return { ok: false, error: 'Incorrect password.' };
    sessionUser = u;
    localStorage.setItem(SESSION_KEY, u.id);
    log('login', `${u.name} signed in`);
    save();
    return { ok: true, user: u };
  }

  function logout() {
    if (sessionUser) log('logout', `${sessionUser.name} signed out`);
    sessionUser = null;
    localStorage.removeItem(SESSION_KEY);
    save();
  }

  const currentUser = () => sessionUser;
  const role = () => (sessionUser ? ROLES[sessionUser.role] : null);

  /* Permission check against the PERMISSIONS matrix in data.js. */
  function can(perm) {
    if (!sessionUser) return false;
    const allowed = PERMISSIONS[perm];
    return !!allowed && allowed.includes(sessionUser.role);
  }

  /* --------------------------- AFCAARS entries --------------------------- */
  function listEntries() {
    return [...db.entries].sort((a, b) => b.date.localeCompare(a.date));
  }

  function entriesInMonth(year, month /* 0-based */) {
    return db.entries.filter((e) => {
      const d = new Date(e.date + 'T00:00:00');
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  function addEntry(data) {
    if (!can('afcaars.create')) throw new Error('Not permitted.');
    const entry = {
      id: uid('ent'),
      date: data.date || todayISO(),
      activity: data.activity,
      events: Number(data.events) || 0,
      attendance: Number(data.attendance) || 0,
      hours: Number(data.hours) || 0,
      confidential: !!data.confidential,
      unit: data.unit || '',
      notes: data.notes || '',
      ownerId: sessionUser.id,
      createdAt: new Date().toISOString(),
    };
    db.entries.push(entry);
    log('afcaars.create', `Logged ${AFCAARS_ACTIVITY_INDEX[entry.activity].name}`);
    save();
    return entry;
  }

  function canModifyEntry(entry) {
    if (!sessionUser) return false;
    if (entry.ownerId === sessionUser.id && can('afcaars.create')) return true;
    return can('afcaars.editAny');
  }

  function updateEntry(id, data) {
    const e = db.entries.find((x) => x.id === id);
    if (!e || !canModifyEntry(e)) throw new Error('Not permitted.');
    Object.assign(e, {
      date: data.date,
      activity: data.activity,
      events: Number(data.events) || 0,
      attendance: Number(data.attendance) || 0,
      hours: Number(data.hours) || 0,
      confidential: !!data.confidential,
      unit: data.unit || '',
      notes: data.notes || '',
    });
    log('afcaars.update', `Edited entry ${id}`);
    save();
    return e;
  }

  function deleteEntry(id) {
    const e = db.entries.find((x) => x.id === id);
    if (!e || !canModifyEntry(e)) throw new Error('Not permitted.');
    db.entries = db.entries.filter((x) => x.id !== id);
    log('afcaars.delete', `Deleted entry ${id}`);
    save();
  }

  /* ----------------------------- rollups -------------------------------- */
  /* A rollup is a period snapshot of aggregated AFCAARS data routed through a
   * draft → submitted → approved/returned workflow.                          */
  function buildAggregate(entries) {
    const byCapability = {};
    const byActivity = {};
    let totals = { events: 0, attendance: 0, hours: 0, confidential: 0 };

    AFCAARS_CAPABILITIES.forEach((c) => {
      byCapability[c.key] = { name: c.name, color: c.color, events: 0, attendance: 0, hours: 0 };
    });

    entries.forEach((e) => {
      const meta = AFCAARS_ACTIVITY_INDEX[e.activity];
      if (!meta) return;
      const cap = byCapability[meta.capabilityKey];
      cap.events += e.events;
      cap.attendance += e.attendance;
      cap.hours += e.hours;

      if (!byActivity[e.activity]) {
        byActivity[e.activity] = { name: meta.name, events: 0, attendance: 0, hours: 0 };
      }
      byActivity[e.activity].events += e.events;
      byActivity[e.activity].attendance += e.attendance;
      byActivity[e.activity].hours += e.hours;

      totals.events += e.events;
      totals.attendance += e.attendance;
      totals.hours += e.hours;
      if (e.confidential) totals.confidential += e.events;
    });

    return { byCapability, byActivity, totals, count: entries.length };
  }

  function listRollups() {
    return [...db.rollups].sort((a, b) => b.period.localeCompare(a.period));
  }

  function createRollup(year, month) {
    if (!can('rollup.submit')) throw new Error('Not permitted.');
    const period = `${year}-${String(month + 1).padStart(2, '0')}`;
    const entries = entriesInMonth(year, month);
    const snapshot = buildAggregate(entries);
    const rollup = {
      id: uid('rol'),
      period,
      label: new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      status: 'submitted',
      snapshot,
      entryCount: entries.length,
      submittedById: sessionUser.id,
      submittedByName: sessionUser.name,
      submittedAt: new Date().toISOString(),
      decidedById: null,
      decidedByName: null,
      decidedAt: null,
      decisionNote: '',
      history: [{ ts: new Date().toISOString(), by: sessionUser.name, action: 'Submitted for approval' }],
    };
    db.rollups.unshift(rollup);
    log('rollup.submit', `Submitted AFCAARS rollup for ${rollup.label}`);
    save();
    return rollup;
  }

  function decideRollup(id, decision /* 'approved'|'returned' */, note) {
    if (!can('rollup.approve')) throw new Error('Not permitted.');
    const r = db.rollups.find((x) => x.id === id);
    if (!r) throw new Error('Not found.');
    r.status = decision;
    r.decidedById = sessionUser.id;
    r.decidedByName = sessionUser.name;
    r.decidedAt = new Date().toISOString();
    r.decisionNote = note || '';
    r.history.unshift({
      ts: new Date().toISOString(),
      by: sessionUser.name,
      action: decision === 'approved' ? 'Approved' : 'Returned for rework',
      note: note || '',
    });
    log('rollup.decide', `${decision === 'approved' ? 'Approved' : 'Returned'} rollup ${r.label}`);
    save();
    return r;
  }

  /* ---------------------------- invocations ----------------------------- */
  function listInvocations() {
    return [...db.invocations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function saveInvocation(data) {
    if (!can('invocation.create')) throw new Error('Not permitted.');
    const inv = {
      id: uid('inv'),
      title: data.title || 'Untitled invocation',
      occasion: data.occasion,
      tone: data.tone,
      meta: data.meta || {},
      text: data.text,
      authorId: sessionUser.id,
      authorName: sessionUser.name,
      createdAt: new Date().toISOString(),
    };
    db.invocations.unshift(inv);
    log('invocation.save', `Saved invocation "${inv.title}"`);
    save();
    return inv;
  }

  function deleteInvocation(id) {
    const inv = db.invocations.find((x) => x.id === id);
    if (!inv) return;
    if (inv.authorId !== sessionUser.id && !can('users.manage')) throw new Error('Not permitted.');
    db.invocations = db.invocations.filter((x) => x.id !== id);
    log('invocation.delete', `Deleted invocation "${inv.title}"`);
    save();
  }

  /* ------------------------------- users -------------------------------- */
  function listUsers() {
    return [...db.users].sort((a, b) => a.name.localeCompare(b.name));
  }

  function addUser(data) {
    if (!can('users.manage')) throw new Error('Not permitted.');
    if (db.users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) {
      throw new Error('Username already exists.');
    }
    const u = {
      id: uid('usr'),
      username: data.username.trim(),
      name: data.name.trim(),
      role: data.role,
      passhash: hash(data.password || 'chapel'),
      active: true,
      createdAt: todayISO(),
    };
    db.users.push(u);
    log('users.create', `Created account ${u.username} (${ROLES[u.role].name})`);
    save();
    return u;
  }

  function updateUserRole(id, newRole) {
    if (!can('users.manage')) throw new Error('Not permitted.');
    const u = db.users.find((x) => x.id === id);
    if (!u) return;
    u.role = newRole;
    log('users.update', `Set ${u.username} role to ${ROLES[newRole].name}`);
    save();
  }

  function toggleUserActive(id) {
    if (!can('users.manage')) throw new Error('Not permitted.');
    const u = db.users.find((x) => x.id === id);
    if (!u) return;
    if (u.id === sessionUser.id) throw new Error('You cannot deactivate your own account.');
    u.active = !u.active;
    log('users.update', `${u.active ? 'Activated' : 'Deactivated'} ${u.username}`);
    save();
  }

  function userName(id) {
    const u = db.users.find((x) => x.id === id);
    return u ? u.name : 'Unknown';
  }

  function listAudit() {
    return db.audit;
  }

  function resetAll() {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
    sessionUser = null;
    db = null;
    load();
  }

  /* -------------------------------- init -------------------------------- */
  load();

  return {
    // auth
    login, logout, currentUser, role, can,
    // entries
    listEntries, entriesInMonth, addEntry, updateEntry, deleteEntry, canModifyEntry,
    // aggregates & rollups
    buildAggregate, listRollups, createRollup, decideRollup,
    // invocations
    listInvocations, saveInvocation, deleteInvocation,
    // users / audit
    listUsers, addUser, updateUserRole, toggleUserActive, userName, listAudit,
    // misc
    resetAll,
  };
})();
