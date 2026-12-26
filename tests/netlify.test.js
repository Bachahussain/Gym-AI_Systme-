import test from 'node:test';
import assert from 'node:assert/strict';
import handler, {config} from '../netlify/functions/api.js';

function request(path, method = 'GET', body) {
  return handler(new Request('https://gym-ai.netlify.app' + path, {
    method, headers: {'content-type':'application/json'},
    ...(body ? {body: JSON.stringify(body)} : {})
  }), {ip:'127.0.0.1'});
}
test('Native Netlify adapter serves Express health and readiness endpoints', async () => {
  assert.equal(config.path, '/api/*');
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
  const ready = await request('/api/ready');
  assert.equal(ready.status, 503);
  assert.equal((await ready.json()).checks.database, 'unavailable');
});

test('Managed database credentials are resolved from the native Netlify environment', async () => {
  const { execFileSync } = await import('node:child_process');
  const script = `
    import assert from 'node:assert/strict';
    delete process.env.NETLIFY_DB_URL;
    globalThis.Netlify = {env:{get:key => key === 'NETLIFY_DB_URL' ? 'postgresql://test:test@localhost:5432/test' : undefined}};
    const {isPostgres,databaseConfigured} = await import('./server/db.js');
    assert.equal(isPostgres,true);
    assert.equal(databaseConfigured(),true);
  `;
  execFileSync(process.execPath, ['--input-type=module','-e',script], {stdio:'pipe'});
});
