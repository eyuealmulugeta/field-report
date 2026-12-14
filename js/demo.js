// ?demo: the app with Report #100's project and no server, for checking on a phone or in a browser.
// Nothing leaves the browser. The crew names are placeholders, not the real crew.
import { typesFor } from './model/notif.js';   // 3.29.0

export const DEMO_TODAY = '2026-10-20';

// 2.46.0 (owner): ?demo&sim opens the project simulation instead (tests/sim/fr-sim.json, written by the simulation's
// loader). The file stays on the computer that runs the tests: it is never uploaded, so on the live site ?demo&sim is
// the plain demo. Made-up people and figures only, in the browser's memory: nothing is sent anywhere.
let SIM = null;
export async function loadSim(url = './tests/sim/fr-sim.json') {
  try { const r = await fetch(url, { cache: 'no-store' }); SIM = r.ok ? await r.json() : null; } catch { SIM = null; }
  return !!SIM;
}
export const demoToday = () => (SIM && SIM.today) || DEMO_TODAY;

/** The simulation's answers; null lets the plain demo answer. */
function simServer(action, body) {
  const S = SIM, p = S.project, q = new URLSearchParams(location.search);
  const answer = name => S.answers[String(name || '').slice(0, 10)] || null;
  switch (action) {
    case 'getconfig': return { ok: true, rev: 1, projects: [p] };
    case 'myProjects': return { ok: true, projects: [{ proj: p.code, cc: p.cc, name: p.name, location: p.location, staff: S.setup.staff, ...(q.has('pm') ? { crewApprove: true, hoursEdit: true, tradeWages: S.tradeWages || {}, crewWait: [] } : {}) }] };
    case 'getSetup': return { ok: true, proj: body.proj, setup: S.setup };
    case 'list': return { ok: true, reports: body.month ? S.review.filter(x => x.date.startsWith(body.month)) : S.review, events: [] };
    case 'projectDays': return { ok: true, days: S.review.map(x => ({ date: x.date, no: x.no, status: x.status, version: x.version, by: x.preparedBy, name: x.name, at: x.uploadedAt })) };
    case 'dayOff': return { ok: true, dayOff: body.undo ? {} : { [body.date]: { k: body.k || 'Holiday', note: body.note || '', by: 'Demo', at: new Date().toISOString() } } };   // 3.6.0
    case 'reqList': return { ok: true, reqs: {}, engineers: [{ id: 'SE1', name: 'Demo engineer', n: 5 }] };   // 3.8.0
    case 'reqReport': { const r = { to: 'SE1', toName: 'Demo engineer', by: 'Demo', no: body.no || 0, note: body.note || '', due: body.due || '', at: new Date().toISOString(), seen: '', sub: '', cx: body.cancel ? new Date().toISOString() : '', log: [{ e: body.cancel ? 'Cancelled' : 'Requested', at: new Date().toISOString(), by: 'Demo', to: 'Demo engineer' }] }; return { ok: true, req: r, reqs: { [body.date]: r } }; }
    case 'reqSeen': return { ok: true };
    case 'status': { const a = answer(body.name); return a ? { ok: true, found: true, report: { name: body.name, ...a } } : { ok: true, found: false }; }
    case 'inbox': return { ok: true, items: S.inbox || [], me: null };
    case 'review': { const r = S.review.find(x => x.name === body.name); if (r) r.status = { approve: 'approved', changes: 'changes', reopen: 'changes' }[body.decision] || r.status; return { ok: true, report: r || {} }; }
    default: return null;
  }
}

const staff = [
  ...['Abebe K.', 'Dawit T.', 'Henok A.', 'Kebede M.', 'Mulugeta S.', 'Tesfaye B.', 'Yonas G.', 'Bereket H.', 'Samuel W.', 'Getachew L.', 'Solomon D.']
    .map((name, i) => ({ id: `W${i + 1}`, name, trade: 'Welder' })),
  ...['Beza Girma', 'Selam M.', 'Tigist A.', 'Meron K.', 'Hana T.', 'Ruth B.', 'Liya S.']
    .map((name, i) => ({ id: `D${i + 1}`, name, trade: 'DL' })),
];

