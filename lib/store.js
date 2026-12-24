import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { newId } from './id.js';

export function openStore(file = ':memory:') {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS docs (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, kind TEXT NOT NULL,
      parent TEXT, token TEXT UNIQUE, created INTEGER NOT NULL, data TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_parent ON docs(kind, parent, seq);`);
  const ins = db.prepare('INSERT INTO docs (id,kind,parent,token,created,data) VALUES (?,?,?,?,?,?)');
  const upd = db.prepare('UPDATE docs SET data=? WHERE id=?');
  const one = db.prepare('SELECT * FROM docs WHERE id=?');
  const tok = db.prepare('SELECT * FROM docs WHERE token=?');
  const many = db.prepare('SELECT * FROM docs WHERE kind=? AND parent=? ORDER BY seq');
  const row = (r) => (r ? { ...JSON.parse(r.data), id: r.id, kind: r.kind, parent: r.parent, token: r.token, created: r.created } : null);
  return {
    add(kind, parent, data, { token = null, created = Date.now() } = {}) {
      const id = newId();
      ins.run(id, kind, parent, token, created, JSON.stringify(data));
      return row(one.get(id));
    },
    save(doc) {
      const { id, kind, parent, token, created, ...data } = doc;
      upd.run(JSON.stringify(data), id);
      return doc;
    },
    drop: (id) => { db.prepare('DELETE FROM docs WHERE id=?').run(id); },
    wipe: (id) => { db.prepare('DELETE FROM docs WHERE id=? OR parent=?').run(id, id); },
    get: (id) => row(one.get(id)),
    byToken: (t) => row(tok.get(t)),
    list: (kind, parent) => many.all(kind, parent).map(row),
  };
}
