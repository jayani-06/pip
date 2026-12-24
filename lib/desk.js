// A tiny in-memory store holding one pair, with the shape core.js expects. The cloud keeps it as one record; practising alone keeps it in the browser.
import { newId } from './id.js';
export function desk(docs = []) {
  const copy = (d) => (d ? structuredClone(d) : null), d = { docs, dirty: false };
  return Object.assign(d, {
    add(kind, parent, data, { token = null } = {}) { const doc = { ...data, id: newId(), kind, parent, token, created: Date.now() }; docs.push(doc); d.dirty = true; return copy(doc); },
    save(doc) { docs[docs.findIndex((x) => x.id === doc.id)] = copy(doc); d.dirty = true; return doc; },
    drop(id) { docs.splice(docs.findIndex((x) => x.id === id), 1); d.dirty = true; },
    wipe() { d.wiped = true; },
    get: (id) => copy(docs.find((x) => x.id === id)),
    byToken: (t) => copy(docs.find((x) => x.token && x.token === t)),
    list: (kind, parent) => docs.filter((x) => x.kind === kind && x.parent === parent).map(copy),
  });
}