const setup = {
  staff,
  zones: ['Zone C1', 'Zone C2', 'Zone D', 'Fence'],
  activities: ['Wall cladding', 'Roof sheeting', 'Bracing', 'Welding', 'Painting'],
  tasks: [
    { id: 't1', name: 'Steel columns erection', unit: 'pcs', total: 48, done: 30 },
    { id: 't2', name: 'Roof trusses', unit: 'pcs', total: 24, done: 10 },
    { id: 't3', name: 'Wall cladding', unit: 'm²', total: 1800, done: 640 },
    { id: 't4', name: 'Gutters and downpipes', unit: '%', total: 0, done: 0 },
  ],
  milestones: [{ id: 'm1', name: 'Roof structure complete', payment: true }, { id: 'm2', name: 'Cladding complete', payment: false }],
  equipment: ['Mobile crane 25 t', 'Welding machine', 'Scissor lift'],
  materials: ['Roof sheet 0.5 mm', 'Wall panel 50 mm', 'Self-drilling screws', 'Flashing'],
};

const project = {
  key: 'ETH_MJO_CHB', cc: 'ETH', code: 'MJO', pn: 'CHB', name: 'CHB Warehouse', client: 'Demo client', address: 'Modjo',
  siteName: 'Modjo, Ethiopia', location: 'Modjo, Ethiopia', defStart: '08:00', defEnd: '17:00', nwDow: [0], nonWorking: [], day: 99,
};

/** The office's answers in the demo: two approved, one sent back, one waiting. */
const ANSWERS = {
  '2026-10-14': { status: 'approved', comments: [{ at: '2026-10-15T07:40:00Z', by: 'Office', kind: 'approve', text: '' }] },
  '2026-10-15': { status: 'approved', comments: [{ at: '2026-10-16T08:05:00Z', by: 'Office', kind: 'approve', text: '' }] },
  '2026-10-16': { status: 'changes', version: 1, comments: [{ at: '2026-10-17T09:12:00Z', by: 'Office', kind: 'changes', text: 'Add the crane hours under Equipment and a photo of grid 4.' }] },
  '2026-10-17': { status: 'submitted', comments: [] },
};

const sent = new Map();   // file name -> versions sent in this demo session

/** Demo devices for the Admin's list (sample data, demo only). */
const DEVICES = [
  { email: 'abebe@example.com', dev: 'demo0001aaaa', st: 'wait', name: 'Abebe K', role: 'engineer', first: '2026-10-17T06:05:00Z', ip: '196.188.34.10', loc: 'Modjo, Oromia, Ethiopia', ua: 'Android 13; SM-A145F · Chrome', mode: 'app' },
  { email: 'demo@example.com', dev: 'demo0002bbbb', st: 'ok', name: 'Demo Engineer', role: 'engineer', first: '2026-10-01T05:40:00Z', ip: '196.188.1.2', loc: 'Addis Ababa, Ethiopia', ua: 'Android 14; Pixel 7 · Chrome', by: 'Demo Admin', at: '2026-10-01T06:00:00Z' },
  { email: 'dawit@example.com', dev: 'demo0003cccc', st: 'deny', name: 'Dawit T', role: 'engineer', first: '2026-10-12T15:20:00Z', ip: '102.218.50.7', loc: 'Nairobi, Kenya', ua: 'Windows NT 10.0; Win64; x64 · Chrome', by: 'Demo Admin', at: '2026-10-12T15:30:00Z' },
];

/** Demo notifications for Today (sample data, demo only). */
const INBOX = [
  { t: '2026-10-20T14:10:00Z', h: 'Changes requested · Modjo Chemical Store', m: 'Report No. 41 (19 Oct)\nAdd the crane hours, please.', c: 'rev-1', l: '#go=day/2026-10-19/MJO/99', f: 'Demo Admin' },
  { t: '2026-10-20T09:02:00Z', h: 'Test from Demo Engineer', m: 'Sent by Demo Engineer (demo) at 12:02. Notifications work on this phone.', c: 'test-demo', f: 'Demo Engineer' },
  { t: '2026-10-19T16:30:00Z', h: 'Approved · Modjo Chemical Store', m: 'Report No. 40 (18 Oct)', c: 'rev-0', f: 'Demo Admin' },
  { t: '2026-10-18T17:05:00Z', h: 'MISSING REPORT · Modjo Chemical Store', m: 'No report or no-work notice for 18 Oct.', c: 'miss', f: 'Field Report' },
];

