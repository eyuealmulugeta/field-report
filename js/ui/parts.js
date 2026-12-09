// Pieces every screen uses: the header, the tab bar, chips, number steppers and the day's step list.

import { html, icon } from '../core/dom.js';
import { PHASES, STEPS, stepStatus, stampLine } from '../model/report.js';
import { APP_VERSION } from '../core/api.js';
import { screenOk, screenOffOnly } from '../model/rules.js';

export const TABS = [
  { id: 'today', title: 'Today', icon: 'home' },
  { id: 'att', title: 'Office', icon: 'users' },   // 2.13.1: the page itself says Attendance   // 2.10.0
  { id: 'reports', title: 'Review', icon: 'doc' },   // 2.55.0 (owner): Review holds Reports and Requests side by side
  // 2.87.0 (owner, 9 Nov): the Quick tab is gone: Log now is the + button on Today, its shortcuts are on Today already
  { id: 'chat', title: 'Discuss', icon: 'chat' },   // 2.73.0 (owner, R4): talk with Central Hub
];   // 2.8.0: Me is the person button at the top right (`head`)

/** 2.6.0: a reviewer or viewer account: Review, Crew and Me. */
export const REVIEW_TABS = [
  { id: 'reports', title: 'Review', icon: 'doc' },   // 2.55.0: Reports and Requests inside
  { id: 'crewrev', title: 'Crew', icon: 'users' },
];
/** 2.7.0: one account (owner, 31 Oct): the PE and GM keep every page of the site and get Review as well. A viewer reads only. */
// 2.16.1: Review before Quick (owner, 1 Nov)
// 2.37.0 (owner): a reviewer's Review and Crew & Hours open from Me, not the tab bar
export const TECH_TABS = [{ id: 'share', title: 'Share work', icon: 'cam' }];   // 2.66.0
export const tabsFor = (kind, rules = null) => kind === 'technician' ? TECH_TABS : (kind === 'viewer' ? REVIEW_TABS.filter(t => t.id !== 'crewrev') : TABS).filter(t => screenOk(rules, t.id) || screenOffOnly(rules, t.id));   // 2.60.0 (G6); 2.74.2: a turned-off tab stays, marked

/** 2.16.1: the GM (an exec account, or GM as position) switches project from a list at the top, as in Central Hub. */
/** 2.35.0: the phone is not signed in to Central Hub's database while reports must also go there (data route Both). */
// 2.42.0 (owner): live updates are on for everyone: whenever they are off, every page asks for the one tap that signs in
// 2.69.0 (owner): connected but reports still not in the database: how many, the database's reason, Send again
// 2.70.0 (owner): signed in, but this project is not linked to the email in Central Hub: said on every page, whatever the route
export const dbBar = (ui, waiting = 0, why = '') => (ui.live === 'none' && ui.liveRoute && ui.liveRoute !== 'script'
  ? html`<div class="db-bar" role="status"><b>This project is not linked to your email in Central Hub.</b> Approvals and changes do not arrive by themselves${waiting ? ` and ${waiting} report${waiting > 1 ? 's are' : ' is'} not in the database` : ''}. Ask the Admin to put you on this project in the Manpower Directory.</div>`
  : ui.liveRoute === 'both' && ui.live === 'on' && waiting
  ? html`<button type="button" class="db-bar" data-act="dbAgain"><b>${waiting} report${waiting > 1 ? 's' : ''} not in the database.</b> ${why || 'Not sent yet.'} · Tap to send again</button>`
  : ui.liveRoute === 'both' && ui.live === 'signin'
  ? html`<button type="button" class="db-bar" data-act="liveConnect"><b>Not connected to the database.</b> Tap to sign in again${waiting ? ` · ${waiting} report${waiting > 1 ? 's' : ''} waiting` : ''}</button>`
  : ui.liveRoute === 'read' && ui.live === 'signin' ? html`<button type="button" class="db-bar" data-act="liveConnect"><b>Live updates are off.</b> Tap to turn them on</button>` : '');

