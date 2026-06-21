/* ============================================================================
 * data.js — Static reference data for Chapel Ops
 *   - Roles & permission matrix
 *   - AFCAARS activity taxonomy (capabilities → activities)
 *   - Invocation template fragments
 *   - Seed users & sample records
 * Everything below is reference data only; mutable state lives in store.js.
 * ==========================================================================*/

/* ----------------------------- ROLES --------------------------------------*/
/* Roles are ordered by authority. Higher rank inherits nothing automatically;
 * permissions are explicit per role in PERMISSIONS below.                    */
const ROLES = {
  wing_chaplain: {
    key: 'wing_chaplain',
    name: 'Wing Chaplain',
    short: 'Wing Chaplain',
    desc: 'Senior chaplain. Full access: approves AFCAARS rollups and manages users.',
    badge: '#c9a227',
  },
  chaplain: {
    key: 'chaplain',
    name: 'Chaplain',
    short: 'Chaplain',
    desc: 'Logs ministry activity, drafts AFCAARS rollups, and creates invocations.',
    badge: '#3b6fb6',
  },
  religious_affairs: {
    key: 'religious_affairs',
    name: 'Religious Affairs Airman',
    short: 'RA Airman',
    desc: 'Schedules events, enters activity data, and drafts invocations.',
    badge: '#4c9a72',
  },
  viewer: {
    key: 'viewer',
    name: 'Commander / Viewer',
    short: 'Viewer',
    desc: 'Read-only access to the dashboard and approved reports.',
    badge: '#7a8499',
  },
};

/* Capability-style permission flags. Checked via Store.can(perm).            */
const PERMISSIONS = {
  'dashboard.view':    ['wing_chaplain', 'chaplain', 'religious_affairs', 'viewer'],
  'afcaars.view':      ['wing_chaplain', 'chaplain', 'religious_affairs', 'viewer'],
  'afcaars.create':    ['wing_chaplain', 'chaplain', 'religious_affairs'],
  'afcaars.editAny':   ['wing_chaplain'],
  'afcaars.deleteAny': ['wing_chaplain'],
  'rollup.view':       ['wing_chaplain', 'chaplain', 'religious_affairs', 'viewer'],
  'rollup.submit':     ['wing_chaplain', 'chaplain', 'religious_affairs'],
  'rollup.approve':    ['wing_chaplain'],
  'invocation.view':   ['wing_chaplain', 'chaplain', 'religious_affairs', 'viewer'],
  'invocation.create': ['wing_chaplain', 'chaplain', 'religious_affairs'],
  'users.manage':      ['wing_chaplain'],
};

/* --------------------------- AFCAARS TAXONOMY -----------------------------*/
/* AFCAARS = Air Force Chaplain Corps Activity And Resource Reporting System.
 * Activities are grouped under the Chaplain Corps capability areas. Each
 * activity declares which metrics are meaningful so the entry form adapts.
 * Metrics: events (count of occurrences), attendance (people reached),
 * hours (chaplain hours invested), confidential (privileged communication).  */
