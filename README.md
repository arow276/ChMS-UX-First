# ✦ Chapel Ops — Air Force Chapel Operations Dashboard

A self-contained, multiuser, role-based operations dashboard for an Air Force
chapel. It bundles an **AFCAARS reporting system** (Air Force Chaplain Corps
Activity & Resource Reporting) with an approval workflow, and an **invocation
creator** for ceremony prayers and remarks. No build step, no server, no API
keys — everything runs in the browser and all data is stored locally.

> ⚠️ Training / demonstration tool only. It is **not** connected to any DoD
> network or system of record, and the seeded data is fictional.

## Features

- **Role-based multiuser access** — five seeded accounts across four roles
  (Wing Chaplain, Chaplain, Religious Affairs Airman, Commander/Viewer). Every
  action is attributed to the signed-in user and gated by a permission matrix.
- **Operations dashboard** — monthly KPIs (activities, Airmen reached, worship
  services, care sessions, chaplain hours), a ministry-by-capability breakdown,
  recent activity, and pending-approval alerts.
- **AFCAARS log** — record ministry activity across the Chaplain Corps
  capability areas (religious observance, pastoral care, resilience, force
  engagement, leadership advisement). The entry form adapts its metrics per
  activity and flags privileged/confidential contacts (counts only, no PII).
- **AFCAARS reports & approval workflow** — generate a period rollup that
  snapshots and aggregates the month's entries, submits it to the Wing Chaplain,
  and routes it through **submitted → approved / returned** with notes and a
  full routing history.
- **Invocation creator** — compose ceremony invocations from occasion, tone
  (inclusive/non-sectarian, interfaith, reflective/secular, Christian, Jewish),
  unit, honoree, and selectable values. Edit freely, estimate spoken length,
  copy, print, and save to a shared library.
- **Personnel management & audit trail** — Wing Chaplains add accounts, change
  roles, and activate/deactivate users; an activity log records key actions.

## Getting started

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

### Demo accounts

All passwords are `chapel`. Click an account on the login screen to autofill.

| Username | Role | Can do |
|---|---|---|
| `wchaplain` | Wing Chaplain | Everything, incl. approve rollups & manage users |
| `jordan` / `rivera` | Chaplain | Log AFCAARS activity, submit rollups, create invocations |
| `tomlin` | Religious Affairs Airman | Enter activity data, submit rollups, draft invocations |
| `cmdr` | Commander / Viewer | Read-only dashboard & reports |

## How it works

| File | Purpose |
|---|---|
| `index.html` | App shell: login screen, sidebar, view container, modal, toast |
| `styles.css` | USAF-blue/navy themed dashboard, responsive layout |
| `data.js` | Reference data: roles, permission matrix, AFCAARS taxonomy, invocation templates, seed users & sample records |
| `store.js` | localStorage persistence, auth/session, permission checks, and all data operations (entries, rollups, invocations, users, audit) |
| `invocation.js` | Invocation drafting engine that composes layered template fragments |
| `app.js` | Router, view rendering, and event wiring for every screen |

State lives in `localStorage` under `chapelops.db.v1`; the signed-in session is
tracked under `chapelops.session.v1`. Passwords are stored hashed (a simple
non-cryptographic hash — appropriate only because this is a local-only demo).

### Roles & permissions

Permissions are explicit per role in the `PERMISSIONS` matrix in `data.js` and
enforced through `Store.can('<permission>')`. The UI hides actions a role can't
perform, and the store re-checks permissions before mutating data, so the two
stay in sync.

## A note on invocations

Generated invocations are a **starting point**, not a finished product. Review
and adapt every draft for the specific occasion and audience, and follow local
guidance on voluntary versus mandatory observances and inclusive language.