/** 2.93.0 (owner, 12 Nov): the GM and the Project Engineer (or Manager) may add photos from the gallery. */
export const mayGallery = c => isGM(c) || /project (engineer|manager)|\bpe\b|\bpm\b/i.test((c.s.profile || {}).position || '');
export const isGM = c => (c.s.auth || {}).role === 'exec' || /\bgm\b|general manager/i.test((c.s.profile || {}).position || '');
// 2.77.0 (owner, 8 Nov): only the Admin and the GM see the Dashboard, at the bottom of the main screen
/** 2.95.0 (owner R6): the GM's Overview: the Admin and the GM, never the Executive (owner: "no"). */
export const mayBoard = c => (c.s.auth || {}).role !== 'exec' && mayDash(c);
export const mayDash = c => isGM(c) || (c.s.auth || {}).role === 'admin';
export const dashBtn = c => (mayDash(c) ? html`<button type="button" class="btn o dash-btn" data-act="mediaOpen">${icon('cam')}Dashboard: photos and videos</button>` : '');
export const TOP_PROJ = new Set(['today', 'att', 'reports', 'requests', 'penalties', 'store', 'review']);
// 2.17.0: "All projects" on Reports, Requests and Review
export const ALL_PROJ = new Set(['reports', 'requests', 'review']);
export const projTop = (c, all = false) => html`<div class="proj-top"><select data-proj aria-label="Project">${all ? html`<option value="*" ${c.ui && c.ui.allProj ? 'selected' : ''}>All projects</option>` : ''}${c.s.projects.map(x => html`<option value="${x.code}" ${x.code === c.s.proj && !(all && c.ui && c.ui.allProj) ? 'selected' : ''}>${x.name} · ${x.code}</option>`)}</select></div>`;

// 2.55.0: Requests, Review and a report's review light the Review tab
export const tabOf = on => (['requests', 'penalties', 'store', 'review', 'rev'].includes(on) ? 'reports' : on === 'shots' ? 'today' : on);
/** 2.55.0 (owner): the two tabs inside Review. */
/** 2.92.0: Spotlight live is for the Admin and the GM (the database lets no one else read it). */
export const seesSpotLive = c => ['admin', 'exec'].includes(((c && c.s && c.s.auth) || {}).role) || (!!c && !!c.s && isGM(c));
export const reviewTabs = (on, c = null) => html`<div class="seg wide att-tabs rev-tabs" role="group" aria-label="Review"><button type="button" class="${on === 'reports' ? 'on' : ''}" data-act="go" data-to="reports" aria-pressed="${on === 'reports'}">Reports</button><button type="button" class="${on === 'requests' ? 'on' : ''}" data-act="go" data-to="requests" aria-pressed="${on === 'requests'}">Requests</button><button type="button" class="${on === 'penalties' ? 'on' : ''}" data-act="go" data-to="penalties" aria-pressed="${on === 'penalties'}">Penalties</button><button type="button" class="${on === 'store' ? 'on' : ''}" data-act="go" data-to="store" aria-pressed="${on === 'store'}">Store</button>${seesSpotLive(c) ? html`<button type="button" class="${on === 'spotlive' ? 'on' : ''}" data-act="go" data-to="spotlive" aria-pressed="${on === 'spotlive'}">Spotlight</button>` : ''}</div>`;   // 2.87.0 (owner, 9 Nov): Photos moved to the Dashboard (Work photos)   // Photos 2.66.0   // 2.57.0; Store 2.61.0
export const nav = (on, badges = {}, kind = 'reporter', rules = null) => html`<nav class="nav">${tabsFor(kind, rules).map(t => html`
  <button type="button" class="${t.id === tabOf(on) ? 'on' : ''} ${screenOffOnly(rules, t.id) ? 'off' : ''}" data-act="go" data-to="${t.id}">${icon(t.icon)}<span>${t.title}${screenOffOnly(rules, t.id) ? html`<i class="offt">Off</i>` : badges[t.id] ? html`<i class="badge">${badges[t.id]}</i>` : ''}</span></button>`)}
</nav>`;