const AFCAARS_CAPABILITIES = [
  {
    key: 'religious_observance',
    name: 'Provide & Facilitate Religious Observance',
    icon: '⛪',
    color: '#3b6fb6',
    activities: [
      { key: 'worship_service',   name: 'Worship Service',                metrics: ['events', 'attendance', 'hours'] },
      { key: 'religious_ed',      name: 'Religious Education Class',       metrics: ['events', 'attendance', 'hours'] },
      { key: 'rite_sacrament',    name: 'Rite / Ordinance / Sacrament',   metrics: ['events', 'attendance', 'hours'] },
      { key: 'religious_support', name: 'Facilitated Faith-Group Support', metrics: ['events', 'attendance', 'hours'] },
    ],
  },
  {
    key: 'pastoral_care',
    name: 'Provide Pastoral Care',
    icon: '🤝',
    color: '#4c9a72',
    activities: [
      { key: 'counseling',     name: 'Pastoral Counseling Session',   metrics: ['events', 'hours', 'confidential'] },
      { key: 'crisis',         name: 'Crisis Intervention',           metrics: ['events', 'hours', 'confidential'] },
      { key: 'hospital_visit', name: 'Hospital / Bedside Visit',      metrics: ['events', 'hours', 'confidential'] },
      { key: 'family_support', name: 'Family / Casualty Support',     metrics: ['events', 'hours', 'confidential'] },
    ],
  },
  {
    key: 'resilience',
    name: 'Strengthen Resilience',
    icon: '🛡️',
    color: '#c9772b',
    activities: [
      { key: 'resilience_brief', name: 'Resilience / Wellness Briefing', metrics: ['events', 'attendance', 'hours'] },
      { key: 'suicide_prev',     name: 'Suicide Prevention Engagement',  metrics: ['events', 'attendance', 'hours'] },
      { key: 'cism',             name: 'Critical Incident Stress Mgmt',  metrics: ['events', 'attendance', 'hours'] },
      { key: 'retreat',          name: 'Marriage / Single Airman Retreat', metrics: ['events', 'attendance', 'hours'] },
    ],
  },
  {
    key: 'unit_engagement',
    name: 'Engage the Force',
    icon: '✈️',
    color: '#7a5db6',
    activities: [
      { key: 'unit_visit',     name: 'Unit Visitation / Ministry of Presence', metrics: ['events', 'attendance', 'hours'] },
      { key: 'flightline',     name: 'Flightline / Worksite Ministry',         metrics: ['events', 'attendance', 'hours'] },
      { key: 'deployed',       name: 'Deployed / Field Ministry',              metrics: ['events', 'attendance', 'hours'] },
      { key: 'ceremony',       name: 'Ceremony Support / Invocation',          metrics: ['events', 'attendance', 'hours'] },
    ],
  },
  {
    key: 'advisement',
    name: 'Advise Leadership',
    icon: '📋',
    color: '#b6553b',
    activities: [
      { key: 'cmd_advisement',   name: 'Command Advisement',            metrics: ['events', 'hours', 'confidential'] },
      { key: 'accommodation',    name: 'Religious Accommodation Review', metrics: ['events', 'hours'] },
      { key: 'ethics_consult',   name: 'Ethics / Morale Consultation',  metrics: ['events', 'hours', 'confidential'] },
    ],
  },
];

/* Flat lookup helpers built once. */
const AFCAARS_ACTIVITY_INDEX = (() => {
  const idx = {};
  AFCAARS_CAPABILITIES.forEach((cap) => {
    cap.activities.forEach((act) => {
      idx[act.key] = { ...act, capabilityKey: cap.key, capabilityName: cap.name, color: cap.color, icon: cap.icon };
    });
  });
  return idx;
})();

/* --------------------------- INVOCATION DATA ------------------------------*/
/* The invocation creator composes a draft from four layers:
 *   address  → opening salutation (depends on tone)
 *   gathering→ acknowledges the occasion & those assembled
 *   body     → occasion-specific petition (depends on occasion)
 *   values   → optional value/virtue phrases the user selects
 *   closing  → benediction (depends on tone)
 * All language is written to be appropriate for a religiously diverse force.  */