/** Demo refused sign-ins for the Admin (sample data, demo only). */
const REFUSED = [
  { at: '2026-10-17T06:05:00Z', email: 'abebe@example.com', name: 'Abebe K', why: 'wait', n: 3, mode: 'app', ua: 'Android 13; SM-A145F · Chrome' },
  { at: '2026-10-12T15:20:00Z', email: 'dawit@example.com', name: 'Dawit T', why: 'deny', n: 1, mode: 'browser', ua: 'Windows NT 10.0; Win64; x64 · Chrome' },
];

const wait = ms => new Promise(r => setTimeout(r, ms));

// 2.6.0: what a reviewer sees in the demo: the site's reports and the crew waiting for wages.
const REVIEW = [
  { name: '2026-10-20_ETH_MJO_041.pdf', date: '2026-10-20', no: '041', status: 'submitted', version: 1, preparedBy: 'Abebe K', uploadedBy: 'ABK', uploadedAt: '2026-10-20T14:40:00Z', crew: 14, delayH: 2, requests: 1, comments: [] },
  { name: '2026-10-19_ETH_MJO_040.pdf', date: '2026-10-19', no: '040', status: 'approved', version: 2, preparedBy: 'Abebe K', uploadedBy: 'ABK', uploadedAt: '2026-10-19T15:05:00Z', crew: 12, delayH: 0, requests: 0, reviewedBy: 'Sara M', reviewedAt: '2026-10-19T17:10:00Z', comments: [] },
];
const CREW_WAIT = [{ id: 'cw1', name: 'Girma T', trade: 'Mason', wage: 0, tradeWage: 450 }, { id: 'cw2', name: 'Lemlem A', trade: 'Mason', wage: 0, tradeWage: 450 }];

const NOTIF = { prefs: { off: [], q: null }, locked: [] };   // 3.29.0

