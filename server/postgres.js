// Narrow adapter for the existing parameterized repository queries.
// Hosted schema changes are applied only through Netlify migrations.
import pg from 'pg';
export function translateQuery(sql) {
  let text = sql
    .replace(/TIMESTAMPDIFF\(SECOND, sent_at, UTC_TIMESTAMP\(\)\)/gi, 'EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - sent_at))')
    .replace(/DATE_ADD\(UTC_TIMESTAMP\(\), INTERVAL 10 MINUTE\)/gi, "(CURRENT_TIMESTAMP + INTERVAL '10 minutes')")
    .replace(/UTC_TIMESTAMP\(\)/gi, 'CURRENT_TIMESTAMP')
    .replace(/\bAS\s+([a-z]+[A-Z][A-Za-z]*)\b/gi, (m, alias) => /[A-Z]/.test(alias) && /[a-z]/.test(alias) ? 'AS "' + alias + '"' : m);
  if (/INSERT\s+INTO\s+pending_registrations/i.test(text)) {
    text = text.replace(/ON DUPLICATE KEY UPDATE/i, 'ON CONFLICT (email) DO UPDATE SET')
      .replace(/VALUES\((\w+)\)/gi, 'EXCLUDED.$1');
  }
  if (/INSERT\s+INTO\s+exercise_gifs_cache/i.test(text)) {
    text = text.replace(/ON DUPLICATE KEY UPDATE/i, 'ON CONFLICT (ai_exercise_name) DO UPDATE SET')
      .replace(/VALUES\((\w+)\)/gi, 'EXCLUDED.$1');
  }
  if (/INSERT IGNORE INTO/i.test(text)) text = text.replace(/INSERT IGNORE INTO/i, 'INSERT INTO') + ' ON CONFLICT DO NOTHING';
  if (/^\s*INSERT INTO (users|progress_tracking)\b/i.test(text)) text += ' RETURNING id';
  let i = 0;
  return text.replace(/\?/g, () => '$' + (++i));
}
export function wrapQuery(client) {
  return async (sql, values = []) => {
    const result = await client.query(translateQuery(sql), values);
    if (result.command === 'SELECT' || /^\s*SELECT/i.test(sql)) {
      return [result.rows.map(row => ({...row, ...(row.completedCount !== undefined ? {completedCount:Number(row.completedCount)} : {})}))];
    }
    return [{ affectedRows: result.rowCount ?? result.affectedRows, insertId: result.rows?.[0]?.id }];
  };
}
export function createPostgresPool(connectionString, managedPool) {
  const driver = managedPool || new pg.Pool({connectionString, max:2, idleTimeoutMillis:30000, connectionTimeoutMillis:6000});
  return {
    query: wrapQuery(driver),
    async getConnection() {
      const c = await driver.connect();
      return {query:wrapQuery(c), beginTransaction:()=>c.query('BEGIN'), commit:()=>c.query('COMMIT'), rollback:()=>c.query('ROLLBACK'), release:()=>c.release()};
    }
  };
}