const INVOCATION_OCCASIONS = {
  change_of_command: {
    name: 'Change of Command',
    body: (c) =>
      `As ${c.unit || 'this unit'} marks this change of command, we are mindful of the trust ` +
      `placed in those who lead. We give thanks for the faithful service of the outgoing commander, ` +
      `and we ask for wisdom, courage, and humility for ${c.honoree || 'the incoming commander'} ` +
      `as they take up the responsibility of caring for these Airmen and their families.`,
  },
  promotion: {
    name: 'Promotion / Reenlistment',
    body: (c) =>
      `We gather to recognize ${c.honoree || 'one of our own'}, whose dedication has earned ` +
      `this advancement. May the honor of this moment be matched by a renewed commitment to ` +
      `the Airmen they serve alongside and the mission they share.`,
  },
  retirement: {
    name: 'Retirement',
    body: (c) =>
      `Today we honor ${c.honoree || 'a faithful servant'} at the close of a career of devoted service. ` +
      `We are grateful for the years given, the sacrifices made, and the example set. ` +
      `As this chapter closes, may the road ahead be marked by peace, purpose, and well-earned rest.`,
  },
  dining: {
    name: 'Dining-In / Dining-Out',
    body: (c) =>
      `As we gather around this table in fellowship and tradition, we give thanks for the bonds ` +
      `of comradeship that sustain us. Bless this food, this company, and the heritage of ` +
      `${c.unit || 'this command'} that we celebrate tonight.`,
  },
  memorial: {
    name: 'Memorial / Remembrance',
    body: (c) =>
      `We pause to remember ${c.honoree || 'those we have lost'}, and to hold their memory with honor. ` +
      `Comfort those who grieve, strengthen those who carry on, and let the example of their ` +
      `service remain a light to us all.`,
  },
  commissioning: {
    name: 'Commissioning / Graduation',
    body: (c) =>
      `As these new ${c.honoree || 'officers'} step forward to accept the obligations of service, ` +
      `grant them integrity in their decisions, compassion for those they lead, and the resolve ` +
      `to live up to the oath they take this day.`,
  },
  awards: {
    name: 'Awards / Recognition',
    body: (c) =>
      `We gather to recognize excellence and the quiet dedication that so often goes unseen. ` +
      `May this recognition encourage ${c.honoree || 'those we honor'} and all who serve to ` +
      `continue giving their best for one another and for the mission.`,
  },
  prayer_breakfast: {
    name: 'Prayer Breakfast',
    body: (c) =>
      `As we share this meal and this morning together, we set aside the demands of the mission ` +
      `to be still and grateful. Nourish not only our bodies but our spirits, and unite this ` +
      `${c.unit || 'community'} in hope and common purpose.`,
  },
  activation: {
    name: 'Activation / Standup',
    body: (c) =>
      `As ${c.unit || 'this new unit'} stands up and takes its place in the mission, we ask for ` +
      `a strong foundation: clear purpose, capable hands, and a culture of dignity and respect. ` +
      `May all who serve here find belonging and pride in the work entrusted to them.`,
  },
};

const INVOCATION_TONES = {
  inclusive: {
    name: 'Inclusive / Non-sectarian',
    desc: 'Honors a religiously diverse force; suitable for mandatory formations.',
    address: 'Let us pause together in a moment of reflection.',
    gathering: (c) =>
      `However each of us understands this moment — in prayer, in reflection, or in silent ` +
      `gratitude — we come together with one heart as members of ${c.unit || 'this command'}.`,
    closing: 'May we leave this place renewed in purpose, steadfast in service, and bound together as one. Amen.',
  },
  interfaith: {
    name: 'Interfaith',
    desc: 'Acknowledges many faith traditions by a shared reference to the Divine.',
    address: 'Let us bow our heads and lift our hearts to the One whom we each seek.',
    gathering: (c) =>
      `By whatever name we call upon the Divine, we gather as the family of ${c.unit || 'this command'}, ` +
      `grateful for this day and for one another.`,
    closing: 'We offer this prayer in the many traditions represented here, trusting that our common hope unites us. Amen.',
  },
  reflective: {
    name: 'Reflective / Secular',
    desc: 'A moment of reflection with no religious reference.',
    address: 'Please join me in a moment of reflection.',
    gathering: (c) =>
      `Let us take this brief pause to consider the meaning of this occasion and the people of ` +
      `${c.unit || 'this command'} who make it possible.`,
    closing: 'Let us carry the meaning of this moment forward, in service to one another and to the mission we share.',
  },
  christian: {
    name: 'Christian',
    desc: 'For voluntary observances within the Christian tradition.',
    address: 'Let us pray. Gracious God,',
    gathering: (c) =>
      `we come before You in gratitude, asking Your presence among the men and women of ` +
      `${c.unit || 'this command'} gathered here today.`,
    closing: 'We ask these things in Your holy name. Amen.',
  },
  jewish: {
    name: 'Jewish',
    desc: 'For voluntary observances within the Jewish tradition.',
    address: 'Let us turn our hearts in prayer. Eternal God, Source of all blessing,',
    gathering: (c) =>
      `we gather as a community within ${c.unit || 'this command'}, grateful for the gift of this ` +
      `day and for the privilege of standing together.`,
    closing: 'May the One who makes peace in the heavens bring peace to us and to all who serve. Amen.',
  },
};

/* Optional virtue phrases the author can fold into the body. */
const INVOCATION_VALUES = {
  integrity:  'Let integrity guide every word and every decision made here.',
  service:    'Remind us that to lead is to serve, and to serve is the highest calling.',
  courage:    'Grant courage to those who must do hard things, and steadiness when the way is unclear.',
  family:     'Watch over the families who wait, who sacrifice, and who hold us together.',
  fallen:     'Keep close the memory of those who gave everything; may we be worthy of their example.',
  unity:      'Knit this team together across every difference, that we may stand as one.',
  gratitude:  'Make us mindful of the many gifts we so easily take for granted.',
  hope:       'Where there is weariness, renew hope; where there is doubt, restore purpose.',
};