export async function demoServer(action, body) {
  await wait(250);
  const s = SIM && simServer(action, body);
  if (s) return s;
  switch (action) {
    case 'signin': {
      // demo only: ?demo&newdevice shows the refusal a new device gets; ?demo&admin signs in as the Admin
      const q = new URLSearchParams(location.search);
      // 2.83.0: ?demo&unauth: an email the Admin has not added
      if (q.has('unauth')) return { ok: false, code: 'AUTH', error: 'Unauthorized user, please contact the Admin', ticket: 'demo' };
      if (q.has('newdevice')) return { ok: false, code: 'DEVICE', error: 'This phone is new, so the Admin must approve it first. The Admin has been told. Sign in again after the approval.', status: 'wait', ticket: '', whereUrl: '' };
      return { ok: true, token: 'demo', who: 'demo', role: q.has('admin') ? 'admin' : q.has('pm') ? 'coordinator' : q.has('viewer') ? 'viewer' : 'engineer', email: 'demo@example.com', name: q.has('pm') ? 'Demo Project Engineer' : 'Demo Engineer', days: 30 };
    }
    case 'devices': return { ok: true, devices: DEVICES, refused: REFUSED };
    // 3.29.0: Me › Notifications I get, kept in this page's memory only (?demo&admin shows the Admin's locks)
    case 'notifGet': case 'notifPut': case 'notifLock': {
      const adm = new URLSearchParams(location.search).has('admin');
      if (action === 'notifPut') NOTIF.prefs = { off: (body.off || []).filter(k => !NOTIF.locked.includes(k)), q: body.quiet || null };
      if (action === 'notifLock' && adm) NOTIF.locked = body.locked || [];
      return { ok: true, types: typesFor(adm ? 'admin' : 'engineer'), prefs: NOTIF.prefs, locked: NOTIF.locked, admin: adm };
    }
    case 'devDecide': {
      const d = DEVICES.find(x => x.dev === body.device);
      if (d) Object.assign(d, { st: body.decision === 'approve' ? 'ok' : 'deny', by: 'Demo Admin', at: new Date().toISOString() });
      return { ok: true, devices: DEVICES };
    }
    case 'getconfig': return { ok: true, rev: 1, projects: [project] };
    case 'myProjects': { const pm = new URLSearchParams(location.search).has('pm');   // 2.6.0: a reviewer sees the crew waiting with their wages
      return { ok: true, projects: [{ proj: 'MJO', cc: 'ETH', name: project.name, location: project.location, staff, ...(pm ? { crewApprove: true, hoursEdit: true, tradeWages: { Mason: 450 }, crewWait: CREW_WAIT.filter(x => !x.ok) } : {}) }] }; }
    case 'spotMedia': return { ok: true, fileId: 'demo' };
    case 'galleryAsk': return { ok: true, sent: 2, push: true };   // 2.93.0
    case 'spotPut': return { ok: true, note: { id: body.id, proj: body.proj, at: new Date().toISOString(), madeAt: body.madeAt || '', by: 'demo@amistad.test', byName: 'Demo Engineer', about: body.about || 'The project', tone: body.tone || '', cat: body.visit ? 'Visit' : body.cat || 'Other', note: body.note || '', media: [], ...(body.visit ? { visit: body.visit } : {}) } };   // 2.92.0: as the script answers
    case 'hoursPut': Object.assign(project, { defStart: body.defStart, defEnd: body.defEnd, remindAt: body.remindAt, nwDow: body.nwDow }); return { ok: true, project: { code: body.proj } };
    case 'crewOk': { let n = 0; for (const x of CREW_WAIT) if (body.wages[x.id]) { x.ok = true; x.wage = body.wages[x.id]; n++; } return { ok: true, approved: n, crewWait: CREW_WAIT.filter(x => !x.ok), tradeWages: { Mason: 450 } }; }
    case 'list': return { ok: true, reports: body.month ? REVIEW.filter(x => x.date.startsWith(body.month)) : REVIEW, events: [] };   // 3.9.0: one month
    case 'projectDays': return { ok: true, days: REVIEW.map(x => ({ date: x.date, no: x.no, status: x.status, version: x.version, by: x.preparedBy, name: x.name })) };
    case 'dayOff': return { ok: true, dayOff: body.undo ? {} : { [body.date]: { k: body.k || 'Holiday', note: body.note || '', by: 'Demo', at: new Date().toISOString() } } };   // 3.6.0
    case 'reqList': return { ok: true, reqs: {}, engineers: [{ id: 'SE1', name: 'Demo engineer', n: 5 }] };   // 3.8.0
    case 'reqReport': { const r = { to: 'SE1', toName: 'Demo engineer', by: 'Demo', no: body.no || 0, note: body.note || '', due: body.due || '', at: new Date().toISOString(), seen: '', sub: '', cx: body.cancel ? new Date().toISOString() : '', log: [{ e: body.cancel ? 'Cancelled' : 'Requested', at: new Date().toISOString(), by: 'Demo', to: 'Demo engineer' }] }; return { ok: true, req: r, reqs: { [body.date]: r } }; }
    case 'reqSeen': return { ok: true };
    case 'review': { const r = REVIEW.find(x => x.name === body.name); if (r) { r.status = { approve: 'approved', changes: 'changes', reopen: 'changes' }[body.decision] || r.status; r.reviewedBy = 'Demo Project Engineer'; r.reviewedAt = new Date().toISOString(); } return { ok: true, report: r || {} }; }
    case 'getSetup': return { ok: true, proj: body.proj, setup };
    case 'sync': return { ok: true, t: Date.now(), build: 'demo' };
    case 'crewPropose': return { ok: true, added: (body.people || []).length, crewWait: (body.people || []).map(x => ({ name: x.name, trade: x.trade })), tradeWages: body.trades || {} };
    case 'attendance': return { ok: true, proj: body.proj, date: body.date, rows: (body.rows || []).length, at: new Date().toISOString() };
    case 'nowork': return { ok: true, name: `${body.date}_ETH_MJO_CHB_NW.json` };
    case 'reportNo': return { ok: true, no: Number((/_(\d{3,4})(?:_[A-Z0-9]{2,4})?\.pdf$/.exec(body.name) || [])[1]) || 1, name: body.name };   // demo: the phone's own number
    case 'numbers': return { ok: true, code: body.code, nos: {} };   // 3.3.0 demo: no server numbers
    case 'upload': {
      // demo only: ?demo&offline (or __demoOffline = true) shows the report waiting in the outbox
      if (globalThis.__demoOffline ?? new URLSearchParams(location.search).has('offline')) return { ok: false, code: 'OFFLINE', error: 'No connection. It is saved on this phone.' };
      const v = (sent.get(body.name) || (ANSWERS[body.name.slice(0, 10)] || {}).version || 0) + 1;
      sent.set(body.name, v);
      return { ok: true, name: body.name, fileName: body.name, version: v, status: 'submitted', size: Math.round((body.data || '').length * 0.75), uploadedAt: new Date().toISOString() };
    }
    case 'status': {
      const a = ANSWERS[String(body.name || '').slice(0, 10)];
      return a ? { ok: true, found: true, report: { name: body.name, status: a.status, version: a.version || 1, comments: a.comments || [] } } : { ok: true, found: false };
    }
    case 'draftGet': return { ok: true, found: false };
    case 'draftPut': return { ok: true, at: Date.now() };
    case 'draftDel': return { ok: true };
    case 'ping': return { ok: true, who: 'DEMO', pushAppId: '' };
    case 'inbox': return { ok: true, items: INBOX, me: new URLSearchParams(location.search).has('locked') ? { name: 'Abebe Kebede', position: 'Site Engineer', locked: true, st: 'active' } : null };
    case 'profilePut': return { ok: true, me: null };
    case 'sigPut': return { ok: true };
    case 'sigGet': return { ok: true, sig: '' };
    case 'photoPut': return { ok: true, id: body.id, fileId: `demo-${body.id}` };
    case 'photoGet': return { ok: false, code: 'NOT_FOUND', error: 'The demo keeps no photos in Drive.' };
    default: return { ok: false, error: `The demo does not do "${action}" yet.` };
  }
}

