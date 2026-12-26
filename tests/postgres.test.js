import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { wrapQuery } from '../server/postgres.js';

test('Postgres migration and repository query compatibility', async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL('../netlify/database/migrations/20261226060000_gym_schema.sql', import.meta.url),'utf8'));
    const query = wrapQuery(db);
    const [secrets] = await query('SELECT jwt_secret FROM gym_application_secrets WHERE singleton = 1');
    assert.equal(secrets[0].jwt_secret.length,64);
    const [user] = await query('INSERT INTO users (name,email,password) VALUES (?,?,?)',['Test','test@example.invalid','fake-hash']);
    assert.ok(user.insertId);
    const email = 'pending@example.invalid';
    const otpSql = `INSERT INTO pending_registrations (email,name,password_hash,otp_hash,expires_at,sent_at,attempts)
      VALUES (?,?,?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),UTC_TIMESTAMP(),0)
      ON DUPLICATE KEY UPDATE name=VALUES(name),password_hash=VALUES(password_hash),otp_hash=VALUES(otp_hash),
      expires_at=VALUES(expires_at),sent_at=VALUES(sent_at),attempts=0`;
    await query(otpSql,[email,'Test','hash','a'.repeat(64)]);
    await query(otpSql,[email,'Updated','hash','b'.repeat(64)]);
    const [pending] = await query('SELECT *, expires_at > UTC_TIMESTAMP() AS active FROM pending_registrations WHERE email=? FOR UPDATE',[email]);
    assert.equal(pending[0].name,'Updated'); assert.equal(pending[0].active,true);
    const [cooldown] = await query('SELECT *, TIMESTAMPDIFF(SECOND, sent_at, UTC_TIMESTAMP()) AS seconds_since_send FROM pending_registrations WHERE email = ? FOR UPDATE',[email]);
    assert.ok(Number(cooldown[0].seconds_since_send)<60);
    await query('INSERT INTO user_profiles (user_id,age,gender,height,weight,goal,activity_level,is_pro) VALUES (?,?,?,?,?,?,?,1)',[user.insertId,25,'other',170,70,'maintenance','moderate']);
    for(let i=0;i<2;i++) await query('INSERT IGNORE INTO workout_exercise_logs (user_id,week_start_date,day_index,exercise_index) VALUES (?,?,?,?)',[user.insertId,'2026-12-21',1,0]);
    const [counts] = await query('SELECT COUNT(*) AS completedCount FROM workout_exercise_logs WHERE user_id = ?',[user.insertId]);
    assert.equal(counts[0].completedCount,1);
    await query('INSERT INTO workout_plans (user_id, week_start_date, plan_version, plan_json) VALUES (?, ?, ?, ?)',[user.insertId,'2026-12-21',1,'[]']);
    const [versions] = await query('SELECT MAX(plan_version) as maxVersion FROM workout_plans WHERE user_id = ? AND week_start_date = ?',[user.insertId,'2026-12-21']);
    assert.equal(versions[0].maxVersion,1);
    await query('INSERT INTO diet_plans (user_id, week_start_date, plan_version, plan_json) VALUES (?, ?, ?, ?)',[user.insertId,'2026-12-21',1,'[]']);
    const [progress] = await query('INSERT INTO progress_tracking (user_id, weight, notes) VALUES (?, ?, ?)',[user.insertId,70,'Test']);
    assert.ok(progress.insertId);
    const [history] = await query('SELECT recorded_at AS recordedAt FROM progress_tracking WHERE user_id = ?',[user.insertId]);
    assert.ok(history[0].recordedAt);
    await query('INSERT INTO exercise_gifs_cache (ai_exercise_name,api_exercise_name,gif_url) VALUES (?,?,?) ON DUPLICATE KEY UPDATE api_exercise_name=VALUES(api_exercise_name),gif_url=VALUES(gif_url)',['squat','squat','https://example.invalid/visual']);
  } finally { await db.close(); }
});
