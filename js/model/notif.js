// 3.29.0 (owner, 14 Dec): Settings › Notifications. The types the script (7.86.0, NTYPES_ in Code.gs) sends, the same
// keys in the same order (tests compare them). The server answers with the list for the person's role; this copy is for
// the demo and the pure helpers. No DOM, no network.

export const GROUPS = ['Approvals', 'Reports', 'Requests', 'Crew', 'Finance', 'Security', 'System'];

// key, group, words, roles that get it ('' = everyone), keep on (confirm to turn off; the Admin can lock), urgent (never held)
export const NTYPES = [
  ['rep', 'Approvals', 'A report waits for my review', 'coordinator admin exec', 1, 0],
  ['crew', 'Approvals', 'A crew list waits for approval', 'admin exec', 1, 0],
  ['risk', 'Approvals', 'CRITICAL RISK', 'admin exec', 1, 1],
  ['rev', 'Reports', 'Approved, sent back or a comment on my report', 'engineer coordinator', 0, 0],
  ['rpl', 'Reports', 'Reply from the site to my comment', 'coordinator admin exec', 0, 0],
  ['req', 'Reports', 'A report is requested from me', 'engineer coordinator', 0, 0],
  ['send', 'Reports', 'Send today’s report reminders', 'engineer coordinator', 0, 0],
  ['later', 'Reports', 'Remind later (my own snooze)', '', 0, 0],
  ['miss', 'Reports', 'Missing report after the cutoff', 'coordinator admin exec', 0, 0],
  ['nw', 'Reports', 'No work notice', 'coordinator admin exec', 0, 0],
  ['digest', 'Reports', 'Report updates (daily list)', 'coordinator admin exec', 0, 0],
  ['weekly', 'Reports', 'Weekly report ready', 'admin exec', 0, 0],
  ['reqans', 'Requests', 'My site request approved or rejected', 'engineer coordinator', 0, 0],
  ['gal', 'Requests', 'Gallery photos asked', '', 0, 0],
  ['data', 'Requests', 'Data late, crew photos rejected, materials used', 'coordinator admin exec', 0, 0],
  ['crewok', 'Crew', 'Crew approved', 'engineer coordinator', 0, 0],
  ['spot', 'Crew', 'Visitor or Spotlight logged', 'coordinator admin exec', 0, 0],
  ['ends', 'Finance', 'Contract or link ends soon', 'admin exec', 0, 0],
  ['dev', 'Security', 'New phone sign-in', 'admin exec', 1, 1],
  ['acct', 'Security', 'Sign-up request or refused sign-in', 'admin exec', 1, 1],
  ['devok', 'Security', 'My phone approved', '', 0, 1],
  ['me', 'Security', 'My name and position confirmed', '', 0, 0],
  ['urgent', 'System', 'Urgent notice from the GM', '', 1, 1],
  ['chat', 'System', 'Discuss message', '', 0, 0],
];

/** The types a role sees (the Admin and the GM see them all), as the server sends them. */
export function typesFor(role) {
  const all = role === 'admin' || role === 'exec';
  return NTYPES.filter(t => all || !t[3] || t[3].split(' ').includes(role)).map(t => ({ k: t[0], g: t[1], l: t[2], keep: !!t[4], urgent: !!t[5] }));
}

/** The types grouped in the page's order, empty groups left out. */
export const grouped = types => GROUPS.map(g => ({ g, items: types.filter(t => t.g === g) })).filter(x => x.items.length);

/** The new "off" list after one switch or a whole group; locked types never go off. */
export function offAfter(off, keys, on, locked = []) {
  const set = new Set(off);
  for (const k of keys) { if (on || locked.includes(k)) set.delete(k); else set.add(k); }
  return [...set];
}

/** Is hh:mm inside the quiet hours (they may cross midnight)? Same rule as inQuiet_ in Code.gs. */
export const inQuiet = (q, hhmm) => !!q && q.from !== q.to && (q.from < q.to ? hhmm >= q.from && hhmm < q.to : hhmm >= q.from || hhmm < q.to);