/** Last week as sent, Monday 19 left missing, so the week strip shows every state. */
export function demoDrafts() {
  if (SIM) return JSON.parse(JSON.stringify(SIM.drafts));
  const out = {};
  ['2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17'].forEach((d, i) => {
    out[`MJO|${d}`] = { v: 1, proj: 'MJO', date: d, no: 95 + i, sentAt: Date.parse(d + 'T17:30:00Z'), start: { start: '08:00', end: '17:00', cond: 'Windy', tempC: 17, ground: 'Dry', location: 'Modjo, Ethiopia', done: true }, crew: { rows: [], extra: [], done: true }, items: [], equipment: [], received: [], delays: [], photos: [], requests: [], plan: [], safety: {}, done: {} };
  });
  out['MJO|2026-10-17'].equipment = [
    { name: 'Mobile crane 25 t', qty: 1, hrs: 9, status: 'Active' },
    { name: 'Welding machine', qty: 3, hrs: 9, status: 'Active' },
    { name: 'Scissor lift', qty: 1, hrs: 9, status: 'Idle' },
  ];
  out['MJO|2026-10-17'].requests = [{ id: 'rq1', at: '16:20', category: 'Material', text: 'Self-drilling screws 5.5 x 25', qty: 2000, unit: 'pcs', neededBy: '2026-10-19', priority: 'Urgent', location: '' }];
  out['MJO|2026-10-17'].received = [{ id: 'rx1', at: '10:20', name: 'Roof sheet 0.5 mm', qty: 120, unit: 'pcs', note: 'Delivery note 4471', photos: [] }];
  out['MJO|2026-10-17'].plan = [
    { zone: 'Zone C2', taskId: 't1', task: 'Steel columns erection', text: 'Weld the remaining columns on grid 4' },
    { zone: 'Zone D', taskId: 't2', task: 'Roof trusses', text: 'Lift and bolt trusses 7 and 8' },
    { zone: 'Fence', type: 'Painting', text: 'Primer on the east fence posts' },
  ];
  return out;
}
