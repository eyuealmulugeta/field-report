// 3.29.0 (owner, 14 Dec): Me › Notifications: one switch per type, grouped, All on / All off per group, quiet hours,
// and for the Admin a lock that keeps a security or approval type on for everyone. Choices are kept by the script
// (notifGet / notifPut / notifLock), so they follow the person to every phone; the server checks them before sending.
import { html } from '../core/dom.js';
import { grouped } from '../model/notif.js';

const sw = (act, k, on, title, sub, dis) => html`<button type="button" class="box pad tog" data-act="${act}" data-k="${k}" ${dis ? 'disabled' : ''}><span><b>${title}</b><br><span class="muted small">${sub}</span></span><span class="sw ${on ? 'on' : ''}"></span></button>`;

export function notifBox(ui) {
  const n = ui.notif;
  if (!n) return html`<button type="button" class="btn o" data-act="notifOpen">Choose which notifications I get</button>`;
  if (n.busy && !n.types) return html`<div class="box pad muted small">Loading your notification choices…</div>`;
  if (n.err && !n.types) return html`<div class="box pad small"><span class="bad">${n.err}</span> <button type="button" class="btn t slim" data-act="notifOpen">Try again</button></div>`;
  const off = new Set(n.prefs.off || []), locked = n.locked || [], q = n.prefs.q;
  return html`<div class="notif-set">
    <p class="muted tiny">Turning one off stops it on every phone you use and in your bell list. The record itself (reports, requests, logs) never changes.</p>
    ${grouped(n.types).map(({ g, items }) => html`<div class="spread small notif-g"><b>${g}</b><span><button type="button" class="btn t slim" data-act="notifAll" data-g="${g}" data-on="1">All on</button><button type="button" class="btn t slim" data-act="notifAll" data-g="${g}" data-on="0">All off</button></span></div>
      ${items.map(t => {
        const lk = locked.includes(t.k), on = lk || !off.has(t.k);
        const sub = lk ? 'Locked on by the Admin' : t.keep ? 'Stays on unless you confirm' : t.urgent ? 'Comes even in quiet hours' : '';
        return html`${sw('notifFlip', t.k, on, t.l, sub, lk && !n.admin)}${n.admin && t.keep ? html`<button type="button" class="btn t slim notif-lock" data-act="notifLock" data-k="${t.k}">${lk ? 'Unlock for everyone' : 'Lock on for everyone'}</button>` : ''}`;
      })}`)}
    <div class="k">Quiet hours</div>
    ${sw('notifQuiet', '', !!q, 'Quiet hours', q ? `${q.from}–${q.to} (site time). Non-urgent notifications wait until ${q.to}.` : 'Off: notifications come at any time')}
    ${q ? html`<div class="spread small"><label>From <input id="nqFrom" class="fld" type="time" value="${q.from}"></label><label>To <input id="nqTo" class="fld" type="time" value="${q.to}"></label><button type="button" class="btn t slim" data-act="notifQuietSave">Save</button></div>` : ''}
    ${n.busy ? html`<p class="muted tiny">Saving…</p>` : ''}
  </div>`;
}