/* ------------------------------- SEEDS ------------------------------------*/
/* Demo personnel. Passwords are all "chapel" (hashed in store.js at seed). */
const SEED_USERS = [
  { username: 'wchaplain', name: 'Ch., Col. M. Hayes',   role: 'wing_chaplain',     password: 'chapel' },
  { username: 'jordan',    name: 'Ch., Capt. A. Jordan',  role: 'chaplain',          password: 'chapel' },
  { username: 'rivera',    name: 'Ch., 1st Lt. D. Rivera', role: 'chaplain',         password: 'chapel' },
  { username: 'tomlin',    name: 'SrA J. Tomlin',         role: 'religious_affairs', password: 'chapel' },
  { username: 'cmdr',      name: 'Col. R. Vance (CC)',    role: 'viewer',            password: 'chapel' },
];

/* A spread of AFCAARS entries across the current & prior month for demo charts.
 * dayOffset is days before "today"; store.js converts to ISO dates at seed.    */
const SEED_ENTRIES = [
  { dayOffset: 2,  activity: 'worship_service', events: 1, attendance: 84, hours: 3,  confidential: false, owner: 'jordan', unit: '4th FW', notes: 'Sunday Protestant service.' },
  { dayOffset: 2,  activity: 'worship_service', events: 1, attendance: 41, hours: 2,  confidential: false, owner: 'rivera', unit: '4th FW', notes: 'Catholic Mass.' },
  { dayOffset: 3,  activity: 'counseling',      events: 4, attendance: 0,  hours: 5,  confidential: true,  owner: 'jordan', unit: '335 FS', notes: '' },
  { dayOffset: 4,  activity: 'unit_visit',      events: 1, attendance: 60, hours: 4,  confidential: false, owner: 'tomlin', unit: '4 MXG', notes: 'Maintenance group walk-through.' },
  { dayOffset: 5,  activity: 'resilience_brief',events: 1, attendance: 120,hours: 2,  confidential: false, owner: 'rivera', unit: '4 OG',  notes: 'Newcomer resilience brief.' },
  { dayOffset: 6,  activity: 'crisis',          events: 1, attendance: 0,  hours: 3,  confidential: true,  owner: 'jordan', unit: '4 SFS', notes: '' },
  { dayOffset: 7,  activity: 'hospital_visit',  events: 2, attendance: 0,  hours: 2,  confidential: true,  owner: 'rivera', unit: '4 MDG', notes: '' },
  { dayOffset: 9,  activity: 'ceremony',        events: 1, attendance: 200,hours: 2,  confidential: false, owner: 'jordan', unit: '4th FW', notes: 'Change of command invocation.' },
  { dayOffset: 11, activity: 'religious_ed',    events: 1, attendance: 22, hours: 2,  confidential: false, owner: 'tomlin', unit: 'Chapel',notes: 'Bible study.' },
  { dayOffset: 12, activity: 'flightline',      events: 1, attendance: 35, hours: 3,  confidential: false, owner: 'rivera', unit: '335 FS', notes: 'Flightline coffee.' },
  { dayOffset: 16, activity: 'suicide_prev',    events: 1, attendance: 90, hours: 2,  confidential: false, owner: 'jordan', unit: '4 FSS', notes: 'ACE training.' },
  { dayOffset: 20, activity: 'counseling',      events: 3, attendance: 0,  hours: 4,  confidential: true,  owner: 'rivera', unit: '336 FS', notes: '' },
  { dayOffset: 34, activity: 'worship_service', events: 1, attendance: 78, hours: 3,  confidential: false, owner: 'jordan', unit: '4th FW', notes: 'Prior-month service.' },
  { dayOffset: 38, activity: 'cmd_advisement',  events: 2, attendance: 0,  hours: 3,  confidential: true,  owner: 'wchaplain', unit: '4th FW', notes: 'Climate advisement.' },
  { dayOffset: 41, activity: 'retreat',         events: 1, attendance: 28, hours: 8,  confidential: false, owner: 'rivera', unit: 'Chapel', notes: 'Strong Bonds marriage retreat.' },
];
