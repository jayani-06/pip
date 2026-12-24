// Who is at the door. A device proves itself with a cookie that only the server can read: not the page, not the address bar,
// not anyone who is sent the address. The page only ever holds a handle such as "pairid.coach", which opens nothing by itself.
import { scryptSync } from 'node:crypto';

const AGE = 90 * 86400, HANDLE = /^([\w-]{8,24})\.(coach|thinker)$/, NAME = /^pip_([\w-]{8,24})_(coach|thinker)$/;
export const hashPin = (pin, salt) => scryptSync(pin, salt, 24).toString('base64url');
const jar = (req) => Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]));
const bake = (name, value, age) => `${name}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict${age === null ? '' : `; Max-Age=${age}`}`;

export function door(req) {
  const c = jar(req), given = String(req.headers['x-token'] || ''), h = HANDLE.exec(given);
  const keyOf = (id, role) => (c[`pip_${id}_${role}`] || '') + (c[`pin_${id}_${role}`] ? `!${c[`pin_${id}_${role}`]}` : '');
  return {
    token: h ? keyOf(h[1], h[2]) : given,
    /** Every side this device can open. */
    all: () => Object.keys(c).map((n) => NAME.exec(n)).filter(Boolean).slice(0, 40).map(([, id, role]) => ({ at: `${id}.${role}`, token: keyOf(id, role) })),
    /** Moves keys and passes out of the answer and into cookies. Opening a side keeps it for another 90 days. */
    seal(name, out) {
      const set = [], at = out.key ? [out.key.split('~')[0], out.role] : h && [h[1], h[2]], id = at && at.join('_');
      if (out.key) set.push(bake(`pip_${id}`, out.key, AGE)); if (out.pass) set.push(bake(`pin_${id}`, out.pass, null));
      if (name === 'me' && h && !out.claim) set.push(bake(`pip_${id}`, c[`pip_${id}`], AGE));
      if (h && ['leave', 'delete'].includes(name) && !out.pause) set.push(bake(`pip_${id}`, '', 0), bake(`pin_${id}`, '', 0));
      const { key, pass, ...safe } = out; return { body: key ? { at: at.join('.') } : safe, set };
    },
  };
}
/** "Your pairs on this device", for when the browser has forgotten the list but still has the cookies. */
export const mine = async (d, view) => ({ list: (await Promise.all(d.all().map(async ({ at, token }) => { try { const v = await view(token); return { token: at, role: v.role, name: v.name, other: v.other }; } catch { return null; } }))).filter(Boolean) });
