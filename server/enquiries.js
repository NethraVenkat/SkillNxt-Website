import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const fields = ['id', 'name', 'role', 'school', 'email', 'city', 'grades', 'message', 'category', 'phone', 'childGrade', 'organisation'];
const defaults={category:'school',phone:'',childGrade:'',organisation:'',role:'',school:'',city:'',grades:'',message:''};

export function openEnquiries(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      school TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      grades TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Additive migration keeps existing school records intact.
  const columns=new Set(db.prepare('PRAGMA table_info(enquiries)').all().map(column=>column.name));
  for(const key of ['category','phone','childGrade','organisation'])if(!columns.has(key))db.exec(`ALTER TABLE enquiries ADD COLUMN ${key} TEXT NOT NULL DEFAULT '${key==='category'?'school':''}'`);
  const insert = db.prepare(`INSERT INTO enquiries (${fields.join(', ')}, created_at) VALUES (${fields.map(()=>'?').join(', ')}, ?) ON CONFLICT(id) DO NOTHING`);
  const find = db.prepare('SELECT * FROM enquiries WHERE id = ?');

  return {
    save(values) {
      const record={...defaults,...values};
      const result = insert.run(...fields.map(field => record[field]), new Date().toISOString());
      if (result.changes === 1) return 'created';
      const prior = find.get(values.id);
      return fields.every(field => prior?.[field] === record[field]) ? 'duplicate' : 'conflict';
    },
    close() {
      db.close();
    }
  };
}