/** Header for a tab: logo, title, subtitle and an optional pill on the right. */
// 2.39.0 (owner): the version under the logo
export const head = (title, sub, pill) => html`<header class="hd"><span class="logo-v"><img class="logo" src="icon-192.png" alt="Amistad Prefab"><i>${APP_VERSION}</i></span><div class="hd-t"><b>${title}</b><span>${sub}</span></div>${pill ? html`<span class="r pill info">${pill}</span>` : ''}<button type="button" class="mebtn" data-act="go" data-to="me" aria-label="Me: your name, signature and settings">${icon('user')}</button></header>`;

/** Header for a step: a back button, the step and where it sits in the day. */
export const stepHead = (title, sub, back = 'today') => html`<header class="hd"><button type="button" class="bk" data-act="go" data-to="${back}" aria-label="Back">${icon('back')}<span>Back</span></button><div class="hd-t"><b>${title}</b><span>${sub}</span></div></header>`;

export const chips = (field, options, value, extra = '') => html`<div class="chips" role="group">${options.map(o => html`
  <button type="button" class="chip ${o === value ? 'on' : ''}" data-act="pick" data-f="${field}" data-v="${o}" aria-pressed="${o === value}">${o}</button>`)}${extra}</div>`;

/** − value + ; i is the row it belongs to, when it sits in a list. */
export const stepper = (act, value, label, i) => html`<div class="stp" ${i == null ? '' : html`data-i="${i}"`}>
  <button type="button" data-act="${act}" data-d="-1" aria-label="Less">−</button><b>${label ?? value}</b><button type="button" data-act="${act}" data-d="1" aria-label="More">+</button></div>`;

const dot = (st, i) => st.state === 'ok' ? html`<span class="dot ok">${icon('check')}</span>`
  : st.state === 'half' ? html`<span class="dot half">${st.count || i + 1}</span>`
  : html`<span class="dot no">${i + 1}</span>`;

/** The day's nine steps in three parts, each with its tick and what is already in. */
export function dayList(r, ready = new Set(), sel = '', keys = false) {
  return PHASES.map(ph => {
    const steps = STEPS.map((s, i) => ({ ...s, i })).filter(s => s.phase === ph.id);
    return html`<div class="phase"><span class="k">${ph.title}</span><span class="t">${ph.note || ''}</span></div>
    <div class="steps">${steps.map(s => {
      const st = stepStatus(r, s.id);
      const open = ready.has(s.id);
      // 2.32.0 (owner): a step with nothing in yet is red, so the reporter sees what is left
      return html`<button type="button" class="st ${open ? '' : 'later'} ${open && st.state === 'no' ? 'empty' : ''} ${sel === s.id ? 'sel' : ''}" data-act="${open ? 'go' : 'later'}" data-to="${s.id}">
        ${dot(st, s.i)}<div class="n"><b>${s.title}</b><span>${[st.line, stampLine((r && r.stamps || {})[s.id])].filter(Boolean).join(' · ')}</span></div>${keys ? html`<kbd>${s.i + 1}</kbd>` : open ? html`<span class="ch">${icon('chev')}</span>` : ''}</button>`;
    })}</div>`;
  });
}

/** 2.8.0: the projects of this account, the open one ticked; a tap switches the project and stays on the page. */
export const projPick = (c, act = 'projHere', always = false) => (c.s.projects.length > (always ? 0 : 1) ? html`<div class="k">Project</div><div class="box">${c.s.projects.map(x => html`<button type="button" class="li ${x.code === c.s.proj ? 'sel' : ''}" data-act="${act}" data-v="${x.code}"><span class="ic ${x.code === c.s.proj ? 'ok' : ''}">${icon(x.code === c.s.proj ? 'check' : 'pin')}</span><div class="n"><b>${x.name}</b><span>${x.code}</span></div></button>`)}</div>` : '');

export const kpi = (value, label, cls = '') => html`<div class="kpi ${cls}"><b>${value}</b><span>${label}</span></div>`;
